import { useMemo } from 'react';
import type { Lugar } from '../lib/modelo';
import type { Punto } from '../lib/geo';
import { esDormir, type Rubro } from '../lib/tipos';
import { IcFlecha } from '../ui/Iconos';

interface Props { lugares: Lugar[]; onElegir: (nombre: string, p: Punto | null, rubro?: Rubro | 'todo', puntos?: Punto[]) => void; }

const CODIGO: Record<string, string> = { Colombia: 'COL', México: 'MEX', Mexico: 'MEX', Guatemala: 'GTM', 'Estados Unidos': 'USA', España: 'ESP', Perú: 'PER' };

export function Paises({ lugares, onElegir }: Props) {
  const grupos = useMemo(() => {
    const m = new Map<string, Map<string, Lugar[]>>();
    lugares.forEach((l) => {
      const c = m.get(l.pais) ?? new Map<string, Lugar[]>();
      c.set(l.ciudad, [...(c.get(l.ciudad) ?? []), l]);
      m.set(l.pais, c);
    });
    return [...m.entries()].map(([pais, ciudades]) => ({
      pais,
      total: [...ciudades.values()].reduce((s, v) => s + v.length, 0),
      porIr: [...ciudades.values()].flat().filter((l) => l.estado === 'quiero').length,
      ciudades: [...ciudades.entries()].sort((a, b) => b[1].length - a[1].length),
    }));
  }, [lugares]);

  const centroDe = (ls: Lugar[]): Punto => ({ lat: ls.reduce((s, l) => s + l.lat, 0) / ls.length, lng: ls.reduce((s, l) => s + l.lng, 0) / ls.length });

  return (
    <>
      <div className="eyebrow">Mis lugares en el mundo</div>
      <h1 className="h1">¿Dónde quieres explorar<span className="dot">?</span></h1>
      <button className="btn pr" onClick={() => onElegir('Cerca de mí', null)}><IcFlecha size={15} />Cerca de mí</button>

      {grupos.map((g) => (
        <section key={g.pais} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="between">
            <div>
              <div className="eyebrow">{g.porIr} por ir · {g.total} lugares</div>
              <h2 className="h2" style={{ fontSize: 26, marginTop: 2 }}>{g.pais}</h2>
            </div>
            <span className="h2" style={{ fontSize: 34, color: 'var(--ln)' }}>{CODIGO[g.pais] ?? g.pais.slice(0, 3).toUpperCase()}</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {g.ciudades.map(([ciudad, ls]) => {
              const dormir = ls.filter((l) => esDormir(l.tipo)).length, planes = ls.filter((l) => l.tipo === 'plan').length, iglesias = ls.filter((l) => l.tipo === 'iglesia').length, comer = ls.length - dormir - planes - iglesias;
              // Se abre en "Todo" y el mapa encuadra todos los lugares de la ciudad.
              return (
                <button key={ciudad} className="chip" aria-label={`${ciudad}: ${comer} para comer, ${dormir} para dormir, ${planes} planes`} onClick={() => onElegir(ciudad, centroDe(ls), 'todo', ls)}>
                  {ciudad} <span className="num" style={{ opacity: .65, fontSize: 12 }}>{[comer ? `🍽 ${comer}` : '', dormir ? `🛏 ${dormir}` : '', planes ? `🧭 ${planes}` : '', iglesias ? `🕊 ${iglesias}` : ''].filter(Boolean).join(' · ')}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <div className="aviso">Cuando agregues lugares de otros países (México, Guatemala…) aparecerán aquí agrupados por ciudad.</div>
    </>
  );
}
