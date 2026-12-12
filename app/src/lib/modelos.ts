// Qué modelos de Gemini existen DE VERDAD para esta clave (la lista es gratis y se guarda 1 día).
// Así la app no adivina nombres: en dic 2026 adivinar (2.5 retirados, ids que no existían) gastó ~175 consultas en errores 404.
import { leerClave } from './claves';

const K = 'km0.modelos.v1';
interface Cache { fecha: number; nombres: string[] }

export async function modelosDisponibles(forzar = false): Promise<string[]> {
  try {
    const c = JSON.parse(localStorage.getItem(K) || 'null') as Cache | null;
    if (!forzar && c && Date.now() - c.fecha < 86400000 && c.nombres.length) return c.nombres;
  } catch { /* se vuelve a pedir */ }
  const clave = await leerClave('gemini');
  if (!clave) return [];
  try {
    const nombres: string[] = [];
    let token = '';
    for (let i = 0; i < 5; i++) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200${token ? '&pageToken=' + token : ''}`, { headers: { 'x-goog-api-key': clave }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) break;
      const d = await r.json() as { models?: { name: string; supportedGenerationMethods?: string[] }[]; nextPageToken?: string };
      (d.models ?? []).filter((m) => m.supportedGenerationMethods?.includes('generateContent')).forEach((m) => nombres.push(m.name.replace(/^models\//, '')));
      if (!d.nextPageToken) break;
      token = d.nextPageToken;
    }
    if (nombres.length) localStorage.setItem(K, JSON.stringify({ fecha: Date.now(), nombres } satisfies Cache));
    return nombres;
  } catch { return []; }
}

const version = (n: string) => Number(n.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? 0);
const util = (n: string) => /^gemini-/.test(n) && !/tts|image|live|audio|embedding|vision|robotics|transcribe|computer|thinking-exp/.test(n);

/** Orden de preferencia entre los modelos que existen: Flash Lite (barato) primero, luego Flash; los "latest" y versiones nuevas antes. */
export function ordenarCandidatos(nombres: string[], pedido: string): string[] {
  const utiles = nombres.filter(util);
  const puntaje = (n: string) => (n === pedido ? 1000 : 0) + (/flash-lite/.test(n) ? 300 : /flash/.test(n) ? 200 : 0)
    + (/latest/.test(n) ? 50 : 0) + version(n) * 10 - (/preview|exp/.test(n) ? 30 : 0);
  return [...utiles].sort((a, b) => puntaje(b) - puntaje(a)).slice(0, 4);
}
