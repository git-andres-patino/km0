// Mapa real con MapLibre + teselas gratis de OpenFreeMap (OpenStreetMap). Sin API key ni costo.
// El estilo base se recolorea con la paleta de km0 (claro y oscuro). Los marcadores llevan el ícono animado del tipo.
import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import urlWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

maplibregl.setWorkerUrl(urlWorker);
import type { Lugar } from '../lib/modelo';
import type { Punto } from '../lib/geo';
import { esDormir, colorTipo } from '../lib/tipos';
import { formatoPrecio } from '../lib/hospedaje';
import { svgTipo } from './IconoTipo';

const ESTILO = 'https://tiles.openfreemap.org/styles/positron';

const PALETA = {
  claro: { tierra: '#EEEFE9', parque: '#DCE8DF', agua: '#CFDDE8', edificio: '#E4E5DE', calle: '#FFFFFF', borde: '#DCDFD6', texto: '#5D6475', halo: '#EEEFE9' },
  oscuro: { tierra: '#121620', parque: '#172629', agua: '#14213A', edificio: '#1A1F2C', calle: '#272D3F', borde: '#1C2130', texto: '#8C93A8', halo: '#121620' },
};

function recolorear(map: maplibregl.Map, oscuro: boolean) {
  const c = oscuro ? PALETA.oscuro : PALETA.claro;
  const set = (id: string, prop: string, v: unknown) => { try { (map.setPaintProperty as (a: string, b: string, c: unknown) => void).call(map, id, prop, v); } catch { /* capa sin esa propiedad */ } };
  for (const l of map.getStyle().layers ?? []) {
    const id = l.id;
    if (l.type === 'background') set(id, 'background-color', c.tierra);
    else if (l.type === 'fill') {
      if (/water/.test(id)) set(id, 'fill-color', c.agua);
      else if (/park|wood|landcover|grass/.test(id)) set(id, 'fill-color', c.parque);
      else if (/building/.test(id)) { set(id, 'fill-color', c.edificio); set(id, 'fill-outline-color', c.edificio); }
      else set(id, 'fill-color', c.tierra);
    } else if (l.type === 'line') {
      if (/water/.test(id)) set(id, 'line-color', c.agua);
      else if (/casing|boundary/.test(id)) set(id, 'line-color', c.borde);
      else set(id, 'line-color', c.calle);
    } else if (l.type === 'symbol') {
      if (/shield/.test(id)) { try { map.setLayoutProperty(id, 'visibility', 'none'); } catch { /* nada */ } }
      set(id, 'text-color', c.texto); set(id, 'text-halo-color', c.halo);
    }
  }
}

interface Props {
  lugares: Lugar[]; centro: Punto; yo: Punto | null; oscuro: boolean;
  seleccionado?: string; onElegir: (id: string) => void; volarA?: number;
  /** Si viene, el mapa encuadra todos estos puntos (ciudad elegida en Países). */
  encuadre?: Punto[];
}

