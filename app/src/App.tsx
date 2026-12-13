import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as AppNativa } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useAjustes, useLugares, useTema } from './lib/almacen';
import { CENTRO_DEFECTO, pedirUbicacion, type Punto } from './lib/geo';
import { semilla, type Lugar } from './lib/modelo';
import { esDormir, type Rubro } from './lib/tipos';
import { investigarHospedaje } from './lib/hospedaje';
import { Inicio } from './pantallas/Inicio';
import { Agregar } from './pantallas/Agregar';
import { Asistente } from './pantallas/Asistente';
import { Pasaporte } from './pantallas/Pasaporte';
import { Paises } from './pantallas/Paises';
import { Ajustes } from './pantallas/Ajustes';
import { DetalleLugar } from './ui/Lugar';
import { IcMas } from './ui/Iconos';

type Pantalla = 'inicio' | 'pasaporte' | 'agregar' | 'asistente' | 'paises' | 'ajustes';

/** Datos averiguados en la vista previa que deben sobrevivir al guardar. */
const pick = (l: Lugar): Partial<Lugar> => {
  const r: Partial<Lugar> = {};
  if (l.opinion) r.opinion = l.opinion;
  if (l.hospedaje) r.hospedaje = l.hospedaje;
  if (l.calificacion != null) { r.calificacion = l.calificacion; r.resenas = l.resenas; }
  if (l.placeId) r.placeId = l.placeId;
  if (l.nota) r.nota = l.nota;
  if (l.tipoFijo) { r.tipo = l.tipo; r.tipoFijo = true; }
  return r;
};

