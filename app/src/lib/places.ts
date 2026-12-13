// Google Places API (New) · Text Search. Requiere la clave "places" del usuario.
import { leerClave } from './claves';
import { consumir } from './topes';
import type { Punto } from './geo';

export const BUNDLE_ID = 'co.km0.app'; // debe coincidir con la restricción de la clave en Google Cloud

export interface ResultadoPlace {
  placeId: string;
  nombre: string;
  direccion: string;
  lat: number;
  lng: number;
  calificacion: number | null;
  resenas: number | null;
  categoria: string;
  ciudad: string;
  pais: string;
  cerrado: boolean;
  tipoGoogle: string;
}

const CAMPOS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.location', 'places.rating',
  'places.userRatingCount', 'places.primaryTypeDisplayName', 'places.primaryType', 'places.businessStatus', 'places.addressComponents',
].join(',');

interface ComponenteDireccion { longText?: string; types?: string[] }
interface PlaceApi {
  id: string; displayName?: { text: string }; formattedAddress?: string; location?: { latitude: number; longitude: number };
  rating?: number; userRatingCount?: number; primaryTypeDisplayName?: { text: string }; primaryType?: string; businessStatus?: string;
  addressComponents?: ComponenteDireccion[];
}

export async function buscarLugares(consulta: string, cerca?: Punto, max = 5): Promise<ResultadoPlace[]> {
  const clave = await leerClave('places');
  if (!clave) throw new Error('Falta la API key de Google Places. Agrégala en Ajustes.');
  consumir('places');
  const body: Record<string, unknown> = { textQuery: consulta, languageCode: 'es', maxResultCount: max };
  if (cerca) body.locationBias = { circle: { center: { latitude: cerca.lat, longitude: cerca.lng }, radius: 50000 } };
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': clave,
      'X-Goog-FieldMask': CAMPOS,
      'X-Ios-Bundle-Identifier': BUNDLE_ID,
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Google Places respondió ${r.status}. Revisa la clave y sus restricciones en Ajustes.`);
  const data = (await r.json()) as { places?: PlaceApi[] };
  return (data.places ?? []).map((p) => {
    const comp = p.addressComponents ?? [];
    const de = (t: string) => comp.find((c) => c.types?.includes(t))?.longText ?? '';
    return {
      placeId: p.id,
      nombre: p.displayName?.text ?? '',
      direccion: p.formattedAddress ?? '',
      lat: p.location?.latitude ?? 0,
      lng: p.location?.longitude ?? 0,
      calificacion: p.rating ?? null,
      resenas: p.userRatingCount ?? null,
      categoria: p.primaryTypeDisplayName?.text ?? '',
      ciudad: de('locality') || de('administrative_area_level_2') || de('administrative_area_level_1'),
      pais: de('country'),
      cerrado: p.businessStatus === 'CLOSED_PERMANENTLY',
      tipoGoogle: p.primaryType ?? '',
    };
  });
}
