// API keys del usuario (Google Places y Gemini).
// - En el iPhone (app nativa con Capacitor) se guardan en el LLAVERO de iOS (Keychain), cifradas por el sistema.
// - En el navegador (modo desarrollo) caen a localStorage, que NO es seguro: solo para pruebas.
// Nunca se escriben en el código ni se suben a ningún lado.
import { Capacitor } from '@capacitor/core';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

export type NombreClave = 'places' | 'gemini';
const PREFIJO = 'km0.clave.';

export const esNativo = () => Capacitor.isNativePlatform();

export async function leerClave(n: NombreClave): Promise<string> {
  try {
    if (esNativo()) return ((await SecureStorage.get(PREFIJO + n)) as string | null) ?? '';
    return localStorage.getItem(PREFIJO + n) ?? '';
  } catch {
    return '';
  }
}

export async function guardarClave(n: NombreClave, valor: string): Promise<void> {
  const v = valor.trim();
  if (esNativo()) {
    if (v) await SecureStorage.set(PREFIJO + n, v);
    else await SecureStorage.remove(PREFIJO + n);
    return;
  }
  if (v) localStorage.setItem(PREFIJO + n, v);
  else localStorage.removeItem(PREFIJO + n);
}

/** Muestra solo el final de la clave: ••••••abcd */
export function enmascarar(v: string): string {
  return v ? '••••••' + v.slice(-4) : '';
}
