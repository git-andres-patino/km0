// Datos iniciales de la app. Los reales del dueño viven en src/data/privado/ (NO se suben al repo: está en .gitignore).
// Si esa carpeta no existe (por ejemplo, al clonar el repo público), se usan los de src/data/ejemplo/, que son genéricos.
const privados = import.meta.glob('../data/privado/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const ejemplos = import.meta.glob('../data/ejemplo/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

export function datosIniciales<T>(archivo: 'lista-cafe.json' | 'listas-google.json' | 'iglesias.json'): T {
  return (privados[`../data/privado/${archivo}`] ?? ejemplos[`../data/ejemplo/${archivo}`]) as T;
}
export const usaDatosDeEjemplo = Object.keys(privados).length === 0;
