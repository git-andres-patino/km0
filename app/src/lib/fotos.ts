// Fotos (Google Places) y menú leído de las fotos (Gemini). Todo se guarda en caché local para no pagar dos veces.
import { leerClave } from './claves';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { consumir } from './topes';
import { llamar } from './gemini';
import { BUNDLE_ID, buscarLugares } from './places';
import type { Lugar } from './modelo';

const K_FOTOS = 'km0.fotos.';
const K_MENU = 'km0.menu.';
const MAX_FOTOS = 4; // cada foto es 1 consulta paga: 4 por lugar cuida el cupo gratis (1.000/mes)

async function clavePlaces() {
  const k = await leerClave('places');
  if (!k) throw new Error('Para ver fotos falta la API key de Google Places (Ajustes).');
  return k;
}

/** Busca una sola vez el placeId de un lugar de la lista (los importados no lo traen). */
export async function resolverPlaceId(l: Lugar): Promise<string> {
  if (l.placeId) return l.placeId;
  const rs = await buscarLugares(`${l.nombre}, ${l.ciudad}`, l, 1);
  if (!rs[0]) throw new Error('Google no encontró este lugar.');
  return rs[0].placeId;
}

/** Antigüedad a partir de la cual se sugiere volver a consultar (6 meses). */
export const VIEJO_MS = 182 * 24 * 3600 * 1000;

/** "hoy", "ayer", "hace 3 días", "hace 2 meses", "hace 1 año". */
export function haceCuanto(fecha: number | undefined, ahora = Date.now()): string {
  if (!fecha) return 'hace un tiempo (sin fecha)';
  const d = Math.floor((ahora - fecha) / 86400000);
  if (d <= 0) return 'hoy';
  if (d === 1) return 'ayer';
  if (d < 30) return `hace ${d} días`;
  const m = Math.floor(d / 30.4);
  if (m < 12) return `hace ${m} ${m === 1 ? 'mes' : 'meses'}`;
  const a = Math.floor(m / 12);
  return `hace ${a} ${a === 1 ? 'año' : 'años'}`;
}
export const esViejo = (fecha: number | undefined) => !fecha || Date.now() - fecha > VIEJO_MS;

export interface Fotos { urls: string[]; fecha?: number; }
export function fotosEnCache(id: string): Fotos | null {
  try {
    const v = JSON.parse(localStorage.getItem(K_FOTOS + id) || 'null');
    if (!v) return null;
    return Array.isArray(v) ? { urls: v } : v as Fotos; // formato viejo: solo la lista
  } catch { return null; }
}

/** Devuelve URLs de hasta 4 fotos del lugar. Cuesta 1 consulta de detalles + 1 por foto (solo la primera vez). */
export async function cargarFotos(lugarId: string, placeId: string, forzar = false): Promise<Fotos> {
  const cache = fotosEnCache(lugarId); if (cache && !forzar) return cache;
  const clave = await clavePlaces();
  consumir('places');
  const r = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, {
    headers: { 'X-Goog-Api-Key': clave, 'X-Goog-FieldMask': 'photos', 'X-Ios-Bundle-Identifier': BUNDLE_ID },
  });
  if (!r.ok) throw new Error(`Google Places respondió ${r.status} al pedir fotos.`);
  const nombres = ((await r.json()).photos ?? []).slice(0, MAX_FOTOS).map((p: { name: string }) => p.name) as string[];
  const urls: string[] = [];
  for (const n of nombres) {
    consumir('places');
    const m = await fetch(`https://places.googleapis.com/v1/${n}/media?maxWidthPx=900&skipHttpRedirect=true`, {
      headers: { 'X-Goog-Api-Key': clave, 'X-Ios-Bundle-Identifier': BUNDLE_ID },
    });
    if (m.ok) { const j = await m.json(); if (j.photoUri) urls.push(j.photoUri); }
  }
  const f: Fotos = { urls, fecha: Date.now() };
  localStorage.setItem(K_FOTOS + lugarId, JSON.stringify(f));
  return f;
}

