// Modelo de datos de km0 (ver brain/08-arquitectura.md)
import { datosIniciales } from './datos';
const listaCafe = datosIniciales<{ lugares: unknown[] }>('lista-cafe.json');
import { tipoDe, type Tipo } from './tipos';

/** guardado = neutro (solo lo tengo en mis listas); quiero = quiero ir; fui = ya fui. */
export type Estado = 'guardado' | 'quiero' | 'fui';
export type Grupo = 'cafe' | 'restaurante' | 'brunch' | 'otro';

export interface Lugar {
  id: string;
  nombre: string;
  nota: string;
  direccion: string;
  lat: number;
  lng: number;
  calificacion: number | null;
  resenas: number | null;
  categoria: string;
  grupo: Grupo;
  tipo: Tipo;
  cerrado: '' | 'temporal' | 'permanente';
  estado: Estado;
  listas: string[];
  ciudad: string;
  pais: string;
  creado: number;
  visitado?: number;
  placeId?: string;
  /** Solo hospedajes: lo que Gemini averiguó (piscina, mar, comida, precio…), con fecha. */
  hospedaje?: InfoHospedaje;
  /** El tipo lo fijó Gemini o la importación de Google Maps: no recalcularlo con la categoría. */
  tipoFijo?: boolean;
  /** Para qué ocasión sirve: una cita, un evento… */
  ocasiones?: Ocasion[];
  /** Cuándo se intentó completar con Google (calificación, reseñas, categoría), aunque no se encontrara. */
  googleRevisado?: number;
  /** Qué dice la gente: resumen de las reseñas de Google, con fecha. */
  opinion?: Opinion;
}

export interface Opinion {
  resumen: string;        // 1-2 frases claras
  buenos: string[];       // lo que más elogian
  malos: string[];        // lo que más critican
  fuente: 'google' | 'gemini';
  n: number;              // reseñas leídas
  fecha: number;
}

export type Ocasion = 'cita' | 'eventos';
export const OCASIONES: { id: Ocasion; nombre: string; corto: string }[] = [
  { id: 'cita', nombre: 'Para una cita', corto: '❤️ Cita' },
  { id: 'eventos', nombre: 'Para eventos', corto: '🎉 Eventos' },
];

export type SiNo = 'si' | 'no' | '';
export type Comida = 'todo' | 'desayuno' | 'restaurante' | 'no' | '';
export interface InfoHospedaje {
  piscina: SiNo; piscinaNota: string;
  mar: SiNo; marNota: string;           // "A 300 m · 3 min caminando"
  comida: Comida; comidaNota: string;   // "Todo incluido: +$ 120.000 por persona"
  precio: number | null; moneda: string; precioNota: string; // por noche, aprox.
  servicios: string[];                  // claves: jacuzzi, spa, wifi, mascotas, fogata, vista, parqueadero, gimnasio, playa, aire, restaurante, bar
  resumen: string;
  fuentes: { titulo: string; url: string }[];
  fecha: number;
}

export const GRUPOS: { id: Grupo | 'todos'; nombre: string }[] = [
  { id: 'todos', nombre: 'Todos' },
  { id: 'cafe', nombre: 'Café' },
  { id: 'restaurante', nombre: 'Restaurantes' },
  { id: 'brunch', nombre: 'Brunch' },
  { id: 'otro', nombre: 'Otros' },
];

export function grupoDe(categoria: string, nombre = ''): Grupo {
  const c = (categoria + ' ' + nombre).toLowerCase();
  if (/brunch|desayuno/.test(c)) return 'brunch';
  if (/caf[eé]|cafeter|heladeri|pasteler|panader|bakery|coffee|crepe|reposter/.test(c)) return 'cafe';
  if (/restaurante|restaurant|pub|taberna|gastrobar|rooftop|cocina|bistr|fondue/.test(c)) return 'restaurante';
  return 'otro';
}

/** "Cra. 34 #7-87, El Poblado, Medellín, Antioquia" -> ciudad "Medellín" */
export function ciudadDe(direccion: string): string {
  const partes = direccion.split(',').map((p) => p.trim()).filter(Boolean);
  if (partes.length >= 2) return partes[partes.length - 2];
  return partes[0] || 'Sin ciudad';
}

export function semilla(): Lugar[] {
  const ahora = Date.now();
  type Fila = [string, string, string, number, number, number | null, number | null, string];
  return (listaCafe.lugares as Fila[])
    .filter((f) => f[7] !== 'Dirección') // filas que eran solo una dirección suelta
    .map((f, i) => {
      const [nombre, nota, direccion, lat, lng, calificacion, resenas, categoria] = f;
      const cerrado = /permanentemente/i.test(categoria) ? 'permanente' : /temporalmente/i.test(categoria) ? 'temporal' : '';
      return {
        id: 'g' + i,
        nombre, nota, direccion, lat, lng, calificacion, resenas,
        categoria: cerrado ? '' : categoria,
        grupo: grupoDe(cerrado ? '' : categoria, nombre),
        tipo: tipoDe(cerrado ? '' : categoria, nombre),
        cerrado,
        estado: 'guardado' as Estado,
        listas: ['Café'],
        ciudad: ciudadDe(direccion),
        pais: 'Colombia',
        creado: ahora,
      } satisfies Lugar;
    });
}

/** Filtro de calidad del usuario: 4,5★ y 200+ reseñas (configurable) */
export interface FiltroCalidad { minEstrellas: number; minResenas: number; }
export const FILTRO_DEFECTO: FiltroCalidad = { minEstrellas: 4.5, minResenas: 200 };

export function pasaFiltro(l: Pick<Lugar, 'calificacion' | 'resenas'>, f: FiltroCalidad): boolean | null {
  if (l.calificacion == null || l.resenas == null) return null;
  return l.calificacion >= f.minEstrellas && l.resenas >= f.minResenas;
}
