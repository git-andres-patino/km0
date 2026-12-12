// Hospedajes: Gemini averigua en la web (búsqueda de Google) lo importante de un hotel.
// Gratis: el proyecto "km0 IA" no tiene tarjeta. Se guarda en el lugar con fecha; a los 6 meses se marca en rojo.
import { llamarCompleto, MODELO_BUSQUEDA } from './gemini';
import type { Comida, InfoHospedaje, Lugar, SiNo } from './modelo';
import { tipoDormirDe, type TipoDormir } from './tipos';

export const SERVICIOS: Record<string, string> = {
  jacuzzi: 'Jacuzzi', spa: 'Spa', wifi: 'Wifi', mascotas: 'Pet friendly', fogata: 'Fogata', vista: 'Vista',
  parqueadero: 'Parqueadero', gimnasio: 'Gimnasio', playa: 'Playa', aire: 'Aire acondicionado', restaurante: 'Restaurante', bar: 'Bar',
  senderos: 'Senderos', kayak: 'Kayak', chimenea: 'Chimenea', cocina: 'Cocina',
};

const sn = (v: unknown): SiNo => (v === true || v === 'si' || v === 'sí' ? 'si' : v === false || v === 'no' ? 'no' : '');
const com = (v: unknown): Comida => (['todo', 'desayuno', 'restaurante', 'no'].includes(String(v)) ? String(v) as Comida : '');

/** Busca en la web piscina, mar, comida, servicios y precio por noche. Una llamada a Gemini con búsqueda. */
export async function investigarHospedaje(l: Lugar, _modelo?: string): Promise<{ info: InfoHospedaje; tipo: TipoDormir | null }> {
  const quien = [l.nombre, l.direccion || l.ciudad, l.pais].filter(Boolean).join(', ');
  const prompt = `Busca en internet el hospedaje "${quien}" (coordenadas ${l.lat.toFixed(4)}, ${l.lng.toFixed(4)}).
Responde SOLO con un objeto JSON (sin texto antes ni después, sin \`\`\`), en español de Colombia, con estas claves:
{"tipo": "hotel"|"ecohotel"|"glamping"|"cabana"|"resort",
 "piscina": "si"|"no"|"", "piscinaNota": "corta, p. ej. climatizada, infinita, horario",
 "mar": "si"|"no"|"" (si está a menos de 2 km del mar o tiene playa), "marNota": "distancia aproximada al mar, p. ej. A 300 m · 3 min caminando",
 "comida": "todo"|"desayuno"|"restaurante"|"no"|"" (todo = plan todo incluido disponible; desayuno = desayuno incluido), "comidaNota": "corta",
 "precio": número o null (precio aproximado por noche para 2 personas, en la moneda local, sin puntos ni símbolos), "moneda": "COP"|"MXN"|"USD"|...,
 "precioNota": "de dónde sale o temporada, corta",
 "servicios": lista con claves de: ${Object.keys(SERVICIOS).join(', ')},
 "resumen": "1 o 2 frases: qué tiene de especial"}
No inventes: si no encuentras un dato confiable, deja "" o null.`;
  const { texto, data } = await llamarCompleto(MODELO_BUSQUEDA, [{ text: prompt }], { segundos: 90, herramientas: [{ google_search: {} }], extra: { temperature: 0.1 } });
  const bloque = texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1);
  let j: Record<string, unknown>;
  try { j = JSON.parse(bloque); } catch { throw new Error('Gemini no devolvió los datos del hospedaje. Inténtalo de nuevo.'); }
  const chunks = (data?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? []) as { web?: { uri: string; title: string } }[];
  const fuentes = chunks.filter((c) => c.web?.uri).slice(0, 4).map((c) => ({ titulo: c.web!.title || 'Fuente', url: c.web!.uri }));
  const precio = typeof j.precio === 'number' && j.precio > 0 ? Math.round(j.precio) : Number(String(j.precio ?? '').replace(/\D/g, '')) || null;
  const info: InfoHospedaje = {
    piscina: sn(j.piscina), piscinaNota: String(j.piscinaNota ?? ''),
    mar: sn(j.mar), marNota: String(j.marNota ?? ''),
    comida: com(j.comida), comidaNota: String(j.comidaNota ?? ''),
    precio, moneda: String(j.moneda || 'COP').toUpperCase().slice(0, 3), precioNota: String(j.precioNota ?? ''),
    servicios: Array.isArray(j.servicios) ? (j.servicios as string[]).filter((x) => x in SERVICIOS) : [],
    resumen: String(j.resumen ?? ''), fuentes, fecha: Date.now(),
  };
  const t = String(j.tipo ?? '');
  const tipo = (['hotel', 'ecohotel', 'glamping', 'cabana', 'resort'].includes(t) ? t : tipoDormirDe(t)) as TipoDormir | null;
  return { info, tipo };
}

/** "$ 380 mil" (corto, para el mapa) o "$ 380.000" (largo). Otras monedas con su código. */
export function formatoPrecio(n: number | null | undefined, moneda = 'COP', corto = false): string {
  if (!n) return '';
  if (moneda === 'COP') {
    if (corto) return n >= 1_000_000 ? `$ ${(n / 1_000_000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M` : `$ ${Math.round(n / 1000)} mil`;
    return `$ ${n.toLocaleString('es-CO')}`;
  }
  return `${moneda} ${n.toLocaleString('es-CO')}`;
}
