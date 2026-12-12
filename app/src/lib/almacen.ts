// Guardado local de lugares y ajustes (en el dispositivo, sin servidor)
import { useCallback, useEffect, useState } from 'react';
import { FILTRO_DEFECTO, semilla, type FiltroCalidad, type Lugar } from './modelo';
import { tipoDe } from './tipos';
import { importarListasGoogle, K_IMPORTADO, migrarIglesias, migrarPlanes } from './importarGoogle';

const K_LUGARES = 'km0.lugares.v1';
const K_AJUSTES = 'km0.ajustes.v1';

export type Tema = 'sistema' | 'claro' | 'oscuro';
export interface Ajustes { tema: Tema; filtro: FiltroCalidad; modeloGemini: string; }
export const AJUSTES_DEFECTO: Ajustes = { tema: 'sistema', filtro: FILTRO_DEFECTO, modeloGemini: 'gemini-flash-lite-latest' };

function cargarBase(): Lugar[] {
  try {
    const raw = localStorage.getItem(K_LUGARES);
    if (raw) return (JSON.parse(raw) as Lugar[]).map((l) => (l.tipoFijo ? l : { ...l, tipo: tipoDe(l.categoria, l.nombre) }));
  } catch { /* datos dañados: se vuelve a la semilla */ }
  return semilla();
}

function cargarLugares(): Lugar[] {
  let ls = cargarBase();
  // Importación única de las listas de Google Maps (sesión 9): se hace una sola vez por teléfono.
  if (!localStorage.getItem(K_IMPORTADO)) {
    const r = importarListasGoogle(ls);
    ls = r.lugares;
    localStorage.setItem(K_IMPORTADO, JSON.stringify({ fecha: Date.now(), nuevos: r.nuevos, fusionados: r.fusionados }));
  }
  ls = migrarPlanes(ls) ?? ls;
  ls = migrarIglesias(ls) ?? ls;
  // 12 dic 2026: nace el estado neutro "guardado". Lo importado (semilla "g…" e importación "gm…") nunca lo marcó el usuario.
  if (!localStorage.getItem('km0.estados.v2')) {
    ls = ls.map((l) => (l.estado === 'quiero' && /^g/.test(l.id) ? { ...l, estado: 'guardado' as const } : l));
    localStorage.setItem('km0.estados.v2', '1');
  }
  localStorage.setItem(K_LUGARES, JSON.stringify(ls));
  return ls;
}

export function useLugares() {
  const [lugares, setLugares] = useState<Lugar[]>(cargarLugares);
  useEffect(() => { localStorage.setItem(K_LUGARES, JSON.stringify(lugares)); }, [lugares]);

  const actualizar = useCallback((id: string, cambios: Partial<Lugar>) => {
    setLugares((ls) => ls.map((l) => (l.id === id ? { ...l, ...cambios } : l)));
  }, []);
  const agregar = useCallback((nuevos: Lugar[]) => setLugares((ls) => [...nuevos, ...ls]), []);
  const borrar = useCallback((id: string) => setLugares((ls) => ls.filter((l) => l.id !== id)), []);
  return { lugares, actualizar, agregar, borrar };
}

export function useAjustes() {
  const [ajustes, setAjustes] = useState<Ajustes>(() => {
    try {
      const a: Ajustes = { ...AJUSTES_DEFECTO, ...JSON.parse(localStorage.getItem(K_AJUSTES) || '{}') };
      // Dic 2026: Flash tiene solo 20 consultas gratis al día; se pasa a Flash Lite (500/día).
      if (a.modeloGemini === 'gemini-flash-latest') a.modeloGemini = AJUSTES_DEFECTO.modeloGemini;
      return a;
    } catch { return AJUSTES_DEFECTO; }
  });
  useEffect(() => { localStorage.setItem(K_AJUSTES, JSON.stringify(ajustes)); }, [ajustes]);
  return { ajustes, setAjustes };
}

/** Aplica claro/oscuro en <html data-tema> según ajuste o el sistema. Devuelve si está en oscuro. */
export function useTema(tema: Tema): boolean {
  const [oscuro, setOscuro] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const aplicar = () => {
      const o = tema === 'oscuro' || (tema === 'sistema' && mq.matches);
      document.documentElement.dataset.tema = o ? 'oscuro' : 'claro';
      setOscuro(o);
    };
    aplicar();
    mq.addEventListener('change', aplicar);
    return () => mq.removeEventListener('change', aplicar);
  }, [tema]);
  return oscuro;
}
