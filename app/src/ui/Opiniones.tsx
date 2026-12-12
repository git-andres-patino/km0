// Ficha: calificación de Google (uno por uno) + "Qué dice la gente".
import { useState } from 'react';
import type { FiltroCalidad, Lugar } from '../lib/modelo';
import { pasaFiltro } from '../lib/modelo';
import { traerOpiniones } from '../lib/opiniones';
import { esViejo, haceCuanto } from '../lib/fotos';

const fmt = new Intl.NumberFormat('es-CO');

export function Opiniones({ l, modelo, filtro, onCambiar }: { l: Lugar; modelo: string; filtro: FiltroCalidad; onCambiar: (c: Partial<Lugar>) => void }) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const op = l.opinion;
  const pasa = pasaFiltro(l, filtro);
  async function traer() {
    setCargando(true); setError('');
    try { onCambiar(await traerOpiniones(l, modelo)); } catch (e) { setError((e as Error).message); } finally { setCargando(false); }
  }
  const viejo = op ? esViejo(op.fecha) : false;
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="card" style={{ padding: 14 }}><div className="h2 num" style={{ fontSize: 24 }}>{l.calificacion != null ? String(l.calificacion).replace('.', ',') : '—'} <span className="dot">★</span></div><div className="aviso">Calificación · mín. {String(filtro.minEstrellas).replace('.', ',')}</div></div>
        <div className="card" style={{ padding: 14 }}><div className="h2 num" style={{ fontSize: 24 }}>{l.resenas != null ? fmt.format(l.resenas) : '—'}</div><div className="aviso">Reseñas · mín. {filtro.minResenas}</div></div>
      </div>
      {pasa != null && <div className={pasa ? 'ok' : 'warn'} style={{ fontWeight: 700, fontSize: 14 }}>{pasa ? '✓ Pasa tu filtro' : 'No pasa tu filtro'}</div>}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="between"><h3 className="h2" style={{ fontSize: 19 }}>Qué dice la gente</h3>{op && <span className={viejo ? 'warn' : 'aviso'} style={{ fontSize: 12, fontWeight: viejo ? 700 : 400 }}>{haceCuanto(op.fecha)}</span>}</div>
        {op ? <>
          <div style={{ fontSize: 15, lineHeight: 1.45 }}>{op.resumen}</div>
          {op.buenos.length > 0 && <div className="rasgos">{op.buenos.map((b) => <span key={b} className="rasgo" style={{ ['--c' as string]: 'var(--yt)' }}>👍 {b}</span>)}</div>}
          {op.malos.length > 0 && <div className="rasgos">{op.malos.map((m) => <span key={m} className="rasgo" style={{ ['--c' as string]: 'var(--qt)' }}>👎 {m}</span>)}</div>}
          <div className="aviso" style={{ fontSize: 12 }}>
            {op.n ? `Basado en ${op.n} reseñas recientes de Google${op.fuente === 'google' ? ' y su resumen' : ', resumidas por Gemini'}.` : 'Sin reseñas escritas en Google.'}
            {viejo ? ' Tiene más de 6 meses: actualízalo.' : ''}
          </div>
          <button className={viejo ? 'btn pr' : 'btn ghost'} disabled={cargando} onClick={traer}>{cargando ? 'Actualizando…' : 'Actualizar calificación y opiniones'}</button>
        </> : <>
          <div className="aviso">Trae de Google la calificación, cuántas reseñas tiene y un resumen claro de lo bueno y lo malo que dice la gente. Google: gratis (cupo del mes) · Gemini: ~1 peso.</div>
          <button className="btn pr" disabled={cargando} onClick={traer}>{cargando ? 'Buscando en Google…' : l.calificacion == null ? 'Ver calificación y qué dice la gente' : 'Ver qué dice la gente'}</button>
        </>}
        {error && <div className="warn" style={{ fontSize: 14 }} aria-live="polite">{error}</div>}
      </div>
    </>
  );
}
