import { useMemo, useState } from 'react';
import type { Lugar } from '../lib/modelo';
import { Sello, estiloSello, TAMANO } from '../ui/Sello';


export function Pasaporte({ lugares, onAbrir }: { lugares: Lugar[]; onAbrir: (id: string) => void }) {
  const paises = useMemo(() => [...new Set(lugares.map((l) => l.pais))].sort(), [lugares]);
  const [pais, setPais] = useState(paises[0] ?? 'Colombia');
  const delPais = lugares.filter((l) => l.pais === pais);
  const sellos = delPais.filter((l) => l.estado === 'fui').sort((a, b) => (b.visitado ?? 0) - (a.visitado ?? 0));
  const totalSellos = lugares.filter((l) => l.estado === 'fui').length;
  const listas = useMemo(() => {
    const m = new Map<string, { total: number; fui: number }>();
    delPais.forEach((l) => l.listas.forEach((n) => {
      const v = m.get(n) ?? { total: 0, fui: 0 }; v.total++; if (l.estado === 'fui') v.fui++; m.set(n, v);
    }));
    return [...m.entries()];
  }, [delPais]);

  return (
    <>
      <div>
        <div className="eyebrow">Pasaporte de sabores</div>
        <h1 className="h1" style={{ fontSize: 40, marginTop: 6 }}>{totalSellos} {totalSellos === 1 ? 'sello' : 'sellos'}<br />y contando<span className="dot">.</span></h1>
      </div>

      <div className="chips" role="group" aria-label="País">
        {paises.map((p) => (
          <button key={p} className="chip" aria-pressed={p === pais} onClick={() => setPais(p)}>
            {p} <span className="num" style={{ opacity: .7 }}>{lugares.filter((l) => l.pais === p && l.estado === 'fui').length}</span>
          </button>
        ))}
      </div>

      {sellos.length === 0 ? (
        <div className="card aviso">Aún no tienes sellos en {pais}. Abre un lugar y márcalo como <strong>Ya fui</strong> para ganar el primero.</div>
      ) : (
        <div className="pagina" style={{ height: Math.ceil(sellos.length / 2) * 138 + 46 }}>
          {sellos.map((l, i) => {
            const { rot, forma } = estiloSello(l.id, l.tipo === 'iglesia');
            const [w] = TAMANO[forma];
            const j = (estiloSello(l.id + 'x').rot + 12) / 24; // 0..1, fijo por lugar
            const izq = i % 2 === 0;
            return (
              <button key={l.id} className="sello" onClick={() => onAbrir(l.id)}
                style={{ top: Math.floor(i / 2) * 138 + 10 + j * 14, left: izq ? `calc(${4 + j * 4}% )` : `calc(96% - ${w}px - ${j * 4}%)`, transform: `rotate(${rot}deg)` }}>
                <Sello id={l.id} nombre={l.nombre} ciudad={l.ciudad} fecha={l.visitado} iglesia={l.tipo === 'iglesia'} />
              </button>
            );
          })}
          <span style={{ position: 'absolute', left: 12, bottom: 10, fontSize: 10, letterSpacing: 3, color: 'var(--mu)', opacity: .6, fontWeight: 700 }}>KM0 · {pais.toUpperCase()}</span>
        </div>
      )}

      <h2 className="h2" style={{ marginTop: 6 }}>Progreso por lista</h2>
      <div className="list">
        {listas.map(([n, v]) => (
          <div key={n} className="item" style={{ display: 'block' }}>
            <div className="between num"><span className="t">{n}</span><span className="t">{v.fui} / {v.total}</span></div>
            <div className="bar"><span style={{ width: `${v.total ? Math.max(2, (v.fui / v.total) * 100) : 0}%` }} /></div>
          </div>
        ))}
      </div>

      <div className="card aviso">
        <strong style={{ color: 'var(--tx)' }}>Próximamente · sellos de pueblo.</strong> Toma una foto de la iglesia al llegar a un pueblo y la app lo verifica con tu ubicación.
      </div>
    </>
  );
}
