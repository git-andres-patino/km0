// Pruebas de conexión GRATIS: no gastan cupo pagado ni cuentan en los topes.
import { leerClave, type NombreClave } from './claves';
import { BUNDLE_ID } from './places';
import { modelosDisponibles, ordenarCandidatos } from './modelos';

export async function probarClave(n: NombreClave): Promise<string> {
  const clave = await leerClave(n);
  if (!clave) throw new Error('Primero guarda la clave.');
  if (n === 'gemini') {
    // Listar modelos no consume cuota de generación.
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', { headers: { 'x-goog-api-key': clave } });
    if (!r.ok) throw new Error(`Gemini respondió ${r.status}. Revisa que la clave esté bien copiada.`);
    const nombres = await modelosDisponibles(true);
    const usa = ordenarCandidatos(nombres, 'gemini-flash-lite-latest')[0];
    return `Gemini conectado ✓ · ${nombres.length} modelos disponibles · la app usará ${usa ?? 'el de Ajustes'}`;
  }
  // Text Search pidiendo solo el id = SKU "Essentials IDs Only", que Google no cobra.
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': clave, 'X-Goog-FieldMask': 'places.id', 'X-Ios-Bundle-Identifier': BUNDLE_ID },
    body: JSON.stringify({ textQuery: 'Parque Lleras, Medellín', pageSize: 1 }),
  });
  if (r.status === 403) throw new Error('Google rechazó la clave (403). Si estás en el navegador es normal: la clave solo funciona desde la app del iPhone.');
  if (!r.ok) throw new Error(`Google Places respondió ${r.status}.`);
  return 'Google Places conectado ✓';
}
