// Distancias y rumbos (sin APIs: matemática pura)
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
export interface Punto { lat: number; lng: number; }

/** Centro por defecto si el celular no da ubicación: centro de Medellín. */
export const CENTRO_DEFECTO: Punto = { lat: 6.2518, lng: -75.5636 };

const rad = (g: number) => (g * Math.PI) / 180;

export function distanciaKm(a: Punto, b: Punto): number {
  const R = 6371;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Rumbo en grados desde el norte (0 = norte, 90 = este) */
export function rumbo(a: Punto, b: Punto): number {
  const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function formatoDistancia(km: number): string {
  if (km < 1) return `${Math.round(km * 1000 / 10) * 10} m`;
  if (km < 10) return `${km.toFixed(1).replace('.', ',')} km`;
  return `${Math.round(km)} km`;
}

export async function pedirUbicacion(): Promise<Punto | null> {
  // En el iPhone se usa el GPS nativo (un solo permiso de iOS, sin el aviso extra de "localhost").
  if (Capacitor.isNativePlatform()) {
    try {
      const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60 * 1000 });
      return { lat: p.coords.latitude, lng: p.coords.longitude };
    } catch {
      return null;
    }
  }
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60 * 1000 },
    );
  });
}

/** Links de Google Maps: gratis, sin API key */
export function linkVerEnMaps(nombre: string, p: Punto, placeId?: string): string {
  const q = encodeURIComponent(nombre);
  return placeId
    ? `https://www.google.com/maps/search/?api=1&query=${q}&query_place_id=${placeId}`
    : `https://www.google.com/maps/search/?api=1&query=${q}%20${p.lat},${p.lng}`;
}
export function linkComoLlegar(nombre: string, p: Punto, placeId?: string): string {
  const base = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
  return placeId ? `${base}&destination_place_id=${placeId}` : `${base}&destination_name=${encodeURIComponent(nombre)}`;
}

/** Saca coordenadas de un link de Google Maps pegado (…/@6.2,-75.5,17z… o …!3d6.2!4d-75.5…) */
export function coordenadasDeLink(texto: string): Punto | null {
  const m1 = texto.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (m1) return { lat: +m1[1], lng: +m1[2] };
  const m2 = texto.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (m2) return { lat: +m2[1], lng: +m2[2] };
  const m3 = texto.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
  if (m3) return { lat: +m3[1], lng: +m3[2] };
  return null;
}
