import { useEffect, useRef, useState } from 'react';
import { nombreTipo, tipoDe } from '../lib/tipos';
import { grupoDe, pasaFiltro, type FiltroCalidad, type Lugar } from '../lib/modelo';
import { distanciaKm, formatoDistancia, linkComoLlegar, linkVerEnMaps, type Punto } from '../lib/geo';
import { leerClave } from '../lib/claves';
import { preguntarAsistente } from '../lib/gemini';
import { buscarLugares, type ResultadoPlace } from '../lib/places';
import { IcEnviar, IcFlecha } from '../ui/Iconos';

interface Mensaje { de: 'yo' | 'km0'; texto: string; mios?: Lugar[]; externos?: ResultadoPlace[]; }
interface Props { lugares: Lugar[]; centro: Punto; zona?: string; filtro: FiltroCalidad; modelo: string; onAbrir: (id: string) => void; onGuardar: (l: Lugar[]) => void; onVer: (l: Lugar) => void; }

const fmt = new Intl.NumberFormat('es-CO');

export function Asistente({ lugares, centro, zona, filtro, modelo, onAbrir, onGuardar, onVer }: Props) {
  const [msgs, setMsgs] = useState<Mensaje[]>([]);
  const [txt, setTxt] = useState('');
  const [cargando, setCargando] = useState(false);
  const [hayClave, setHayClave] = useState<boolean | null>(null);
  const fin = useRef<HTMLDivElement>(null);
  useEffect(() => { leerClave('gemini').then((k) => setHayClave(!!k)); }, []);
  useEffect(() => { fin.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  async function enviar() {
    const q = txt.trim(); if (!q || cargando) return;
    setTxt(''); setMsgs((m) => [...m, { de: 'yo', texto: q }]); setCargando(true);
    try {
      const resumen = lugares
        .filter((l) => l.cerrado !== 'permanente')
        .map((l) => ({ l, d: distanciaKm(centro, l) })).sort((a, b) => a.d - b.d)
        .map(({ l, d }) => {
          const zona = l.direccion.split(',').map((x) => x.trim()).filter((x) => !/^(Antioquia|Colombia)$/.test(x)).slice(-2).join(', ') || l.ciudad;
          return `${l.id} | ${l.nombre} | ${nombreTipo(l.tipo)}${l.categoria ? ' (' + l.categoria + ')' : ''} | ${zona} | ${l.estado === 'fui' ? 'ya fui' : l.estado === 'quiero' ? 'quiero ir' : 'guardado'} | ${formatoDistancia(d)} | ${l.calificacion ?? '?'}★ | ${(l.ocasiones ?? []).join(',')}`;
        }).join('\n');
      // "Cerca de mí" no le dice nada a Gemini: se usa el barrio del lugar guardado más cercano.
      const cercano = resumen.split('\n')[0]?.split(' | ')[3] ?? '';
      const zonaTexto = zona && zona !== 'Cerca de mí' && !zona.includes('aprox') ? zona : cercano || zona || '';
      const r = await preguntarAsistente(modelo, q, resumen, msgs, zonaTexto);
      const mios = r.ids.map((id) => lugares.find((l) => l.id === id)).filter(Boolean) as Lugar[];
      let externos: ResultadoPlace[] | undefined;
      let errorBusqueda = '';
      const descartes = { guardados: 0, filtro: 0, cerrados: 0, total: 0 };
      if (r.buscar) {
        // Ya guardado = mismo placeId, o a menos de 40 m Y con nombre parecido (en zonas densas hay muchos locales pegados).
        const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
        const parecido = (a: string, b: string) => { const wa = norm(a), wb = norm(b); return wa.some((w) => wb.includes(w)); };
        const yaGuardado = (p: ResultadoPlace) => lugares.some((l) => (l.placeId && l.placeId === p.placeId) || (distanciaKm(l, p) < 0.04 && parecido(l.nombre, p.nombre)));
        try {
          const todos = await buscarLugares(r.buscar, centro, 20);
          descartes.total = todos.length;
          externos = todos.filter((p) => {
            if (p.cerrado) { descartes.cerrados++; return false; }
            if (yaGuardado(p)) { descartes.guardados++; return false; }
            if (pasaFiltro(p, filtro) === false) { descartes.filtro++; return false; }
            return true;
          }).slice(0, 5);
        } catch (e) { errorBusqueda = (e as Error).message; }
      }
      // Gemini escribe su respuesta ANTES de la búsqueda en Google, así que cuando hubo búsqueda el texto lo arma la app con lo que sí se encontró.
      let texto = r.respuesta;
      if (r.buscar) {
        const n = externos?.length ?? 0;
        const intro = mios.length ? `${r.respuesta}\n\n` : '';
        const filtroTxt = `${String(filtro.minEstrellas).replace('.', ',')}★ y ${filtro.minResenas}+ reseñas`;
        const porque = [
          descartes.guardados && `${descartes.guardados} ya están en tus listas`,
          descartes.filtro && `${descartes.filtro} no pasan tu filtro (${filtroTxt})`,
          descartes.cerrados && `${descartes.cerrados} cerraron`,
        ].filter(Boolean).join(', ');
        texto = errorBusqueda
          ? `${intro}No pude buscar en Google: ${errorBusqueda}`
          : n
            ? `${intro}Busqué “${r.buscar}” y encontré ${n} ${n === 1 ? 'lugar que no está' : 'lugares que no están'} en tus listas y pasan tu filtro:`
            : descartes.total
              ? `${intro}Busqué “${r.buscar}”: Google dio ${descartes.total} resultados, pero ${porque}. Prueba con otra zona o baja el filtro en Ajustes.`
              : `${intro}Busqué “${r.buscar}” y Google no devolvió resultados. Prueba diciéndolo de otra forma o con otra zona.`;
      }
      setMsgs((m) => [...m, { de: 'km0', texto: texto || 'No encontré nada con tu filtro.', mios, externos }]);
    } catch (e) { setMsgs((m) => [...m, { de: 'km0', texto: (e as Error).message }]); }
    setCargando(false);
  }

  /** Resultado de Google → lugar (todavía sin guardar). El id sale del placeId para reutilizar fotos y menú si luego se guarda. */
  const aLugar = (p: ResultadoPlace): Lugar => {
    const ahora = Date.now();
    return { id: 'p' + p.placeId, nombre: p.nombre, nota: '', direccion: p.direccion, lat: p.lat, lng: p.lng, calificacion: p.calificacion, resenas: p.resenas, categoria: p.categoria, grupo: grupoDe(p.categoria, p.nombre), tipo: tipoDe(`${p.categoria} ${p.tipoGoogle.replace(/_/g, ' ')}`, p.nombre), cerrado: '', estado: 'guardado', listas: ['Guardados desde el asistente'], ciudad: p.ciudad || '—', pais: p.pais || 'Colombia', creado: ahora, placeId: p.placeId };
  };
  const yaGuardado = (p: ResultadoPlace) => lugares.find((l) => l.placeId === p.placeId);
  const guardarExterno = (p: ResultadoPlace) => onGuardar([aLugar(p)]);

  return (
    <>
      <div className="row">
        <span aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 24, background: 'var(--pr)', color: 'var(--ac)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IcFlecha /></span>
        <div><h1 className="h1" style={{ fontSize: 28 }}>Asistente</h1><div className="aviso">Conoce tus {lugares.length} lugares</div></div>
      </div>

      {hayClave === false && <div className="card aviso">Para conversar falta la <strong>API key de Gemini</strong>. Agrégala en Ajustes (botón arriba a la derecha en Inicio).</div>}
      {msgs.length === 0 && hayClave && (
        <div className="card aviso">Prueba: “quiero un café bueno cerca donde no haya ido” o “¿qué brunch tengo en Laureles?”. Si no hay nada en tus listas, busco afuera con tu filtro.</div>
      )}

      {msgs.map((m, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: m.de === 'yo' ? 'flex-end' : 'stretch' }}>
          <div style={m.de === 'yo'
            ? { background: 'var(--pr)', color: 'var(--onpr)', padding: '12px 16px', borderRadius: '20px 20px 6px 20px', maxWidth: '85%' }
            : { background: 'var(--sf)', border: '1px solid var(--ln)', padding: '12px 16px', borderRadius: '20px 20px 20px 6px', maxWidth: '92%', whiteSpace: 'pre-line' }}>{m.texto}</div>
          {m.mios?.map((l) => (
            <button key={l.id} className="card" style={{ textAlign: 'left' }} onClick={() => onAbrir(l.id)}>
              <div className="eyebrow">{l.estado === 'fui' ? 'Ya fuiste' : 'En tus listas'} · {formatoDistancia(distanciaKm(centro, l))}</div>
              <div className="h2" style={{ marginTop: 4 }}>{l.nombre}</div>
              <div className="aviso num">{[l.calificacion != null ? `${String(l.calificacion).replace('.', ',')} ★` : '', l.resenas != null ? `${fmt.format(l.resenas)} reseñas` : '', l.categoria || nombreTipo(l.tipo)].filter(Boolean).join(' · ')}</div>
            </button>
          ))}
          {m.externos?.map((p) => (
            <article key={p.placeId} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button style={{ all: 'unset', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }} onClick={() => { const g = yaGuardado(p); if (g) onAbrir(g.id); else onVer(aLugar(p)); }}>
                <div className="eyebrow">{yaGuardado(p) ? 'Guardado' : 'Nuevo'} · {formatoDistancia(distanciaKm(centro, p))} · toca para ver más</div>
                <div className="h2">{p.nombre}</div>
              </button>
              <div className="aviso num">{[p.calificacion != null ? `${String(p.calificacion).replace('.', ',')} ★` : '', p.resenas != null ? `${fmt.format(p.resenas)} reseñas` : '', p.categoria].filter(Boolean).join(' · ')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 6 }}>
                <a className="btn ghost" style={{ fontSize: 13, padding: 0 }} href={linkVerEnMaps(p.nombre, p, p.placeId)} target="_blank" rel="noreferrer">Ver en Maps</a>
                <a className="btn pr" style={{ fontSize: 13, padding: 0 }} href={linkComoLlegar(p.nombre, p, p.placeId)} target="_blank" rel="noreferrer">Cómo llegar</a>
                <button className="btn fui" style={{ fontSize: 13, padding: 0 }} disabled={!!yaGuardado(p)} onClick={() => guardarExterno(p)}>{yaGuardado(p) ? '✓ Guardado' : 'Guardar'}</button>
              </div>
            </article>
          ))}
        </div>
      ))}
      {cargando && <div className="aviso" aria-live="polite">Pensando…</div>}
      <div ref={fin} />

      <div className="row" style={{ background: 'var(--sf)', border: '1px solid var(--ln)', borderRadius: 29, padding: '6px 6px 6px 18px' }}>
        <label className="sr" htmlFor="preg">Pregúntale al asistente</label>
        <input id="preg" className="grow" style={{ border: 0, background: 'transparent', fontSize: 16, height: 44, outline: 'none' }} autoComplete="off" placeholder="Pregúntame algo…" value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') enviar(); }} disabled={!hayClave} />
        <button className="iconbtn" style={{ background: 'var(--ac)', color: 'var(--onac)', border: 0 }} aria-label="Enviar" onClick={enviar} disabled={!hayClave || cargando}><IcEnviar /></button>
      </div>
    </>
  );
}
