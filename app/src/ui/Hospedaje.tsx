// Piezas de la sección "Dormir": insignia de tipo, rasgos (piscina, mar, comida…) y el bloque "Lo importante" de la ficha.
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { InfoHospedaje, Lugar } from '../lib/modelo';
import { colorTipo, esDormir, nombreTipo, type Tipo } from '../lib/tipos';
import { formatoPrecio, investigarHospedaje, SERVICIOS } from '../lib/hospedaje';
import { esViejo, haceCuanto } from '../lib/fotos';
import { IconoTipo } from './IconoTipo';

const v = (c: string) => ({ '--c': c }) as CSSProperties;
const Ico = ({ d, s = 15 }: { d: ReactNode; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
export const P = {
  piscina: <path d="M2 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M2 14c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M7 12V5a2 2 0 0 1 4 0M15 12V5a2 2 0 0 1 4 0M7 8h8" />,
  mar: <><path d="M2 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0" /><circle cx="17" cy="7" r="3" /></>,
  comida: <path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10" />,
  estrella: <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />,
  servicio: <path d="M5 12l4 4L19 6" />,
};
const AGUA = 'var(--h-agua)', COMIDA = 'var(--h-comida)';

export function BadgeTipo({ tipo }: { tipo: Tipo }) {
  if (!esDormir(tipo)) return null;
  return <span className="badge-tipo" style={v(colorTipo(tipo))}><IconoTipo tipo={tipo} size={20} />{nombreTipo(tipo).toUpperCase()}</span>;
}

const textoComida = (h: InfoHospedaje) => ({ todo: 'Todo incluido', desayuno: 'Desayuno incl.', restaurante: 'Restaurante', no: '', '': '' })[h.comida];
const marCorto = (h: InfoHospedaje) => (h.marNota.match(/\d+\s?(?:min|km|m)\b/)?.[0] ? `Mar a ${h.marNota.match(/\d+\s?(?:min|km|m)\b/)![0]}` : 'Cerca al mar');

/** Chips cortos para tarjetas y lista. */
export function Rasgos({ h, max = 4 }: { h?: InfoHospedaje; max?: number }) {
  if (!h) return null;
  const r: { k: string; t: string; c: string; d: ReactNode }[] = [];
  if (h.piscina === 'si') r.push({ k: 'p', t: 'Piscina', c: AGUA, d: P.piscina });
  if (h.mar === 'si') r.push({ k: 'm', t: marCorto(h), c: AGUA, d: P.mar });
  if (textoComida(h)) r.push({ k: 'c', t: textoComida(h), c: COMIDA, d: P.comida });
  h.servicios.forEach((s) => r.push({ k: s, t: SERVICIOS[s], c: 'var(--mu)', d: P.servicio }));
  if (!r.length) return null;
  return <span className="rasgos">{r.slice(0, max).map((x) => <span key={x.k} className="rasgo" style={v(x.c)}><Ico d={x.d} />{x.t}</span>)}</span>;
}

/** Precio por noche + fecha de consulta (en rojo a los 6 meses). */
export function PrecioNoche({ h, chico = false }: { h?: InfoHospedaje; chico?: boolean }) {
  if (!h) return null;
  const viejo = esViejo(h.fecha);
  return (
    <span style={{ display: 'block' }}>
      <span className="num" style={{ fontWeight: 800, fontSize: chico ? 15 : 28, fontFamily: chico ? undefined : 'var(--display)' }}>
        {h.precio ? formatoPrecio(h.precio, h.moneda) : 'Sin precio publicado'}
      </span>
      {h.precio ? <span style={{ fontSize: 12, color: 'var(--mu)' }}> /noche</span> : null}
      <span className={viejo ? 'warn' : ''} style={{ display: 'block', fontSize: 11, color: viejo ? undefined : 'var(--mu)', fontWeight: viejo ? 700 : 400 }}>
        Consultado {haceCuanto(h.fecha)}{viejo ? ' · actualízalo' : ''}
      </span>
    </span>
  );
}

function Dato({ c, d, titulo, valor, sub }: { c: string; d: ReactNode; titulo: string; valor: string; sub: string }) {
  return (
    <div className="dato" style={v(c)}>
      <span className="ico"><Ico d={d} s={19} /></span>
      <span className="eyebrow" style={{ fontSize: 11 }}>{titulo}</span>
      <span className="h2" style={{ fontSize: 17, lineHeight: 1.1 }}>{valor}</span>
      {sub && <span style={{ fontSize: 12, color: 'var(--mu)', lineHeight: 1.35 }}>{sub}</span>}
    </div>
  );
}

const sino = (x: string, si: string) => (x === 'si' ? si : x === 'no' ? 'No' : 'Sin dato');

/** Bloque de la ficha: precio, "Lo importante", "Qué ofrece" y de dónde salen los datos. */
export function BloqueHospedaje({ l, modelo, onCambiar }: { l: Lugar; modelo: string; onCambiar: (c: Partial<Lugar>) => void }) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const h = l.hospedaje;
  async function averiguar() {
    setCargando(true); setError('');
    try {
      const { info, tipo } = await investigarHospedaje(l, modelo);
      onCambiar({ hospedaje: info, ...(tipo ? { tipo, tipoFijo: true } : {}) });
    } catch (e) { setError((e as Error).message); } finally { setCargando(false); }
  }
  const verPrecios = `https://www.google.com/travel/search?q=${encodeURIComponent(`${l.nombre} ${l.ciudad}`)}`;
  if (!h) return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="aviso">Gemini busca en internet si tiene <strong>piscina</strong>, qué tan cerca está del <strong>mar</strong>, si incluye <strong>comida o todo incluido</strong>, qué ofrece y el <strong>precio por noche</strong>. Cuesta 1 o 2 pesos de tu saldo y queda guardado con la fecha.</div>
      <button className="btn pr" disabled={cargando} onClick={averiguar}>{cargando ? 'Buscando en internet… (hasta 90 s)' : 'Averiguar lo importante'}</button>
      {error && <div className="warn" style={{ fontSize: 14 }} aria-live="polite">{error}</div>}
    </div>
  );
  const viejo = esViejo(h.fecha);
  return (
    <>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div className="eyebrow" style={{ fontSize: 11 }}>Precio por noche · aprox.</div>
          <PrecioNoche h={h} />
          {h.precioNota && <div style={{ fontSize: 12, color: 'var(--mu)' }}>{h.precioNota}</div>}
        </div>
        <a className="btn ghost" style={{ flex: 'none', height: 40, padding: '0 12px', fontSize: 13 }} href={verPrecios} target="_blank" rel="noreferrer">Ver precios</a>
      </div>
      <h3 className="h2" style={{ fontSize: 19 }}>Lo importante</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Dato c={AGUA} d={P.piscina} titulo="PISCINA" valor={sino(h.piscina, 'Sí')} sub={h.piscinaNota} />
        <Dato c={AGUA} d={P.mar} titulo="MAR" valor={h.mar === 'si' ? (h.marNota.split('·')[0].trim() || 'Cerca') : sino(h.mar, 'Sí')} sub={h.mar === 'si' ? h.marNota.split('·').slice(1).join('·').trim() : h.marNota} />
        <Dato c={COMIDA} d={P.comida} titulo="COMIDA" valor={textoComida(h) || (h.comida === 'no' ? 'No incluye' : 'Sin dato')} sub={h.comidaNota} />
        <Dato c="#E8A33A" d={P.estrella} titulo="CALIFICACIÓN" valor={l.calificacion != null ? `${String(l.calificacion).replace('.', ',')} de 5` : 'Sin dato'} sub={l.resenas != null ? `${l.resenas.toLocaleString('es-CO')} reseñas en Google` : ''} />
      </div>
      {h.servicios.length > 0 && <>
        <h3 className="h2" style={{ fontSize: 19 }}>Qué ofrece</h3>
        <span className="rasgos">{h.servicios.map((s) => <span key={s} className="rasgo">{SERVICIOS[s]}</span>)}</span>
      </>}
      {h.resumen && <div className="aviso">{h.resumen}</div>}
      <div className="card" style={{ borderStyle: 'dashed', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="aviso"><strong style={{ color: 'var(--tx)' }}>Calificación, fotos y ubicación: Google.</strong> Piscina, mar, comida y precio: Gemini los buscó en internet. Confírmalo antes de reservar.</div>
        {h.fuentes.length > 0 && <div style={{ fontSize: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>{h.fuentes.map((f) => <a key={f.url} href={f.url} target="_blank" rel="noreferrer" style={{ color: 'var(--mu)' }}>{f.titulo}</a>)}</div>}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
          <span className={viejo ? 'warn' : 'aviso'} style={{ fontSize: 13, fontWeight: viejo ? 700 : 400 }}>Consultado {haceCuanto(h.fecha)}{viejo ? '. Pudo cambiar: vuelve a consultarlo.' : ''}</span>
          <button className={viejo ? 'btn pr' : 'btn ghost'} style={{ height: 36, padding: '0 12px', fontSize: 13, flexShrink: 0 }} disabled={cargando}
            onClick={() => { if (confirm('¿Volver a buscar en internet los datos de este hospedaje?')) averiguar(); }}>{cargando ? 'Buscando…' : 'Actualizar'}</button>
        </div>
        {error && <div className="warn" style={{ fontSize: 14 }} aria-live="polite">{error}</div>}
      </div>
    </>
  );
}
