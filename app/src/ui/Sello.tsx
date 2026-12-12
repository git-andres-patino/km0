// Sellos de pasaporte variados: forma, tinta e inclinación "al azar" pero FIJOS por lugar (semilla = id).
const FORMAS = ['circulo', 'rect', 'cuadrado', 'ovalo', 'octagono', 'mancha', 'triangulo'] as const;
type Forma = (typeof FORMAS)[number];
const TINTAS = ['#C2412A', 'var(--tx)', '#3E7A66', '#5B4E9A', '#2F6F8F', '#8A5A2B'];
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

function hash(s: string): number { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function estiloSello(id: string, iglesia = false) {
  const h = hash(id);
  // Iglesia: siempre sello redondo, tinta roja y paloma en el centro.
  return { forma: (iglesia ? 'circulo' : FORMAS[h % FORMAS.length]) as Forma, tinta: iglesia ? '#C8102E' : TINTAS[(h >>> 4) % TINTAS.length], rot: ((h >>> 8) % 25) - 12 };
}

export const TAMANO: Record<Forma, [number, number]> = {
  circulo: [128, 128], rect: [170, 96], cuadrado: [116, 116], ovalo: [160, 100], octagono: [120, 120], mancha: [150, 120], triangulo: [140, 120],
};

const fs = (base: number, txt: string) => (txt.length <= 9 ? base : txt.length <= 13 ? base * 0.8 : base * 0.66);
function corto(n: string, max: number) { const t = n.split(/[|\-–•]/)[0].trim().toUpperCase(); return t.length > max ? t.slice(0, max - 1) + '…' : t; }

interface Props { id: string; nombre: string; ciudad: string; fecha?: number; iglesia?: boolean; }

export function Sello({ id, nombre, ciudad, fecha, iglesia = false }: Props) {
  const { forma, tinta: c } = estiloSello(id, iglesia);
  const [w, h] = TAMANO[forma];
  const d = fecha ? new Date(fecha) : null;
  const f1 = d ? `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}` : '';
  const f2 = d ? `${String(d.getDate()).padStart(2, '0')} · ${String(d.getMonth() + 1).padStart(2, '0')} · ${String(d.getFullYear()).slice(2)}` : '';
  const ciu = corto(ciudad || 'KM0', 16);
  const fid = 'tinta-' + id;
  const T = (x: number, y: number, size: number, txt: string, extra: Record<string, unknown> = {}) =>
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={800} fill={c} {...extra}>{txt}</text>;

  let cuerpo: React.ReactNode;
  if (iglesia) {
    cuerpo = <>
      <circle cx="64" cy="64" r="58" fill="none" stroke={c} strokeWidth="4" /><circle cx="64" cy="64" r="47" fill="none" stroke={c} strokeWidth="1.2" strokeDasharray="3 3" />
      <path id={'arc' + id} d="M 22 64 A 42 42 0 0 1 106 64" fill="none" />
      <path id={'arcb' + id} d="M 18 64 A 46 46 0 0 0 110 64" fill="none" />
      <text fontSize="8.5" fontWeight="800" letterSpacing="1.4" fill={c}><textPath href={'#arc' + id} startOffset="50%" textAnchor="middle">IGLESIA UNIVERSAL</textPath></text>
      <text fontSize="7" fontWeight="800" letterSpacing="1.2" fill={c}><textPath href={'#arcb' + id} startOffset="50%" textAnchor="middle">DEL REINO DE DIOS</textPath></text>
      {/* paloma */}
      <g transform="translate(44 34) scale(1.5)" fill={c}>
        <path d="M2 12.5c3.4-.4 6 .3 7.9 2c.6-4 3.3-7 8.1-8.1c-1.4 1.7-2 3.5-2 5.5c2.1 0 4.2.6 5.8 2c-3.2.9-6 2.6-8.7 2.8c-1.6 1.9-4.1 3.2-7.4 3.4c1.2-1.2 1.8-2.5 1.9-3.8c-1.8-.4-3.3-1.7-5.6-3.8z" />
        <path d="M17.2 7.2c-.8-1.9-.6-3.9.9-5.7c.5 1.8 1.6 3.1 3.1 4" opacity=".7" />
      </g>
      {T(64, 82, fs(10, corto(ciudad || 'KM0', 16)), corto(ciudad || 'KM0', 16), { letterSpacing: 1 })}{T(64, 92, 7.5, f1, { fontWeight: 700, letterSpacing: 1 })}
    </>;
  } else switch (forma) {
    case 'circulo':
      cuerpo = <>
        <circle cx="64" cy="64" r="58" fill="none" stroke={c} strokeWidth="4" /><circle cx="64" cy="64" r="44" fill="none" stroke={c} strokeWidth="1.5" />
        <path id={'arc' + id} d="M 14 64 A 50 50 0 0 1 114 64" fill="none" />
        <text fontSize="10" fontWeight="800" letterSpacing="2" fill={c}><textPath href={'#arc' + id} startOffset="50%" textAnchor="middle">{ciu} · COL</textPath></text>
        {T(64, 68, fs(14, corto(nombre, 16)), corto(nombre, 16))}{T(64, 86, 9, f1, { fontWeight: 700, letterSpacing: 1 })}
      </>; break;
    case 'rect':
      cuerpo = <>
        <rect x="3" y="3" width="164" height="90" rx="4" fill="none" stroke={c} strokeWidth="4" /><rect x="11" y="11" width="148" height="74" fill="none" stroke={c} strokeWidth="1.2" />
        {T(85, 32, 10, 'ENTRADA · ADMITIDO', { letterSpacing: 2 })}{T(85, 56, fs(16, corto(nombre, 16)), corto(nombre, 16))}{T(85, 75, 9, `${ciu} · ${f2}`, { fontWeight: 700, letterSpacing: 1.2 })}
      </>; break;
    case 'cuadrado':
      cuerpo = <>
        <rect x="4" y="4" width="108" height="108" rx="18" fill="none" stroke={c} strokeWidth="3" strokeDasharray="7 4" />
        {T(58, 40, 10, ciu, { letterSpacing: 2 })}{T(58, 64, fs(14, corto(nombre, 16)), corto(nombre, 16))}<path d="M24 74h68" stroke={c} strokeWidth="1.2" />{T(58, 90, 9, f2, { fontWeight: 700 })}
      </>; break;
    case 'ovalo':
      cuerpo = <>
        <ellipse cx="80" cy="50" rx="76" ry="46" fill="none" stroke={c} strokeWidth="3.5" /><ellipse cx="80" cy="50" rx="64" ry="35" fill="none" stroke={c} strokeWidth="1.2" strokeDasharray="2 3" />
        {T(80, 38, 10, ciu, { letterSpacing: 2 })}{T(80, 58, fs(14, corto(nombre, 16)), corto(nombre, 16))}{T(80, 73, 9, f2, { fontWeight: 700 })}
      </>; break;
    case 'octagono':
      cuerpo = <>
        <polygon points="36,4 84,4 116,36 116,84 84,116 36,116 4,84 4,36" fill="none" stroke={c} strokeWidth="3.5" /><polygon points="40,14 80,14 106,40 106,80 80,106 40,106 14,80 14,40" fill="none" stroke={c} strokeWidth="1" />
        {T(60, 48, 10, ciu, { letterSpacing: 2 })}{T(60, 68, fs(13, corto(nombre, 16)), corto(nombre, 16))}{T(60, 84, 9, f1, { fontWeight: 700 })}
      </>; break;
    case 'mancha':
      cuerpo = <>
        <path d="M20 60 C 10 25, 55 5, 80 18 C 110 2, 148 30, 138 60 C 150 92, 112 118, 80 106 C 48 120, 12 100, 20 60 Z" fill={c} opacity=".16" />
        <circle cx="138" cy="24" r="5" fill={c} opacity=".16" /><circle cx="12" cy="96" r="3.5" fill={c} opacity=".16" />
        {T(78, 52, 10, ciu, { letterSpacing: 2, opacity: .85 })}{T(78, 72, fs(15, corto(nombre, 16)), corto(nombre, 16), { opacity: .85 })}{T(78, 88, 9, f2, { fontWeight: 700, opacity: .85 })}
      </>; break;
    default:
      cuerpo = <>
        <polygon points="70,4 136,116 4,116" fill="none" stroke={c} strokeWidth="3.5" strokeLinejoin="round" /><polygon points="70,22 120,108 20,108" fill="none" stroke={c} strokeWidth="1" />
        {T(70, 74, 9, ciu, { letterSpacing: 1.5 })}{T(70, 92, fs(12, corto(nombre, 16)), corto(nombre, 16))}{T(70, 104, 8, f2, { fontWeight: 700 })}
      </>;
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Sello de ${nombre}`} style={{ fontFamily: 'var(--font)', overflow: 'visible' }}>
      <defs><filter id={fid} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={hash(id) % 97} result="r" /><feDisplacementMap in="SourceGraphic" in2="r" scale="1.6" /></filter></defs>
      <g filter={`url(#${fid})`}>{cuerpo}</g>
    </svg>
  );
}
