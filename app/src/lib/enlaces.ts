// Leer links de redes sociales SIN iniciar sesión (km0 nunca pide contraseñas de redes).
// - YouTube (y Shorts): Gemini ve el video directamente desde el link.
// - TikTok: su servicio público oEmbed entrega el texto del post y el autor.
// - Instagram / Facebook / otras páginas: se intenta leer la descripción pública (og:description).
//   Meta suele bloquearlo; si no hay texto, se pide un pantallazo o grabación de pantalla.
import { Capacitor, CapacitorHttp } from '@capacitor/core';

export type Red = 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'web';
export interface Enlace { red: Red; url: string; }
export interface LecturaEnlace { red: Red; texto?: string; youtube?: string; }

const NOMBRE: Record<Red, string> = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', web: 'la página' };
export const nombreRed = (r: Red) => NOMBRE[r];

/** Encuentra el primer link http(s) del texto pegado y dice de qué red es. */
export function detectarEnlace(texto: string): Enlace | null {
  const m = texto.match(/https?:\/\/[^\s<>"']+/i);
  if (!m) return null;
  const url = m[0].replace(/[),.;]+$/, '');
  let host = '';
  try { host = new URL(url).hostname.replace(/^www\.|^m\./, ''); } catch { return null; }
  if (/(^|\.)google\.[a-z.]+$|goo\.gl$/.test(host)) return null; // Google Maps: se maneja aparte
  const red: Red = /youtube\.com$|youtu\.be$/.test(host) ? 'youtube'
    : /tiktok\.com$/.test(host) ? 'tiktok'
    : /instagram\.com$|instagr\.am$/.test(host) ? 'instagram'
    : /facebook\.com$|fb\.watch$|fb\.com$/.test(host) ? 'facebook' : 'web';
  return { red, url };
}

async function getTexto(url: string, json = false): Promise<{ status: number; data: unknown }> {
  if (Capacitor.isNativePlatform()) {
    const r = await CapacitorHttp.get({ url, responseType: json ? 'json' : 'text', connectTimeout: 10000, readTimeout: 15000, headers: { 'Accept-Language': 'es-CO,es;q=0.9' } });
    return { status: r.status, data: r.data };
  }
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); // en navegador casi siempre lo bloquea CORS
  return { status: r.status, data: json ? await r.json() : await r.text() };
}

const decodificar = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

function metaDe(html: string, prop: string): string {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, 'i');
  const m = html.match(re);
  return decodificar((m?.[1] ?? m?.[2] ?? '').trim());
}

/** Lee lo que se pueda del link. Lanza un error con instrucciones claras si la red no lo permite. */
export async function leerEnlace(e: Enlace): Promise<LecturaEnlace> {
  if (e.red === 'youtube') return { red: e.red, youtube: e.url };
  try {
    if (e.red === 'tiktok') {
      const r = await getTexto('https://www.tiktok.com/oembed?url=' + encodeURIComponent(e.url), true);
      const d = (typeof r.data === 'string' ? JSON.parse(r.data) : r.data) as { title?: string; author_name?: string };
      if (r.status === 200 && d?.title) return { red: e.red, texto: `Publicación de TikTok de @${d.author_name ?? ''}: ${d.title}` };
      // oEmbed ya casi no trae el texto: la página pública sí trae la descripción ("desc") del video.
      const p = await getTexto(e.url);
      const html = typeof p.data === 'string' ? p.data : '';
      const desc = html.match(/"desc":"((?:[^"\\]|\\.){3,})"/)?.[1];
      const autor = html.match(/"uniqueId":"([^"]+)"/)?.[1] ?? '';
      if (desc) return { red: e.red, texto: `Publicación de TikTok de @${autor}: ${JSON.parse('"' + desc + '"')}` };
      const og = metaDe(html, 'og:description') || metaDe(html, 'description');
      if (og.length > 25) return { red: e.red, texto: `Publicación de TikTok: ${og}` };
    } else {
      const r = await getTexto(e.url);
      const html = typeof r.data === 'string' ? r.data : '';
      const partes = [metaDe(html, 'og:title'), metaDe(html, 'og:description'), metaDe(html, 'description')].filter(Boolean);
      const texto = [...new Set(partes)].join(' — ');
      if (r.status === 200 && texto.length > 25 && !/log in|inicia sesión|iniciar sesión/i.test(texto.slice(0, 40))) return { red: e.red, texto: `Publicación de ${NOMBRE[e.red]}: ${texto}` };
    }
  } catch { /* sigue al mensaje de abajo */ }
  throw new Error(`${NOMBRE[e.red]} no deja leer este link sin iniciar sesión. Toma un pantallazo del post (o graba la pantalla si es un video) y súbelo con "Foto o pantallazo" o "Video".`);
}
