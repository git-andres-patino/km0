// Gemini API (multimodal). Requiere la clave "gemini" del usuario.
import { leerClave } from './claves';
import { consumir, sumarTokens } from './topes';
import { modelosDisponibles, ordenarCandidatos } from './modelos';

const MAX_BYTES = 18 * 1024 * 1024;

// Proyecto km0 IA con pago desde 12 dic 2026 y LÍMITE DE INVERSIÓN de 17.000 COP/mes (Google pausa Gemini al llegar). Flash Lite es el más barato y rápido.
// Búsqueda en Google (grounding): en el plan de pago funciona con los modelos 3.x (5.000 búsquedas gratis al mes, luego 14 USD/1.000).
// Los 2.5 ya fueron retirados por Google (dic 2026: respondían 404 "no existe").
export const MODELO_DEFECTO = 'gemini-flash-lite-latest';
export const MODELO_BUSQUEDA = 'gemini-flash-lite-latest';
const RESPALDO: Record<string, string[]> = {
  general: ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest'],
  busqueda: ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'],
};
const K_MODELO_OK = 'km0.modelo.ok.'; // envío directo (inline) admite ~20 MB por petición

export interface LugarExtraido { nombre: string; ciudad: string; pais: string; pista: string; }

/** Llamada única a Gemini, con límite de tiempo (nunca se queda colgada) y registro de tokens. */
export async function llamar(modelo: string, partes: unknown[], esquema?: unknown, segundos = 90, extra?: Record<string, unknown>): Promise<string> {
  return (await llamarCompleto(modelo, partes, { esquema, segundos, extra })).texto;
}

/** Igual que llamar, pero permite herramientas (p. ej. búsqueda de Google) y devuelve la respuesta completa. */
export async function llamarCompleto(modelo: string, partes: unknown[], op: { esquema?: unknown; segundos?: number; extra?: Record<string, unknown>; herramientas?: unknown[] } = {}): Promise<{ texto: string; data: any }> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { esquema, segundos = 90, extra, herramientas } = op;
  // Si el modelo no existe (404), se prueban los de respaldo y se recuerda el que funcionó.
  const familia = herramientas ? 'busqueda' : 'general';
  const recordado = localStorage.getItem(K_MODELO_OK + familia + '.' + modelo);
  // Solo se prueban modelos que Google dice que existen; si no se pudo leer la lista, se usa la de respaldo.
  const existentes = await modelosDisponibles();
  const candidatos = existentes.length
    ? [...new Set([...(recordado && existentes.includes(recordado) ? [recordado] : []), ...ordenarCandidatos(existentes, modelo)])]
    : [...new Set([recordado || modelo, modelo, ...RESPALDO[familia]])];
  let ultimo: Error | null = null;
  for (const m of candidatos) {
    try {
      const r = await intentar(m, partes, { esquema, segundos, extra, herramientas });
      if (m !== modelo) localStorage.setItem(K_MODELO_OK + familia + '.' + modelo, m);
      return r;
    } catch (e) {
      ultimo = e as Error;
      const err = e as Error & { modeloNoExiste?: boolean; noSoporta?: boolean };
      if (!err.modeloNoExiste && !(herramientas && err.noSoporta)) throw e;
    }
  }
  throw new Error(`Ningún modelo de Gemini disponible respondió (${candidatos.join(', ')}). ${ultimo?.message ?? ''}`.trim());
}

async function intentar(modelo: string, partes: unknown[], op: { esquema?: unknown; segundos: number; extra?: Record<string, unknown>; herramientas?: unknown[] }): Promise<{ texto: string; data: any }> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { esquema, segundos, extra, herramientas } = op;
  const clave = await leerClave('gemini');
  if (!clave) throw new Error('Falta la API key de Gemini. Agrégala en Ajustes.');
  consumir('gemini');
  const generationConfig: Record<string, unknown> = { temperature: 0.2, ...extra };
  if (esquema) { generationConfig.responseMimeType = 'application/json'; generationConfig.responseSchema = esquema; }
  let r: Response;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
      body: JSON.stringify({ contents: [{ role: 'user', parts: partes }], generationConfig, ...(herramientas ? { tools: herramientas } : {}) }),
      signal: AbortSignal.timeout(segundos * 1000),
    });
  } catch (e) {
    if ((e as Error).name === 'TimeoutError' || (e as Error).name === 'AbortError') throw new Error(`Gemini no respondió en ${segundos} s. Revisa la conexión e inténtalo de nuevo.`);
    throw new Error('No hubo conexión con Gemini. Revisa el internet.');
  }
  if (r.status === 429) throw new Error('Se acabó el cupo gratis de Gemini por hoy (o por minuto). Espera un rato o mañana.');
  if (r.status === 402) throw new Error('Gemini no tiene saldo: la cuenta usa prepago y los créditos están en cero o se acabaron. Cárgalos en AI Studio → Facturación (sin recarga automática). Mientras tanto, lo demás de la app sigue funcionando.');
  if (r.status === 404) throw Object.assign(new Error(`El modelo ${modelo} no existe.`), { modeloNoExiste: true });
  if (r.status === 400 && herramientas) {
    const det = await r.text().catch(() => '');
    throw Object.assign(new Error(`El modelo ${modelo} no acepta la búsqueda en Google (${det.slice(0, 120)}).`), { noSoporta: true });
  }
  if (!r.ok) {
    const det = await r.text().catch(() => '');
    const msg = det.match(/"message":\s*"([^"]+)"/)?.[1] ?? '';
    throw new Error(`Gemini respondió ${r.status}${msg ? ': ' + msg.slice(0, 160) : ''}.`);
  }
  const data = await r.json();
  sumarTokens(data?.usageMetadata?.totalTokenCount ?? 0);
  return { texto: data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '', data };
}