export function Mapa({ lugares, centro, yo, oscuro, seleccionado, onElegir, volarA, encuadre }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const marcas = useRef<maplibregl.Marker[]>([]);
  const marcaYo = useRef<maplibregl.Marker | null>(null);
  const datos = useRef({ lugares, seleccionado, onElegir });
  datos.current = { lugares, seleccionado, onElegir };

  // Crear el mapa una vez
  useEffect(() => {
    if (!caja.current) return;
    const m = new maplibregl.Map({ container: caja.current, style: ESTILO, center: [centro.lng, centro.lat], zoom: 13.2, attributionControl: { compact: true } });
    mapa.current = m;
    m.on('style.load', () => recolorear(m, document.documentElement.dataset.tema === 'oscuro'));
    m.on('moveend', () => pintar());
    m.on('load', () => pintar());
    return () => { m.remove(); mapa.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tema
  useEffect(() => { const m = mapa.current; if (m?.isStyleLoaded()) recolorear(m, oscuro); }, [oscuro]);
  // Volver a pintar cuando cambian lugares o selección
  useEffect(() => { pintar(); }, [lugares, seleccionado]);
  // Volar al centro cuando cambia (ciudad elegida o "centrar en mí")
  useEffect(() => {
    const m = mapa.current; if (!m) return;
    if (encuadre && encuadre.length > 1) {
      const lngs = encuadre.map((p) => p.lng), lats = encuadre.map((p) => p.lat);
      m.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding: { top: 230, bottom: 300, left: 60, right: 60 }, maxZoom: 14, duration: 600 });
      return;
    }
    m.easeTo({ center: [centro.lng, centro.lat], zoom: encuadre ? 13.5 : Math.max(m.getZoom(), 13), duration: 600 });
  }, [centro.lat, centro.lng, volarA, encuadre]); // eslint-disable-line react-hooks/exhaustive-deps
  // Punto azul de "tú"
  useEffect(() => {
    const m = mapa.current; if (!m) return;
    marcaYo.current?.remove();
    if (yo) {
      const el = document.createElement('div'); el.className = 'yo'; el.setAttribute('aria-label', 'Tu ubicación');
      marcaYo.current = new maplibregl.Marker({ element: el }).setLngLat([yo.lng, yo.lat]).addTo(m);
    }
  }, [yo]);

  /** Agrupa los lugares que quedan a menos de 46 px en pantalla y dibuja marcadores o burbujas "+N". */
  function pintar() {
    const m = mapa.current; if (!m) return;
    const { lugares: ls, seleccionado: sel, onElegir: elegir } = datos.current;
    marcas.current.forEach((x) => x.remove()); marcas.current = [];
    const grupos: { px: maplibregl.Point; items: Lugar[] }[] = [];
    const orden = [...ls].sort((a, b) => (a.id === sel ? -1 : b.id === sel ? 1 : 0));
    for (const l of orden) {
      const px = m.project([l.lng, l.lat]);
      const g = l.id === sel ? undefined : grupos.find((gr) => gr.items[0].id !== sel && Math.hypot(gr.px.x - px.x, gr.px.y - px.y) < 46);
      if (g) g.items.push(l); else grupos.push({ px, items: [l] });
    }
    for (const g of grupos) {
      let el: HTMLElement;
      if (g.items.length === 1) {
        const l = g.items[0];
        el = document.createElement('button');
        const casa = esDormir(l.tipo), templo = l.tipo === 'iglesia';
        el.className = `marca ${casa ? 'casa' : ''} ${templo ? 'templo' : ''} ${l.estado === 'fui' ? 'fui' : l.estado === 'guardado' ? 'neutro' : ''} ${l.id === sel ? 'sel' : ''}`;
        if (casa || templo) el.style.setProperty('--anillo', colorTipo(l.tipo));
        const precio = casa && l.hospedaje?.precio ? formatoPrecio(l.hospedaje.precio, l.hospedaje.moneda, true) : '';
        el.setAttribute('aria-label', `${l.nombre}${precio ? ', ' + precio + ' la noche' : ''}, ${l.estado === 'fui' ? 'ya fuiste' : l.estado === 'quiero' ? 'quiero ir' : 'guardado'}`);
        el.innerHTML = `<span class="disco">${svgTipo(l.tipo, 32)}${l.estado === 'fui' ? '<span class="ok">✓</span>' : ''}</span><span class="punta"></span>`
          + (precio ? `<span class="precio">${precio}</span>` : '');
        el.onclick = (e) => { e.stopPropagation(); elegir(l.id); };
      } else {
        el = document.createElement('button');
        el.className = 'grupo';
        el.textContent = `+${g.items.length}`;
        el.setAttribute('aria-label', `Grupo de ${g.items.length} lugares; toca para acercar`);
        const lng = g.items.reduce((s, x) => s + x.lng, 0) / g.items.length;
        const lat = g.items.reduce((s, x) => s + x.lat, 0) / g.items.length;
        el.onclick = (e) => { e.stopPropagation(); m.easeTo({ center: [lng, lat], zoom: m.getZoom() + 2, duration: 500 }); };
      }
      const pos = g.items.length === 1 ? [g.items[0].lng, g.items[0].lat] : m.unproject(g.px).toArray();
      marcas.current.push(new maplibregl.Marker({ element: el, anchor: g.items.length === 1 ? 'bottom' : 'center' }).setLngLat(pos as [number, number]).addTo(m));
    }
  }

  return <div className="mapa-wrap" ref={caja} />;
}
