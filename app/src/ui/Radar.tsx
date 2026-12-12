import type { Lugar } from '../lib/modelo';
import { distanciaKm, rumbo, type Punto } from '../lib/geo';

// Escala logarítmica: así caben a la vez lo que está a 300 m y lo que está a 25 km.
const ANILLOS = [1, 5, 25]; // km
const MAX = 25;
const radio = (km: number) => Math.log10(1 + Math.min(km, MAX)) / Math.log10(1 + MAX); // 0..1

interface Props { lugares: Lugar[]; centro: Punto; seleccionado?: string; onElegir: (id: string) => void; }

export function Radar({ lugares, centro, seleccionado, onElegir }: Props) {
  const puntos = lugares
    .map((l) => ({ l, d: distanciaKm(centro, l), b: rumbo(centro, l) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 60);

  return (
    <div className="radar" role="group" aria-label="Radar de tus lugares">
      {ANILLOS.map((km) => (
        <div key={km} className="ring" style={{ width: `${radio(km) * 88}%`, height: `${radio(km) * 88}%` }} />
      ))}
      {ANILLOS.map((km) => (
        <span key={'l' + km} className="lbl" style={{ left: `${50 + radio(km) * 44 * 0.707}%`, top: `${50 + radio(km) * 44 * 0.707}%` }}>{km}&nbsp;km</span>
      ))}
      <span className="n">N</span>
      <span className="me" aria-hidden="true" />
      {puntos.map(({ l, d, b }) => {
        const r = radio(d) * 44; // % del ancho
        const x = 50 + r * Math.sin((b * Math.PI) / 180);
        const y = 50 - r * Math.cos((b * Math.PI) / 180);
        return (
          <button
            key={l.id}
            className={`pt ${l.estado} ${seleccionado === l.id ? 'sel' : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-label={`${l.nombre}, ${l.estado === 'fui' ? 'ya fuiste' : 'quiero ir'}`}
            onClick={() => onElegir(l.id)}
          />
        );
      })}
      <div className="leg" aria-hidden="true">
        <span><i className="sw" style={{ background: 'var(--ac)' }} />Quiero ir</span>
        <span><i className="sw" style={{ background: 'var(--yf)' }} />Ya fui</span>
      </div>
    </div>
  );
}
