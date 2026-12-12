import { useEffect, useState } from 'react';
import { cargarFotos, esViejo, fotosEnCache, haceCuanto, leerMenu, menuEnCache, resolverPlaceId, type Fotos, type Menu } from '../lib/fotos';
import { formatoPrecio } from '../lib/hospedaje';
import { OCASIONES, type FiltroCalidad, type Lugar } from '../lib/modelo';
import { distanciaKm, formatoDistancia, linkComoLlegar, linkVerEnMaps, type Punto } from '../lib/geo';
import { IcCheck, IcFlecha } from './Iconos';
import { IconoTipo } from './IconoTipo';
import { BadgeTipo, BloqueHospedaje, PrecioNoche, Rasgos } from './Hospedaje';
import { Opiniones } from './Opiniones';
import { colorTipo, esDormir } from '../lib/tipos';
import type { CSSProperties } from 'react';
const anillo = (l: Lugar) => ({ '--anillo': colorTipo(l.tipo) }) as CSSProperties;

const fmt = new Intl.NumberFormat('es-CO');
export const estrellas = (l: Lugar) => (l.calificacion != null ? `${String(l.calificacion).replace('.', ',')} ★` : 'Sin calificación');
export const resenas = (l: Lugar) => (l.resenas != null ? `${fmt.format(l.resenas)} reseñas` : '');

export function Etiqueta({ l }: { l: Lugar }) {
  if (l.cerrado) return <span className="tag cerrado">{l.cerrado === 'permanente' ? 'Cerrado' : 'Cerrado temp.'}</span>;
  if (l.estado === 'fui') return <span className="tag fui">Ya fui</span>;
  return l.estado === 'quiero' ? <span className="tag quiero">Quiero ir</span> : null;
}

