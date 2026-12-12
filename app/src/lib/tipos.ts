// Tipos de lugar, cada uno con su ícono animado (ver ui/IconoTipo.tsx y brain/02 decisiones 26 y 36).
// Dos rubros: COMER (8 tipos, marcador redondo) y DORMIR (5 tipos, marcador "casita" con color propio).
export type TipoComer = 'cafe' | 'pescado' | 'carne' | 'mexicano' | 'italiano' | 'brunch' | 'helado' | 'bar';
export type TipoDormir = 'hotel' | 'ecohotel' | 'glamping' | 'cabana' | 'resort';
export type TipoHacer = 'plan';
export type TipoIglesia = 'iglesia';
export type Tipo = TipoComer | TipoDormir | TipoHacer | TipoIglesia;
export type Rubro = 'comer' | 'dormir' | 'hacer' | 'iglesia';

export const TIPOS: { id: TipoComer; nombre: string; corto: string }[] = [
  { id: 'cafe', nombre: 'Café', corto: 'Café' },
  { id: 'carne', nombre: 'Carnes y parrilla', corto: 'Carnes' },
  { id: 'pescado', nombre: 'Pescado y mar', corto: 'Mar' },
  { id: 'mexicano', nombre: 'Mexicano', corto: 'Mexicano' },
  { id: 'italiano', nombre: 'Italiano y pizza', corto: 'Italiano' },
  { id: 'brunch', nombre: 'Brunch y panadería', corto: 'Brunch' },
  { id: 'helado', nombre: 'Heladería y postres', corto: 'Postres' },
  { id: 'bar', nombre: 'Bar y rooftop', corto: 'Bar' },
];

export const TIPOS_DORMIR: { id: TipoDormir; nombre: string; corto: string }[] = [
  { id: 'hotel', nombre: 'Hotel', corto: 'Hotel' },
  { id: 'ecohotel', nombre: 'Ecohotel', corto: 'Ecohotel' },
  { id: 'glamping', nombre: 'Glamping', corto: 'Glamping' },
  { id: 'cabana', nombre: 'Cabaña', corto: 'Cabañas' },
  { id: 'resort', nombre: 'Resort', corto: 'Resort' },
];

export const TIPOS_HACER: { id: TipoHacer; nombre: string; corto: string }[] = [
  { id: 'plan', nombre: 'Plan o actividad', corto: 'Planes' },
];

export const TIPOS_IGLESIA: { id: TipoIglesia; nombre: string; corto: string }[] = [
  { id: 'iglesia', nombre: 'Iglesia Universal del Reino de Dios', corto: 'Iglesia' },
];

const DORMIR = new Set<Tipo>(TIPOS_DORMIR.map((t) => t.id));
export const esDormir = (t: Tipo): t is TipoDormir => DORMIR.has(t);
export const rubroDe = (t: Tipo): Rubro => (esDormir(t) ? 'dormir' : t === 'plan' ? 'hacer' : t === 'iglesia' ? 'iglesia' : 'comer');
export const nombreTipo = (t: Tipo) => [...TIPOS, ...TIPOS_DORMIR, ...TIPOS_HACER, ...TIPOS_IGLESIA].find((x) => x.id === t)?.nombre ?? '';
/** Color propio del tipo de hospedaje (CSS var definida en index.css para claro y oscuro). */
export const colorTipo = (t: Tipo) => (esDormir(t) || t === 'iglesia' ? `var(--t-${t})` : 'var(--ac)');

/** Tipo de hospedaje a partir de la categoría/tipo de Google y el nombre; null si no es hospedaje. */
export function tipoDormirDe(texto: string): TipoDormir | null {
  const c = texto.toLowerCase();
  if (/glamping|domo|geodesic|tipi|bell tent|campground|camping|campamento/.test(c)) return 'glamping';
  if (/resort|todo incluido|all.?inclusive|resort_hotel/.test(c)) return 'resort';
  if (/caba[ñn]a|cabin|chalet|cottage|refugio|bungalow|casa de campo|farmstay|finca hotel/.test(c)) return 'cabana';
  if (/eco.?hotel|eco.?lodge|ecolog|reserva natural|nature lodge|eco.?resort|ecoturismo/.test(c)) return 'ecohotel';
  if (/hotel|hostal|hostel|lodging|alojamiento|posada|bed and breakfast|b&b|motel|\binn\b|apartahotel|guest.?house|hospedaje/.test(c)) return 'hotel';
  return null;
}

/** Deduce el tipo desde la categoría de Google y el nombre. Restaurante genérico → carnes; lo que no es comida ni hospedaje → café. */
export function tipoDe(categoria: string, nombre: string): Tipo {
  const dormir = tipoDormirDe(`${categoria} ${nombre}`);
  // El nombre de un restaurante puede decir "hotel" (p. ej. "Restaurante del Hotel X"): la categoría manda si es de comida.
  const comidaEnCategoria = /restaurante|restaurant|caf[eé]|bar\b|panader|helad|pizz|asador|parrill/.test(categoria.toLowerCase());
  if (dormir && !comidaEnCategoria) return dormir;
  const c = `${categoria} ${nombre}`.toLowerCase();
  if (/mariscos|pescad|marisquer|cevich|sushi|mar\b|seafood|oyster|fish/.test(c)) return 'pescado';
  if (/mexican|taco|taquer|burrito|tex-?mex/.test(c)) return 'mexicano';
  if (/pizz|italian|pasta|trattor|osteria/.test(c)) return 'italiano';
  if (/helad|gelato|ice cream|postre|pasteler|reposter|crepe|creper|chocolate/.test(c)) return 'helado';
  if (/brunch|desayun|panader|bakery|pan\b|trigo|masas|croissant/.test(c)) return 'brunch';
  if (/\bbar\b|pub|rooftop|taberna|cocktail|cocteler|cervec|gastrobar|lounge/.test(c)) return 'bar';
  if (/caf[eé]|coffee|cafeter|tienda de café|roaster/.test(c)) return 'cafe';
  if (/asador|parrill|carne|steak|grill|bbq|churrasc|colombian|restaurante|restaurant|cocina|bistr|fondue/.test(c)) return 'carne';
  return 'cafe'; // lugares que no son de comida ni hospedaje (museos, centros comerciales) usan el ícono neutro de café
}