export default function App() {
  const { lugares, actualizar, agregar, borrar } = useLugares();
  const { ajustes, setAjustes } = useAjustes();
  const oscuro = useTema(ajustes.tema);

  const [pantalla, setPantalla] = useState<Pantalla>('inicio');
  const [abierto, setAbierto] = useState<string>();
  // Lugar que se está mirando sin guardar (vista previa desde el asistente).
  const [previa, setPreviaEstado] = useState<Lugar | null>(null);
  // Lo que se averiguó en cada vista previa (fotos, opiniones, datos del hotel…) se recuerda para no perderlo ni pagarlo dos veces al guardar.
  const vistas = useRef<Record<string, Lugar>>({});
  const setPrevia = useCallback((v: Lugar | null | ((x: Lugar | null) => Lugar | null)) => {
    setPreviaEstado((x) => { const n = typeof v === 'function' ? v(x) : v; if (n) vistas.current[n.id] = n; return n; });
  }, []);
  const conLoVisto = useCallback((ls: Lugar[]) => ls.map((l) => (vistas.current[l.id] ? { ...vistas.current[l.id], ...l, ...pick(vistas.current[l.id]) } : l)), []);
  const [gps, setGps] = useState<Punto | null>(null);
  const [lugarElegido, setLugarElegido] = useState<{ nombre: string; p: Punto; rubro?: Rubro | 'todo'; puntos?: Punto[]; n: number } | null>(null);

  useEffect(() => { pedirUbicacion().then(setGps); }, []);

  // "Compartir → km0" desde TikTok, YouTube, Instagram…: la extensión abre km0://agregar?texto=…
  const [compartido, setCompartido] = useState<{ texto: string; n: number } | null>(null);
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const abrir = (url?: string) => {
      if (!url?.startsWith('km0://agregar')) return;
      const texto = new URL(url.replace('km0://', 'https://km0.local/')).searchParams.get('texto') ?? '';
      if (texto.trim()) { setCompartido({ texto, n: Date.now() }); setAbierto(undefined); setPantalla('agregar'); }
    };
    AppNativa.getLaunchUrl().then((r) => abrir(r?.url));
    const h = AppNativa.addListener('appUrlOpen', (e) => abrir(e.url));
    return () => { h.then((x) => x.remove()); };
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pantalla]);

  const centro = lugarElegido?.p ?? gps ?? CENTRO_DEFECTO;
  const nombreCentro = lugarElegido ? lugarElegido.nombre : gps ? 'Cerca de mí' : 'Medellín (aprox.)';
  const listas = useMemo(() => [...new Set(lugares.flatMap((l) => l.listas))], [lugares]);
  const lugarAbierto = lugares.find((l) => l.id === abierto);

  // Hospedajes nuevos: Gemini averigua piscina, mar, comida y precio en segundo plano (uno por uno, gratis).
  const investigarNuevos = useCallback(async (ls: Lugar[]) => {
    for (const l of ls.filter((x) => esDormir(x.tipo) && !x.hospedaje)) {
      try {
        const { info, tipo } = await investigarHospedaje(l, ajustes.modeloGemini);
        actualizar(l.id, { hospedaje: info, ...(tipo ? { tipo, tipoFijo: true } : {}) });
      } catch { /* sin clave, sin cupo o sin internet: se puede hacer luego desde la ficha */ }
    }
  }, [actualizar, ajustes.modeloGemini]);

  const alternarEstado = useCallback((id: string) => {
    const l = lugares.find((x) => x.id === id); if (!l) return;
    // Botón de la tarjeta: marca o quita "Quiero ir"; si ya fui, lo devuelve a neutro.
    actualizar(id, l.estado === 'guardado' ? { estado: 'quiero' } : { estado: 'guardado', visitado: undefined });
  }, [lugares, actualizar]);

  const nav: { id: Pantalla; nombre: string }[] = [
    { id: 'inicio', nombre: 'Inicio' }, { id: 'pasaporte', nombre: 'Pasaporte' },
    { id: 'agregar', nombre: '+' }, { id: 'asistente', nombre: 'Asistente' }, { id: 'paises', nombre: 'Países' },
  ];

  return (
    <>
      <main className="app">
        {pantalla === 'inicio' && <Inicio key={lugarElegido?.n ?? 0} rubroInicial={lugarElegido?.rubro} encuadre={lugarElegido?.puntos} lugares={lugares} centro={centro} yo={gps} oscuro={oscuro} onCentrarEnMi={() => { setLugarElegido(null); pedirUbicacion().then((p) => { if (p) setGps(p); }); }} nombreCentro={nombreCentro} filtro={ajustes.filtro} onAbrir={setAbierto} onEstado={alternarEstado} onPaises={() => setPantalla('paises')} onAjustes={() => setPantalla('ajustes')} />}
        {pantalla === 'pasaporte' && <Pasaporte lugares={lugares} onAbrir={setAbierto} />}
        {pantalla === 'agregar' && <Agregar key={compartido?.n ?? 0} inicial={compartido?.texto} centro={centro} filtro={ajustes.filtro} modelo={ajustes.modeloGemini} listas={listas} onCerrar={() => { setCompartido(null); setPantalla('inicio'); }} onGuardar={(ls) => { agregar(ls); setCompartido(null); setPantalla('inicio'); investigarNuevos(ls); }} />}
        {pantalla === 'asistente' && <Asistente lugares={lugares} centro={centro} zona={nombreCentro} filtro={ajustes.filtro} modelo={ajustes.modeloGemini} onAbrir={setAbierto} onGuardar={(ls) => { const c = conLoVisto(ls); agregar(c); investigarNuevos(c); }} onVer={(l) => setPrevia(vistas.current[l.id] ?? l)} />}
        {pantalla === 'paises' && <Paises lugares={lugares} onElegir={(nombre, p, rubro, puntos) => { setLugarElegido(p ? { nombre, p, rubro, puntos, n: Date.now() } : null); setPantalla('inicio'); }} />}
        {pantalla === 'ajustes' && <Ajustes lugares={lugares} actualizar={actualizar} ajustes={ajustes} setAjustes={setAjustes} onVolver={() => setPantalla('inicio')} onRestablecer={() => { localStorage.setItem('km0.lugares.v1', JSON.stringify(semilla())); localStorage.removeItem('km0.importado.google.v1'); location.reload(); }} />}
      </main>

      <nav className="nav" aria-label="Principal">
        {nav.map((n) => n.id === 'agregar'
          ? <button key={n.id} className="plus" aria-label="Agregar lugar" onClick={() => setPantalla('agregar')}><IcMas /></button>
          : <button key={n.id} aria-current={pantalla === n.id ? 'page' : undefined} onClick={() => setPantalla(n.id)}>{n.nombre}</button>)}
      </nav>

      {lugarAbierto && (
        <DetalleLugar l={lugarAbierto} centro={centro} filtro={ajustes.filtro} modelo={ajustes.modeloGemini} onCerrar={() => setAbierto(undefined)}
          onCambiar={(c) => actualizar(lugarAbierto.id, c)} onBorrar={() => { borrar(lugarAbierto.id); setAbierto(undefined); }} />
      )}

      {previa && !lugarAbierto && (() => {
        // Guardar = agregarlo a tus lugares y seguir viendo su ficha ya guardada.
        const guardar = (c: Partial<Lugar> = {}) => { const l = { ...previa, ...c }; agregar([l]); investigarNuevos([l]); setPrevia(null); setAbierto(l.id); };
        return (
          <DetalleLugar l={previa} previa centro={centro} filtro={ajustes.filtro} modelo={ajustes.modeloGemini}
            onCerrar={() => setPrevia(null)} onBorrar={() => setPrevia(null)} onGuardar={() => guardar()}
            // Mirar fotos, opiniones o datos del hotel solo actualiza la vista previa; marcar "Quiero ir"/"Ya fui" sí lo guarda.
            onCambiar={(c) => (c.estado && c.estado !== 'guardado' ? guardar(c) : setPrevia((x) => (x ? { ...x, ...c } : x)))} />
        );
      })()}
    </>
  );
}
