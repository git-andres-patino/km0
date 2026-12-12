// "Qué dice la gente": UNA consulta a Google Places (detalles del lugar) trae calificación, número de reseñas,
// las 5 reseñas más relevantes y, si Google lo tiene, su propio resumen de reseñas.
// Si Google no trae resumen, Gemini (Flash Lite, ~1 peso) lo arma con esas reseñas. Todo queda guardado con fecha.
import { leerClave } from './claves';
import { consumir } from './topes';
import { BUNDLE_ID, buscarLugares } from './places';
import { llamar } from './gemini';
import { distanciaKm } from './geo';
import type { Lugar, Opinion } from './modelo';

interface ResenaApi { rating?: number; text?: { text?: string }; originalText?: { text?: string }; relativePublishTimeDescription?: string }
interface DetalleApi {
  rating?: number; userRatingCount?: number; primaryTypeDisplayName?: { text: string }; businessStatus?: string;
  reviews?: ResenaApi[]; reviewSummary?: { text?: { text?: string } }; editorialSummary?: { text?: string };
}

/** placeId confiable: el guardado, o uno nuevo solo si Google encuentra el mismo sitio (< 400 m). */
async function placeIdDe(l: Lugar): Promise<string> {
  if (l.placeId) return l.placeId;
  const [r] = await buscarLugares([l.nombre, l.ciudad !== '—' ? l.ciudad : ''].filter(Boolean).join(', '), l, 1);
  if (!r || distanciaKm(l, r) > 0.4) throw new Error('No encontré este lugar en Google Maps con ese nombre y ubicación.');
  return r.placeId;
}

export async function traerOpiniones(l: Lugar, modelo: string): Promise<Partial<Lugar>> {
  const clave = await leerClave('places');
  if (!clave) throw new Error('Falta la API key de Google Places (Ajustes).');
  const placeId = await placeIdDe(l);
  consumir('places');
  const r = await fetch(`https://places.googleapis.com/v1/places/${placeId}?languageCode=es`, {
    headers: {
      'X-Goog-Api-Key': clave, 'X-Ios-Bundle-Identifier': BUNDLE_ID,
      'X-Goog-FieldMask': 'rating,userRatingCount,primaryTypeDisplayName,businessStatus,reviews,reviewSummary,editorialSummary',
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`Google Places respondió ${r.status} al pedir las reseñas.`);
  const d = (await r.json()) as DetalleApi;
  const cambios: Partial<Lugar> = {
    placeId, googleRevisado: Date.now(),
    calificacion: d.rating ?? l.calificacion, resenas: d.userRatingCount ?? l.resenas,
    categoria: l.categoria || d.primaryTypeDisplayName?.text || '',
    ...(d.businessStatus === 'CLOSED_PERMANENTLY' ? { cerrado: 'permanente' as const } : {}),
  };
  const resenas = (d.reviews ?? []).map((x) => ({ estrellas: x.rating ?? 0, texto: (x.text?.text || x.originalText?.text || '').slice(0, 700), cuando: x.relativePublishTimeDescription ?? '' }))
    .filter((x) => x.texto);
  const resumenGoogle = d.reviewSummary?.text?.text || '';
  if (!resenas.length && !resumenGoogle) {
    cambios.opinion = { resumen: d.editorialSummary?.text || 'Google no tiene reseñas escritas de este lugar.', buenos: [], malos: [], fuente: 'google', n: 0, fecha: Date.now() };
    return cambios;
  }
  // Gemini ordena todo en: frase clara + lo bueno + lo malo (usa el resumen de Google si existe).
  const esquema = { type: 'OBJECT', properties: { resumen: { type: 'STRING' }, buenos: { type: 'ARRAY', items: { type: 'STRING' } }, malos: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['resumen'] };
  const prompt = `Resume en español de Colombia qué dice la gente de "${l.nombre}". Sé muy claro y breve:
"resumen": 1 o 2 frases (máx. 40 palabras) con la impresión general.
"buenos": hasta 4 cosas que más elogian (2 a 5 palabras cada una).
"malos": hasta 3 quejas que se repiten (2 a 5 palabras cada una); vacío si no hay.
No inventes nada que no esté en el texto.`;
  const fuente = [resumenGoogle ? `RESUMEN DE GOOGLE: ${resumenGoogle}` : '', ...resenas.map((x, i) => `RESEÑA ${i + 1} (${x.estrellas}★, ${x.cuando}): ${x.texto}`)].filter(Boolean).join('\n');
  const txt = await llamar(modelo, [{ text: prompt }, { text: fuente }], esquema, 60);
  let j: Partial<Opinion> = {};
  try { j = JSON.parse(txt); } catch { j = { resumen: resumenGoogle || txt }; }
  cambios.opinion = { resumen: j.resumen || resumenGoogle, buenos: (j.buenos ?? []).slice(0, 4), malos: (j.malos ?? []).slice(0, 3), fuente: resumenGoogle ? 'google' : 'gemini', n: resenas.length, fecha: Date.now() };
  return cambios;
}
