// Íconos animados por tipo de lugar. Colores vía CSS (var(--ico-*)) para claro/oscuro.
// Las animaciones (.humo, .llama, .rebota, .gota, .burbuja, .ventana, .hoja, .estrella, .ola) están en index.css y respetan "reducir movimiento".
import type { Tipo } from '../lib/tipos';

const I = 'var(--ico-i)', A = 'var(--ac)', S = 'var(--yf)', M = 'var(--mu)', BG = 'var(--ico-bg)', QT = 'var(--qt)', QB = 'var(--qb)';
const llamas = (y: number) => [13, 19.5, 26].map((x, n) =>
  `<path class="llama l${n + 1}" d="M${x} ${y}c-3.4-2.6-.4-6.6 2-9.5c1.4 3.2 4.4 4.6 2 9.5z" fill="${A}"/>`).join('');

const SVG: Record<Tipo, string> = {
  cafe: [16, 20.5, 25].map((x, n) => `<path class="humo h${n + 1}" d="M${x - 1} 15c-2-2 2-3 0-6" stroke="${A}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')
    + `<path d="M11 18h16v6a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z" fill="${I}"/><path d="M27 20h1.5a3 3 0 0 1 0 6H27" stroke="${I}" stroke-width="2.2" fill="none"/><path d="M9 33.5h22" stroke="${I}" stroke-width="2.2" stroke-linecap="round"/>`,
  pescado: `<path d="M7 20c4-6 15-6 19 0c-4 6-15 6-19 0z" fill="${I}"/><path d="M25.5 20l6-5v10z" fill="${I}"/><circle cx="11.5" cy="19" r="1.3" fill="${BG}"/>`
    + `<path d="M15 17.5c1 1.5 1 3.5 0 5M18.5 17c1 2 1 4 0 6" stroke="${BG}" stroke-width="1" fill="none"/><path d="M7 27.5h26M7 30.5h26" stroke="${M}" stroke-width="1.6" stroke-linecap="round"/>` + llamas(38),
  carne: `<path d="M9 18c2-6 17-7 21-1c3 5-3 9-10 9c-6 0-12-3-11-8z" fill="${QT}"/><path d="M12.5 17.5c3-2.5 11-3 15-.5" stroke="${QB}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M15 14.5l-2.5 8M20 13.8l-2.5 9M25 14.5l-2.5 8" stroke="${I}" stroke-width="1.5" stroke-linecap="round" opacity=".7"/><path d="M7 28.5h26M7 31.5h26" stroke="${M}" stroke-width="1.6" stroke-linecap="round"/>` + llamas(39),
  mexicano: `<g class="rebota"><path d="M7 29a13 13 0 0 1 26 0z" fill="none" stroke="${I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 24c2-2 3 1 5-1s3 1 5-1 3 1 5-1 3 1 5 0" stroke="${S}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<circle cx="15" cy="21" r="1.8" fill="${A}"/><circle cx="21" cy="19.5" r="1.8" fill="${A}"/><circle cx="26" cy="21.5" r="1.8" fill="${A}"/></g><path d="M9 33.5h22" stroke="${M}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`,
  italiano: `<path d="M20 8l12 22H8z" fill="${I}"/><path d="M9.5 27.5h21" stroke="${QB}" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="17" r="2.2" fill="${A}"/><circle cx="23" cy="23" r="2.2" fill="${A}"/><circle cx="16" cy="24" r="2" fill="${A}"/><path class="gota" d="M14 30v4" stroke="${QB}" stroke-width="2.4" stroke-linecap="round"/>`,
  brunch: `<rect x="9" y="22" width="22" height="4" rx="2" fill="${I}"/><rect x="10" y="26.5" width="20" height="4" rx="2" fill="${I}"/><rect x="11" y="31" width="18" height="4" rx="2" fill="${I}"/><path d="M12 22c2-3 14-3 16 0" fill="${A}"/><rect x="17" y="15" width="6" height="4" rx="1" fill="${QB}" stroke="${I}" stroke-width="1"/><path class="gota" d="M26 23v4" stroke="${A}" stroke-width="2.2" stroke-linecap="round"/>`,
  helado: `<path d="M14 21l6 15 6-15z" fill="${I}"/><circle cx="20" cy="15" r="7" fill="${A}"/><circle cx="16" cy="18" r="3.5" fill="${A}"/><circle cx="24" cy="18" r="3.5" fill="${A}"/><path class="gota" d="M25.5 21v4" stroke="${A}" stroke-width="2.2" stroke-linecap="round"/>`,
  bar: `<path d="M10 11h20l-10 12z" fill="${S}"/><path d="M10 11h20l-10 12z" fill="none" stroke="${I}" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 23v9M15 33h10" stroke="${I}" stroke-width="2.2" stroke-linecap="round"/><circle cx="25" cy="9" r="2.5" fill="${A}"/>`
    + `<circle class="burbuja b1" cx="17" cy="16" r="1" fill="${I}"/><circle class="burbuja b2" cx="21" cy="17" r="1" fill="${I}"/>`,

  // ---- Iglesia: paloma que bate las alas, sobre un corazón ----
  iglesia: `<path d="M20 35C12 29 5 24 5 16.5C5 12 8.5 9 12.5 9c3 0 5.5 1.7 7.5 4.3C22 10.7 24.5 9 27.5 9C31.5 9 35 12 35 16.5C35 24 28 29 20 35z" fill="var(--t-iglesia)"/>`
    + `<path d="M9.5 22.5c3.6-.5 6.3.3 8.3 2.1c.7-4.3 3.5-7.4 8.6-8.6c-1.5 1.8-2.1 3.7-2.1 5.9c2.3 0 4.4.7 6.1 2.1c-3.4.9-6.3 2.7-9.2 2.9c-1.7 2-4.3 3.4-7.8 3.6c1.2-1.2 1.9-2.6 2-4c-1.9-.4-3.5-1.8-5.9-4z" fill="#FFFFFF"/>`
    + `<path class="ala" d="M17.8 24c-.4-4 1.4-7.9 6-10.9c-.4 2.5-.1 4.7 1 6.7z" fill="#FFFFFF" opacity=".95"/><circle cx="27.3" cy="20.3" r=".8" fill="var(--t-iglesia)"/>`,

  // ---- Hacer: montaña con bandera que ondea ----
  plan: `<path d="M4 34l11-17 6 9 4-5 11 13z" fill="${I}"/><path d="M13.5 19.5l1.5-2.5 2.2 3.3z" fill="${BG}"/><path d="M25 21V7" stroke="${I}" stroke-width="2" stroke-linecap="round"/><path class="bandera" d="M25 7.5h8l-2.2 3 2.2 3h-8z" fill="${A}"/>`,

  // ---- Dormir: figura del color del tipo (--t-*), recortes del fondo, brillo (--h-sol) ----
  hotel: `<rect x="10" y="8" width="20" height="27" rx="2" fill="var(--t-hotel)"/><path d="M7 35h26" stroke="var(--t-hotel)" stroke-width="2.4" stroke-linecap="round"/>`
    + [[13.5, 12, 1], [22.5, 12, 2], [13.5, 19, 3], [22.5, 19, 1]].map(([x, y, n]) => `<rect class="ventana v${n}" x="${x}" y="${y}" width="4" height="4" rx="1" fill="${BG}"/>`).join('')
    + `<rect x="17.5" y="27" width="5" height="8" rx="1" fill="${BG}"/>`,
  ecohotel: `<path d="M7 21l13-10 13 10" stroke="var(--t-ecohotel)" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><rect x="10" y="20" width="20" height="14" rx="2" fill="var(--t-ecohotel)"/><rect x="17.5" y="26" width="5" height="8" rx="1" fill="${BG}"/>`
    + `<g class="hoja"><path d="M25 13c0-6 5-8 9-8c0 5-3 9-9 8z" fill="var(--h-hoja)"/><path d="M25 13c2-2 4-4 7-6" stroke="${BG}" stroke-width="1.2" fill="none"/></g>`,
  glamping: `<path d="M6 34c0-12 6-20 14-20s14 8 14 20z" fill="var(--t-glamping)"/><path d="M20 14v20M11 22c6 2 12 2 18 0" stroke="${BG}" stroke-width="1.2" fill="none" opacity=".7"/><path d="M17 34c0-4 1.5-7 3-7s3 3 3 7z" fill="${BG}"/>`
    + `<path class="estrella e1" d="M8 7l1 2.2 2.2 1-2.2 1L8 13.4l-1-2.2-2.2-1 2.2-1z" fill="var(--h-sol)"/><path class="estrella e2" d="M31 5l.8 1.7 1.7.8-1.7.8L31 10l-.8-1.7-1.7-.8 1.7-.8z" fill="var(--h-sol)"/><circle class="estrella e3" cx="25" cy="10" r="1.1" fill="var(--h-sol)"/>`,
  cabana: `<path class="humo h1" d="M28 10c-2-2 2-3 0-6" stroke="var(--h-sol)" stroke-width="2" fill="none" stroke-linecap="round"/><path class="humo h2" d="M28 10c-2-2 2-3 0-6" stroke="var(--h-sol)" stroke-width="2" fill="none" stroke-linecap="round"/>`
    + `<rect x="26" y="11" width="4" height="9" fill="var(--t-cabana)"/><path d="M5 23l15-12 15 12" fill="var(--t-cabana)"/><rect x="9" y="22" width="22" height="13" fill="var(--t-cabana)"/><path d="M9 26h22M9 30h22" stroke="${BG}" stroke-width="1" opacity=".55"/><rect x="17" y="27" width="6" height="8" rx="1" fill="${BG}"/>`,
  resort: `<circle cx="30" cy="9" r="4" fill="var(--h-sol)"/><path d="M16 34c0-8 1-14 3-19" stroke="var(--t-resort)" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<path d="M19 15c-3-4-8-4-11-2c4 0 7 1 11 2zM19 15c2-5 7-6 10-5c-4 1-7 3-10 5zM19 15c-1 0-6 2-7 7c3-3 5-5 7-7zM19 15c2 1 6 4 6 8c-2-3-4-6-6-8z" fill="var(--t-resort)"/>`
    + `<g class="ola"><path d="M2 31c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0 5-2 8 0" stroke="var(--t-resort)" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M2 36c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0 5-2 8 0" stroke="var(--t-resort)" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/></g>`,
};

export function svgTipo(t: Tipo, size = 32): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${SVG[t]}</svg>`;
}

export function IconoTipo({ tipo, size = 32 }: { tipo: Tipo; size?: number }) {
  return <span style={{ display: 'inline-flex', lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: svgTipo(tipo, size) }} />;
}