function aBase64(archivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(',')[1] ?? '');
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(archivo);
  });
}

const ESQUEMA_LUGARES = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      nombre: { type: 'STRING' }, ciudad: { type: 'STRING' }, pais: { type: 'STRING' }, pista: { type: 'STRING' },
    },
    required: ['nombre'],
  },
};

/** Lee texto, nota de voz, foto o video y devuelve los lugares (restaurantes, cafés…) que menciona o muestra. */
export async function extraerLugares(modelo: string, entrada: { texto?: string; archivo?: File; youtube?: string }): Promise<LugarExtraido[]> {
  const partes: unknown[] = [{
    text: 'Extrae los restaurantes, cafés u otros lugares concretos que se mencionan o se ven en este contenido. '
      + 'Para cada uno da: nombre exacto, ciudad, país (si se deducen del contenido: letreros, acento, dichos; si no, vacío) '
      + 'y una pista corta (dirección, barrio o qué se dice de él). No inventes lugares. Responde en español.',
  }];
  if (entrada.texto) partes.push({ text: entrada.texto });
  if (entrada.archivo) {
    if (entrada.archivo.size > MAX_BYTES) throw new Error('El archivo pesa más de 18 MB. Recórtalo o envía un video más corto.');
    partes.push({ inlineData: { mimeType: entrada.archivo.type || 'application/octet-stream', data: await aBase64(entrada.archivo) } });
  }
  // YouTube: Gemini ve el video desde el link (en baja resolución para gastar menos tokens).
  if (entrada.youtube) partes.push({ fileData: { fileUri: entrada.youtube, mimeType: 'video/*' } });
  const txt = await llamar(modelo, partes, ESQUEMA_LUGARES, entrada.youtube ? 120 : 90, entrada.youtube ? { mediaResolution: 'MEDIA_RESOLUTION_LOW' } : undefined);
  try { return (JSON.parse(txt) as LugarExtraido[]).map((l) => ({ nombre: l.nombre ?? '', ciudad: l.ciudad ?? '', pais: l.pais ?? '', pista: l.pista ?? '' })); }
  catch { return []; }
}

export interface RespuestaAsistente { respuesta: string; buscar: string; ids: string[]; }
const ESQUEMA_ASISTENTE = {
  type: 'OBJECT',
  properties: {
    respuesta: { type: 'STRING' },
    buscar: { type: 'STRING' },
    ids: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: ['respuesta'],
};

/** Asistente: recibe la pregunta y un resumen de los lugares guardados (no datos personales). */
export async function preguntarAsistente(modelo: string, pregunta: string, resumen: string, historial: { de: 'yo' | 'km0'; texto: string }[] = [], zona = ''): Promise<RespuestaAsistente> {
  const instrucciones = 'Eres el asistente de km0, una app personal de lugares. Hablas español de Colombia, breve y útil. '
    + 'Te paso TODOS los lugares guardados del usuario (id | nombre | tipo | barrio y ciudad | estado | distancia | calificación | ocasiones). '
    + 'Usa la conversación anterior para entender preguntas cortas (p. ej. "y uno que no tenga" se refiere a lo último que pidió). '
    + 'Si la pregunta se responde con sus lugares, devuelve sus ids en "ids" (máximo 5, los que mejor encajen por tipo y zona) y explica en "respuesta". '
    + 'Si pide lugares NUEVOS o no hay buenos candidatos guardados, pon en "buscar" una consulta CONCRETA para Google Places: tipo de comida o de lugar + zona. '
    + 'La zona es la que el usuario nombre; si no nombra ninguna, usa la ZONA ACTUAL que te paso (nunca inventes un barrio). '
    + 'Sin adjetivos como "buena", "mejor" o "rica": la app ya filtra por calificación (p. ej. "hamburguesas en Envigado"; nunca algo genérico como "recomendaciones populares"). '
    + 'Si pones "buscar" y no hay guardados que sirvan, deja "respuesta" vacía: la app mostrará lo que encuentre. '
    + 'No inventes lugares ni datos.';
  const charla = historial.slice(-6).map((m) => `${m.de === 'yo' ? 'USUARIO' : 'ASISTENTE'}: ${m.texto}`).join('\n');
  const txt = await llamar(modelo, [{ text: instrucciones }, { text: 'LUGARES:\n' + resumen }, ...(zona ? [{ text: 'ZONA ACTUAL: ' + zona }] : []), ...(charla ? [{ text: 'CONVERSACIÓN ANTERIOR:\n' + charla }] : []), { text: 'PREGUNTA: ' + pregunta }], ESQUEMA_ASISTENTE);
  try {
    const r = JSON.parse(txt) as Partial<RespuestaAsistente>;
    return { respuesta: r.respuesta ?? '', buscar: r.buscar ?? '', ids: r.ids ?? [] };
  } catch { return { respuesta: txt, buscar: '', ids: [] }; }
}
