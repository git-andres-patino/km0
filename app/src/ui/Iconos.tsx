// Íconos de trazo, sin dependencias
type P = { size?: number };
const base = (size = 18) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true });

export const IcFlecha = ({ size }: P) => <svg {...base(size)} fill="currentColor" stroke="none"><path d="M3 11l18-8-8 18-2-8-8-2z" /></svg>;
export const IcAbajo = ({ size = 12 }: P) => <svg {...base(size)} strokeWidth={2.4}><path d="M6 9l6 6 6-6" /></svg>;
export const IcAjustes = ({ size }: P) => <svg {...base(size)}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>;
export const IcMas = ({ size = 22 }: P) => <svg {...base(size)} strokeWidth={2.8}><path d="M12 5v14M5 12h14" /></svg>;
export const IcCerrar = ({ size = 16 }: P) => <svg {...base(size)} strokeWidth={2.4}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const IcAtras = ({ size = 16 }: P) => <svg {...base(size)} strokeWidth={2.4}><path d="M15 6l-6 6 6 6" /></svg>;
export const IcMic = ({ size = 22 }: P) => <svg {...base(size)}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>;
export const IcFoto = ({ size = 22 }: P) => <svg {...base(size)}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></svg>;
export const IcVideo = ({ size = 22 }: P) => <svg {...base(size)}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></svg>;
export const IcLink = ({ size = 20 }: P) => <svg {...base(size)}><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" /></svg>;
export const IcEnviar = ({ size = 16 }: P) => <svg {...base(size)} strokeWidth={2.6}><path d="M12 19V5M6 11l6-6 6 6" /></svg>;
export const IcCheck = ({ size = 14 }: P) => <svg {...base(size)} strokeWidth={3}><path d="M5 12l5 5 9-10" /></svg>;

/** Logo km0 · Pin cero */
export const LogoKm0 = ({ size = 28 }: P) => (
  <span style={{ display: 'inline-flex', alignItems: 'flex-end', fontFamily: 'var(--display)', fontWeight: 800, fontSize: size, letterSpacing: -1, lineHeight: 1 }}>
    km
    <svg width={size * 0.62} height={size * 0.9} viewBox="0 0 28 40" aria-hidden="true" style={{ marginLeft: 2, marginBottom: -size * 0.08 }}>
      <path fillRule="evenodd" d="M14 1a13 13 0 0 1 13 13c0 11-13 25-13 25S1 25 1 14A13 13 0 0 1 14 1zM14 7a5 6.5 0 1 0 .01 0z" fill="var(--ac)" />
    </svg>
    <span className="sr">km0</span>
  </span>
);
