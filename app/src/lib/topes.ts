// Topes de uso DENTRO de la app: segunda barrera contra una "facturota".
// La primera barrera son las cuotas y presupuestos en Google Cloud / AI Studio (ver brain/09-seguridad-y-claves.md).
// La app NUNCA llama a Google en segundo plano: solo cuando tú tocas algo (buscar, fotos, menú, asistente).
export type Servicio = 'places' | 'gemini';

export interface Topes { places: number; gemini: number; }
export const TOPES_DEFECTO: Topes = { places: 30, gemini: 200 }; // llamadas por día
/** Techo mensual FIJO (no editable): queda por debajo de las 1.000 consultas gratis por SKU de Google Places. */
export const TECHO_MES: Topes = { places: 900, gemini: 6000 };
/** Lo máximo que se puede subir el tope diario desde Ajustes. */
export const MAX_DIA: Topes = { places: 100, gemini: 450 }; // places 100: temporal (12 dic 2026) para completar calificaciones; Google también está en 100/día. El techo de 900/mes sigue fijo.

const K_TOPES = 'km0.topes';
const K_USO = 'km0.uso';
const K_USO_MES = 'km0.uso.mes';

const hoy = () => new Date().toISOString().slice(0, 10);
const mes = () => hoy().slice(0, 7);

export function leerTopes(): Topes {
  let t: Topes = TOPES_DEFECTO;
  try { t = { ...TOPES_DEFECTO, ...JSON.parse(localStorage.getItem(K_TOPES) || '{}') }; } catch { /* nada */ }
  if (t.gemini < TOPES_DEFECTO.gemini) t.gemini = TOPES_DEFECTO.gemini; // dic 2026: Flash Lite gratis da 500/día
  return { places: Math.min(t.places, MAX_DIA.places), gemini: Math.min(t.gemini, MAX_DIA.gemini) };
}
export function guardarTopes(t: Topes) {
  localStorage.setItem(K_TOPES, JSON.stringify({ places: Math.min(t.places, MAX_DIA.places), gemini: Math.min(t.gemini, MAX_DIA.gemini) }));
}

interface Uso { dia: string; places: number; gemini: number; tokens?: number; }
interface UsoMes { mes: string; places: number; gemini: number; tokens?: number; }
export function leerUso(): Uso {
  try {
    const u = JSON.parse(localStorage.getItem(K_USO) || 'null') as Uso | null;
    if (u && u.dia === hoy()) return u;
  } catch { /* nada */ }
  return { dia: hoy(), places: 0, gemini: 0 };
}
export function leerUsoMes(): UsoMes {
  try {
    const u = JSON.parse(localStorage.getItem(K_USO_MES) || 'null') as UsoMes | null;
    if (u && u.mes === mes()) return u;
  } catch { /* nada */ }
  return { mes: mes(), places: 0, gemini: 0 };
}

export class TopeAlcanzado extends Error {
  servicio: Servicio;
  tope: number;
  constructor(servicio: Servicio, tope: number, mensual = false) {
    const n = servicio === 'places' ? 'Google Places' : 'Gemini';
    super(mensual
      ? `Llegaste al techo mensual de ${n} (${tope} consultas) para no salir del cupo gratis. Se reinicia el 1 del próximo mes.`
      : `Llegaste al tope diario de ${n} (${tope} consultas). Se reinicia mañana.`);
    this.servicio = servicio;
    this.tope = tope;
  }
}

/** Llamar ANTES de cada consulta paga. Lanza TopeAlcanzado si ya se llegó al límite del día o del mes. */
export function consumir(s: Servicio): void {
  const u = leerUso();
  const um = leerUsoMes();
  const t = leerTopes()[s];
  if (um[s] >= TECHO_MES[s]) throw new TopeAlcanzado(s, TECHO_MES[s], true);
  if (u[s] >= t) throw new TopeAlcanzado(s, t);
  u[s] += 1; um[s] += 1;
  localStorage.setItem(K_USO, JSON.stringify(u));
  localStorage.setItem(K_USO_MES, JSON.stringify(um));
}

/** Suma los tokens que Gemini reporta (usageMetadata) al uso del día y del mes, para mostrarlos en Ajustes. */
export function sumarTokens(n: number): void {
  if (!n) return;
  const u = leerUso(); const um = leerUsoMes();
  u.tokens = (u.tokens ?? 0) + n; um.tokens = (um.tokens ?? 0) + n;
  localStorage.setItem(K_USO, JSON.stringify(u));
  localStorage.setItem(K_USO_MES, JSON.stringify(um));
}