export interface Menu { hayMenu: boolean; secciones: { nombre: string; platos: { nombre: string; precio: string }[] }[]; fotos: number[]; nota: string; fecha?: number; }

export function menuEnCache(id: string): Menu | null {
  try { return JSON.parse(localStorage.getItem(K_MENU + id) || 'null'); } catch { return null; }
}

/** Descarga una foto como base64. En el iPhone usa HTTP nativo (sin bloqueo CORS) y nunca espera más de 20 s. */
async function aBase64(url: string): Promise<{ mime: string; data: string } | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const r = await CapacitorHttp.get({ url, responseType: 'blob', connectTimeout: 15000, readTimeout: 20000 });
      if (r.status !== 200 || typeof r.data !== 'string') return null;
      const ct = String(r.headers['Content-Type'] ?? r.headers['content-type'] ?? 'image/jpeg');
      return { mime: ct.split(';')[0], data: r.data };
    }
    const b = await (await fetch(url, { signal: AbortSignal.timeout(20000) })).blob();
    const data = await new Promise<string>((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] ?? ''); fr.onerror = rej; fr.readAsDataURL(b); });
    return { mime: b.type || 'image/jpeg', data };
  } catch { return null; }
}

/** Gemini mira las fotos, encuentra las del menú y lo transcribe. Una sola llamada por lugar; queda en caché. */
export async function leerMenu(lugarId: string, modelo: string, fotos: string[], forzar = false, avance?: (msg: string) => void): Promise<Menu> {
  const cache = menuEnCache(lugarId); if (cache && !forzar) return cache;
  avance?.(`Descargando ${Math.min(fotos.length, MAX_FOTOS)} fotos…`);
  const imgs = (await Promise.all(fotos.slice(0, MAX_FOTOS).map(aBase64))).filter(Boolean) as { mime: string; data: string }[];
  if (!imgs.length) throw new Error('No pude descargar las fotos para leerlas. Revisa el internet e inténtalo de nuevo.');
  avance?.(`Gemini está leyendo ${imgs.length} fotos (máximo 90 s)…`);
  const partes = [
    { text: 'Estas son fotos de un restaurante subidas por clientes (numeradas desde 0). Si alguna muestra la CARTA o MENÚ, transcríbelo: '
      + 'secciones con platos y precios tal como aparecen (no inventes nada; si un precio no se lee, déjalo vacío). '
      + 'En "fotos" pon los números de las fotos donde está el menú. Si ninguna muestra el menú, hayMenu=false. Responde en español.' },
    ...imgs.map((i) => ({ inlineData: { mimeType: i.mime, data: i.data } })),
  ];
  const esquema = {
    type: 'OBJECT', properties: {
      hayMenu: { type: 'BOOLEAN' }, nota: { type: 'STRING' }, fotos: { type: 'ARRAY', items: { type: 'INTEGER' } },
      secciones: { type: 'ARRAY', items: { type: 'OBJECT', properties: { nombre: { type: 'STRING' }, platos: { type: 'ARRAY', items: { type: 'OBJECT', properties: { nombre: { type: 'STRING' }, precio: { type: 'STRING' } } } } } } },
    }, required: ['hayMenu'],
  };
  const txt = await llamar(modelo, partes, esquema, 90);
  let m: Partial<Menu> = {};
  try { m = JSON.parse(txt) as Partial<Menu>; } catch { throw new Error('Gemini respondió algo que no pude leer. Inténtalo de nuevo.'); }
  const menu: Menu = { hayMenu: !!m.hayMenu, secciones: m.secciones ?? [], fotos: m.fotos ?? [], nota: m.nota ?? '', fecha: Date.now() };
  localStorage.setItem(K_MENU + lugarId, JSON.stringify(menu));
  return menu;
}
