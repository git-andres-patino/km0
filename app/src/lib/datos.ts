// Datos iniciales de la app. Los reales del dueño viven en privado/datos/ en la raíz del proyecto, que es el repo PRIVADO km0-privado (NO se suben al repo: está en .gitignore).
// Si esa carpeta no existe (por ejemplo, al clonar el repo público), se usan los de src/data/ejemplo/, que son genéricos.
const privados = import.meta.glob('../../../privado/datos/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const ejemplos = import.meta.glob('../data/ejemplo/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

export function datosIniciales<T>(archivo: 'lista-cafe.json' | 'listas-google.json' | 'iglesias.json'): T {
  return (privados[`../../../privado/datos/${archivo}`] ?? ejemplos[`../data/ejemplo/${archivo}`]) as T;
}
export const usaDatosDeEjemplo = Object.keys(privados).length === 0;