export function FilaLugar({ l, centro, onAbrir }: { l: Lugar; centro: Punto; onAbrir: (id: string) => void }) {
  if (esDormir(l.tipo)) return (
    <button className="item casa" style={{ ...anillo(l), alignItems: 'flex-start' }} onClick={() => onAbrir(l.id)}>
      <span style={{ width: 44, height: 44, flex: 'none', borderRadius: 12, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconoTipo tipo={l.tipo} size={32} /></span>
      <span className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
        <span className="between"><BadgeTipo tipo={l.tipo} /><span className="m num">{l.calificacion != null ? `${String(l.calificacion).replace('.', ',')} ★` : ''}</span></span>
        <span className="t ellipsis" style={{ display: 'block' }}>{l.nombre}</span>
        <span className="m num ellipsis" style={{ display: 'block' }}>{[l.ciudad, formatoDistancia(distanciaKm(centro, l)), l.resenas != null ? `${fmt.format(l.resenas)} reseñas` : ''].filter(Boolean).join(' · ')}</span>
        <Rasgos h={l.hospedaje} max={3} />
        {l.hospedaje ? <PrecioNoche h={l.hospedaje} chico /> : <span className="m">Abre la ficha para averiguar piscina, mar y precio</span>}
      </span>
    </button>
  );
  return (
    <button className="item" onClick={() => onAbrir(l.id)}>
      <span style={{ width: 44, height: 44, flex: 'none', borderRadius: 14, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconoTipo tipo={l.tipo} size={32} /></span>
      <span className="grow">
        <span className="t ellipsis" style={{ display: 'block' }}>{l.nombre}</span>
        <span className="m num ellipsis" style={{ display: 'block' }}>
          {[l.categoria || l.ciudad, l.calificacion != null ? `${String(l.calificacion).replace('.', ',')} ★` : '', l.resenas != null ? fmt.format(l.resenas) : '', formatoDistancia(distanciaKm(centro, l))].filter(Boolean).join(' · ')}
        </span>
      </span>
      <Etiqueta l={l} />
    </button>
  );
}

export function TarjetaCercano({ l, centro, titulo, onAbrir, onEstado }: { l: Lugar; centro: Punto; titulo: string; onAbrir: () => void; onEstado: () => void }) {
  return (
    <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div className="between eyebrow"><span>{titulo} · {formatoDistancia(distanciaKm(centro, l))}</span>{l.cerrado ? <span className="warn">Cerrado</span> : null}</div>
      <button onClick={onAbrir} style={{ all: 'unset', cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ width: 52, height: 52, flex: 'none', borderRadius: 16, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconoTipo tipo={l.tipo} size={40} /></span>
        <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {esDormir(l.tipo) && <BadgeTipo tipo={l.tipo} />}
        <h2 className="h2 ellipsis" style={{ fontSize: 22 }}>{l.nombre}</h2>
        <div className="sub num ellipsis" style={{ marginTop: 2, fontSize: 13 }}>{[estrellas(l), resenas(l), esDormir(l.tipo) && l.hospedaje?.precio ? `${formatoPrecio(l.hospedaje.precio, l.hospedaje.moneda)}/noche` : l.categoria].filter(Boolean).join(' · ')}</div>
        {esDormir(l.tipo) && <Rasgos h={l.hospedaje} max={3} />}
        </span>
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 10, marginTop: 8 }}>
        <a className="btn pr" href={linkComoLlegar(l.nombre, l, l.placeId)} target="_blank" rel="noreferrer"><IcFlecha size={15} />Cómo llegar</a>
        <button className={`btn ${l.estado === 'fui' ? 'fui' : l.estado === 'quiero' ? 'quiero' : 'ghost'}`} aria-pressed={l.estado !== 'guardado'} onClick={onEstado}>{l.estado === 'fui' ? '✓ Ya fui' : l.estado === 'quiero' ? '✓ Quiero ir' : 'Quiero ir'}</button>
      </div>
    </article>
  );
}

interface DetalleProps {
  l: Lugar; centro: Punto; filtro: FiltroCalidad; modelo: string;
  onCerrar: () => void; onCambiar: (c: Partial<Lugar>) => void; onBorrar: () => void;
  /** Vista previa de un lugar que todavía NO está en tus listas (p. ej. encontrado por el asistente). */
  previa?: boolean; onGuardar?: () => void;
}
/** Línea "Consultado hace X"; en rojo si pasaron más de 6 meses, con botón para volver a consultar. */
function Vigencia({ que, fecha, cargando, onReleer }: { que: string; fecha?: number; cargando: boolean; onReleer: () => void }) {
  const viejo = esViejo(fecha);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
      <span className={viejo ? 'warn' : 'aviso'} style={{ fontSize: 13, fontWeight: viejo ? 700 : 400 }}>
        {que} {haceCuanto(fecha)}{viejo ? '. Pudo haber cambiado: vuelve a consultarlo.' : ''}
      </span>
      <button className={viejo ? 'btn pr' : 'btn ghost'} style={{ height: 36, padding: '0 12px', fontSize: 13, flexShrink: 0 }} disabled={cargando} onClick={onReleer}>Volver a leer</button>
    </div>
  );
}

function FotosYMenu({ l, modelo, pestana, onCambiar }: { l: Lugar; modelo: string; pestana: 'fotos' | 'menu'; onCambiar: (c: Partial<Lugar>) => void }) {
  const [fotosC, setFotosC] = useState<Fotos | null>(() => fotosEnCache(l.id));
  const [menu, setMenu] = useState<Menu | null>(() => menuEnCache(l.id));
  const [cargando, setCargando] = useState('');
  const [error, setError] = useState('');
  const fotos = fotosC?.urls ?? null;
  async function traerFotos(forzar = false): Promise<string[] | null> {
    setError(''); setCargando('Buscando fotos en Google…');
    try {
      const pid = await resolverPlaceId(l); if (!l.placeId) onCambiar({ placeId: pid });
      const f = await cargarFotos(l.id, pid, forzar); setFotosC(f); return f.urls;
    } catch (e) { setError((e as Error).message); return null; } finally { setCargando(''); }
  }
  async function traerMenu(forzar = false) {
    // Al volver a leer se piden fotos nuevas: los clientes suben otras con el tiempo.
    const f = forzar ? await traerFotos(true) : (fotos ?? await traerFotos()); if (!f?.length) return;
    setError(''); setCargando('Gemini está leyendo las fotos…');
    try { setMenu(await leerMenu(l.id, modelo, f, forzar, setCargando)); } catch (e) { setError((e as Error).message); } finally { setCargando(''); }
  }
  const releerMenu = () => { if (confirm('Esto vuelve a pedir las fotos a Google y a usar Gemini. ¿Volver a leer el menú?')) traerMenu(true); };
  const releerFotos = () => { if (confirm('Esto vuelve a pedir las fotos a Google (usa tu cupo diario). ¿Seguir?')) traerFotos(true); };
  if (pestana === 'fotos') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {fotos?.length ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {fotos.map((u, i) => <img key={u} src={u} alt={`Foto ${i + 1} de ${l.nombre}`} loading="lazy" width={240} height={180} style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 14, background: 'var(--ln)' }} />)}
          </div>
          <Vigencia que="Fotos traídas" fecha={fotosC?.fecha} cargando={!!cargando} onReleer={releerFotos} />
        </>
      ) : fotos ? <div className="card aviso">Google no tiene fotos de este lugar.</div> : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="aviso">Las fotos vienen de Google (hasta 4). Se descargan una sola vez y quedan guardadas.</div>
          <button className="btn pr" onClick={() => traerFotos()} disabled={!!cargando}>Ver fotos</button>
        </div>
      )}
      {cargando && <div className="aviso" aria-live="polite">{cargando}</div>}
      {error && <div className="warn" style={{ fontSize: 14 }} aria-live="polite">{error}</div>}
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {menu ? (
        <>
          <Vigencia que="Menú consultado" fecha={menu.fecha} cargando={!!cargando} onReleer={releerMenu} />
          {menu.hayMenu ? (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="aviso"><strong style={{ color: 'var(--tx)' }}>Menú leído de {menu.fotos.length || 'las'} foto{menu.fotos.length === 1 ? '' : 's'} de clientes</strong> por Gemini. Los precios pueden haber cambiado.</div>
              {menu.secciones.map((sec, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="h2" style={{ fontSize: 17 }}>{sec.nombre || 'Platos'}</div>
                  {sec.platos.map((p, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 14 }}>
                      <span style={{ fontWeight: 600 }}>{p.nombre}</span><span style={{ flex: 1, borderBottom: '1px dotted var(--ln)' }} /><span className="num" style={{ fontWeight: 700 }}>{p.precio || '—'}</span>
                    </div>
                  ))}
                </div>
              ))}
              {fotos && menu.fotos.length > 0 && <div style={{ display: 'flex', gap: 8 }}>{menu.fotos.filter((n) => fotos[n]).map((n) => <a key={n} href={fotos[n]} target="_blank" rel="noreferrer"><img src={fotos[n]} alt={`Foto del menú ${n + 1}`} width={64} height={84} style={{ objectFit: 'cover', borderRadius: 10 }} /></a>)}</div>}
            </div>
          ) : <div className="card aviso">En las fotos de Google no aparece el menú de este lugar.{menu.nota ? ` ${menu.nota}` : ''}</div>}
        </>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="aviso">Gemini revisa las fotos que subieron los clientes y, si alguna muestra la carta, la transcribe con platos y precios. Queda guardado con la fecha: no se vuelve a pagar.</div>
          <button className="btn pr" onClick={() => traerMenu()} disabled={!!cargando}>Leer el menú</button>
        </div>
      )}
      {cargando && <div className="aviso" aria-live="polite">{cargando}</div>}
      {error && <div className="warn" style={{ fontSize: 14 }} aria-live="polite">{error}</div>}
    </div>
  );
}

