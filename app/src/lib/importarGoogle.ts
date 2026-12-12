// Importación única de las listas de Google Maps del usuario (privado/datos/listas-google.json, sesión 9; en el repo público hay datos de ejemplo).
// Se fusiona con lo que ya hay (mismo sitio = a menos de 60 m): suma listas y ocasiones, sin duplicar.
// Los de tipo "hacer" (miradores, talleres…) se guardan aparte para la futura sección "Hacer".
import { datosIniciales } from './datos';
const datos = datosIniciales<{ lugares: unknown[] }>('listas-google.json');
const iglesias = datosIniciales<{ lugares: unknown[] }>('iglesias.json');
import { ciudadDe, grupoDe, type Lugar, type Ocasion } from './modelo';
import type { Tipo } from './tipos';
import { distanciaKm } from './geo';

export const K_IMPORTADO = 'km0.importado.google.v1';
export const K_HACER = 'km0.hacer.v1';

type Fila = [string, string, number, number, string, string[], string, string[]];

const palabras = (s: string) => new Set(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !['cafe', 'restaurante', 'medellin', 'laureles', 'poblado', 'coffee', 'hotel', 'sede'].includes(w)));
/** Mismo sitio: casi el mismo punto (< 8 m) o cerca (< 60 m) y con alguna palabra del nombre en común. */
function mismoSitio(a: Pick<Lugar, 'lat' | 'lng' | 'nombre'>, b: { lat: number; lng: number; nombre: string }) {
  const d = distanciaKm(a, b);
  if (d < 0.008) return true;
  if (d >= 0.06) return false;
  const pa = palabras(a.nombre);
  return [...palabras(b.nombre)].some((w) => pa.has(w)) || a.nombre.trim().toLowerCase() === b.nombre.trim().toLowerCase();
}

export function importarListasGoogle(actuales: Lugar[]): { lugares: Lugar[]; nuevos: number; fusionados: number } {
  const lista = [...actuales];
  const hacer: unknown[] = [];
  let nuevos = 0, fusionados = 0;
  const ahora = Date.now();
  (datos.lugares as Fila[]).forEach(([nombre, direccion, lat, lng, nota, listas, tipoFila, ocasiones], i) => {
    let tipo = tipoFila;
    if (tipo === 'hacer') { hacer.push({ nombre, direccion, lat, lng, nota, listas }); tipo = 'plan'; }
    const ya = lista.find((l) => mismoSitio(l, { lat, lng, nombre }));
    if (ya) {
      ya.listas = [...new Set([...ya.listas, ...listas])];
      ya.ocasiones = [...new Set([...(ya.ocasiones ?? []), ...(ocasiones as Ocasion[])])];
      if (!ya.nota && nota) ya.nota = nota;
      fusionados++;
      return;
    }
    const pais = /Guatemala/i.test(direccion) ? 'Guatemala' : /M[ée]xico/i.test(direccion) ? 'México' : 'Colombia';
    lista.push({
      id: 'gm' + i, nombre, nota, direccion, lat, lng, calificacion: null, resenas: null, categoria: '',
      grupo: grupoDe('', nombre), tipo: tipo as Tipo, tipoFijo: true, cerrado: '', estado: 'guardado', listas,
      ciudad: ciudadDe(direccion) || '—', pais, creado: ahora, ocasiones: ocasiones as Ocasion[],
    });
    nuevos++;
  });
  localStorage.setItem(K_HACER, JSON.stringify(hacer));
  return { lugares: lista, nuevos, fusionados };
}

/** Teléfonos que importaron antes de existir "Hacer": convierte los planes guardados aparte en lugares (una vez). */
export function migrarPlanes(actuales: Lugar[]): Lugar[] | null {
  if (localStorage.getItem('km0.planes.migrados') || actuales.some((l) => l.tipo === 'plan')) return null;
  localStorage.setItem('km0.planes.migrados', '1');
  const nuevos: Lugar[] = [];
  (datos.lugares as Fila[]).forEach(([nombre, direccion, lat, lng, nota, listas, tipo, ocasiones], i) => {
    if (tipo !== 'hacer' || actuales.some((l) => mismoSitio(l, { lat, lng, nombre }))) return;
    const pais = /Guatemala/i.test(direccion) ? 'Guatemala' : 'Colombia';
    nuevos.push({ id: 'gm' + i, nombre, nota, direccion, lat, lng, calificacion: null, resenas: null, categoria: '', grupo: 'otro', tipo: 'plan', tipoFijo: true,
      cerrado: '', estado: 'guardado', listas, ciudad: ciudadDe(direccion) || '—', pais, creado: Date.now(), ocasiones: ocasiones as Ocasion[] });
  });
  return nuevos.length ? [...actuales, ...nuevos] : null;
}

/** Una vez: las "Iglesia Universal" que estaban como plan pasan a tipo iglesia, y se agregan las de privado/datos/iglesias.json. */
export function migrarIglesias(actuales: Lugar[]): Lugar[] | null {
  if (localStorage.getItem('km0.iglesias.v1')) return null;
  localStorage.setItem('km0.iglesias.v1', '1');
  // Nombre completo y uniforme: "Iglesia Universal del Reino de Dios" (+ sede).
  const completo = (n: string) => (/universal del reino de dios/i.test(n) ? n.replace(/iglesia universal del reino de dios/i, 'Iglesia Universal del Reino de Dios') : n.replace(/^iglesia universal\s*/i, 'Iglesia Universal del Reino de Dios · ').replace(/ · $/, ''));
  const ls = actuales.map((l) => (/iglesia universal|universal del reino/i.test(l.nombre)
    ? { ...l, nombre: completo(l.nombre) === 'Iglesia Universal del Reino de Dios' && l.ciudad && l.ciudad !== '—' ? `Iglesia Universal del Reino de Dios · ${l.ciudad}` : completo(l.nombre), tipo: 'iglesia' as Tipo, tipoFijo: true, grupo: 'otro' as const, listas: l.listas.map((x) => (x === 'Iglesia Universal' ? 'Iglesia Universal del Reino de Dios' : x)) } : l));
  type FilaIglesia = [string, string, string, number, number, number | null, number | null];
  (iglesias.lugares as FilaIglesia[]).forEach(([nombre, direccion, ciudad, lat, lng, calificacion, resenas], i) => {
    const ya = ls.find((l) => distanciaKm(l, { lat, lng }) < 0.06 && (l.tipo === 'iglesia' || /iglesia|universal/i.test(l.nombre)));
    if (ya) { Object.assign(ya, { tipo: 'iglesia' as Tipo, tipoFijo: true, calificacion: ya.calificacion ?? calificacion, resenas: ya.resenas ?? resenas }); return; }
    ls.push({ id: 'ig' + i, nombre, nota: '', direccion: `${direccion}, ${ciudad}, Antioquia`, lat, lng, calificacion, resenas, categoria: 'Iglesia', grupo: 'otro',
      tipo: 'iglesia', tipoFijo: true, cerrado: '', estado: 'guardado', listas: ['Iglesia Universal del Reino de Dios'], ciudad, pais: 'Colombia', creado: Date.now() });
  });
  return ls;
}