export function DetalleLugar({ l, centro, filtro, modelo, onCerrar, onCambiar, onBorrar, previa = false, onGuardar }: DetalleProps) {
  const [pestana, setPestana] = useState<'info' | 'fotos' | 'menu'>('info');
  const dormir = esDormir(l.tipo);
  const pestanas = dormir ? (['info', 'fotos'] as const) : (['info', 'fotos', 'menu'] as const);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onCerrar]);
  return (
    <div className="backdrop" onClick={onCerrar}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={l.nombre} onClick={(e) => e.stopPropagation()}>
        <span className="grip" aria-hidden="true" />
        {previa && (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between', borderStyle: 'dashed' }}>
            <span className="aviso" style={{ fontSize: 13 }}>Vista previa: <strong style={{ color: 'var(--tx)' }}>no está en tus listas</strong>. Nada se guarda si no lo pides.</span>
            <button className="btn pr" style={{ flex: 'none', height: 38, padding: '0 14px', fontSize: 13 }} onClick={onGuardar}>Guardar</button>
          </div>
        )}
        <div className="between">
          <span className="eyebrow">{[l.ciudad, l.pais].filter(Boolean).join(' · ')}</span>
          <Etiqueta l={l} />
        </div>
        <div className="row" style={{ alignItems: 'center', gap: 12 }}>
          <span style={{ width: 56, height: 56, flex: 'none', borderRadius: dormir ? 17 : 28, background: 'var(--mark)', border: `3px solid ${dormir ? colorTipo(l.tipo) : l.estado === 'fui' ? 'var(--yf)' : l.estado === 'quiero' ? 'var(--ac)' : 'var(--mu)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconoTipo tipo={l.tipo} size={40} /></span>
          <div style={{ minWidth: 0 }}>
            {dormir && <BadgeTipo tipo={l.tipo} />}
            <h2 className="h1" style={{ fontSize: 28 }}>{l.nombre}</h2>
            <div className="sub num" style={{ marginTop: 2 }}>{[l.categoria, formatoDistancia(distanciaKm(centro, l))].filter(Boolean).join(' · ')}</div>
          </div>
        </div>
        <div className="seg" style={{ gridTemplateColumns: `repeat(${pestanas.length}, 1fr)` }} role="tablist" aria-label="Secciones">
          {pestanas.map((p) => <button key={p} role="tab" aria-selected={pestana === p} aria-pressed={pestana === p} onClick={() => setPestana(p)}>{p === 'info' ? 'Info' : p === 'fotos' ? 'Fotos' : 'Menú'}</button>)}
        </div>
        {pestana !== 'info' ? <FotosYMenu l={l} modelo={modelo} pestana={pestana} onCambiar={onCambiar} /> : <>
        {dormir && <BloqueHospedaje l={l} modelo={modelo} onCambiar={onCambiar} />}

        <Opiniones l={l} modelo={modelo} filtro={filtro} onCambiar={onCambiar} />
        {l.direccion && <div className="aviso">{l.direccion}</div>}
        {l.nota && <div className="card" style={{ padding: 14 }}><span className="eyebrow">Tu nota</span><div style={{ marginTop: 4 }}>{l.nota}</div></div>}

        <div className="chips" role="group" aria-label="Ocasión" style={{ margin: 0, padding: 0, flexWrap: 'wrap' }}>
          {OCASIONES.map((o) => {
            const on = !!l.ocasiones?.includes(o.id);
            return <button key={o.id} className="chip" aria-pressed={on} onClick={() => onCambiar({ ocasiones: on ? (l.ocasiones ?? []).filter((x) => x !== o.id) : [...(l.ocasiones ?? []), o.id] })}>{o.nombre}</button>;
          })}
        </div>
        <div className="seg" role="group" aria-label="Estado">
          <button aria-pressed={l.estado === 'quiero'} onClick={() => onCambiar(l.estado === 'quiero' ? { estado: 'guardado' } : { estado: 'quiero', visitado: undefined })}>Quiero ir</button>
          <button aria-pressed={l.estado === 'fui'} onClick={() => onCambiar(l.estado === 'fui' ? { estado: 'guardado', visitado: undefined } : { estado: 'fui', visitado: l.visitado ?? Date.now() })}><span className="row" style={{ justifyContent: 'center', gap: 6 }}><IcCheck />Ya fui</span></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <a className="btn ghost" href={linkVerEnMaps(l.nombre, l, l.placeId)} target="_blank" rel="noreferrer">Ver en Maps</a>
          <a className="btn pr" href={linkComoLlegar(l.nombre, l, l.placeId)} target="_blank" rel="noreferrer"><IcFlecha size={15} />Cómo llegar</a>
        </div>
        <div className="field">
          <label htmlFor="nota">Tu nota</label>
          <textarea id="nota" className="input" defaultValue={l.nota} placeholder="Qué pedir, con quién ir…" onBlur={(e) => onCambiar({ nota: e.target.value })} />
        </div>
        {!previa && <div className="aviso">Listas: {l.listas.join(', ') || '—'}</div>}
        {!previa && <button className="btn ghost" onClick={() => { if (confirm(`¿Quitar "${l.nombre}" de km0?`)) onBorrar(); }}>Quitar de mis lugares</button>}
        </>}
      </div>
    </div>
  );
}
