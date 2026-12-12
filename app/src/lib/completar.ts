// "Completar datos" (Ajustes): por tandas y SOLO cuando el usuario toca el botón; nunca en segundo plano.
// - Calificaciones: Google Places (cuenta en el tope de Places; deja 10 libres para el uso normal del día).
// - Hospedajes: Gemini con búsqueda (gratis; deja 10 libres del tope diario de Gemini). Pausa entre llamadas para no chocar con el límite por minuto.
import type { Lugar } from './modelo';
import { buscarLugares } from './places';
import { investigarHospedaje } from './hospedaje';
import { leerTopes, leerUso, leerUsoMes, TECHO_MES, TopeAlcanzado } from './topes';
import { esDormir } from './tipos';
import { distanciaKm } from './geo';

const RESERVA = 10;
const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const faltanCalificacion = (ls: Lugar[]) => ls.filter((l) => l.calificacion == null && !l.googleRevisado && l.cerrado !== 'permanente');
export const faltanHospedaje = (ls: Lugar[]) => ls.filter((l) => esDormir(l.tipo) && !l.hospedaje);

/** Cuántas consultas se pueden usar ahora sin tocar la reserva del día ni el techo del mes. */
export function cupoLibre(s: 'places' | 'gemini'): number {
  const dia = leerTopes()[s] - leerUso()[s] - RESERVA;
  const mes = TECHO_MES[s] - leerUsoMes()[s] - RESERVA;
  return Math.max(0, Math.min(dia, mes));
}

interface Opciones { actualizar: (id: string, c: Partial<Lugar>) => void; avance: (msg: string) => void; cancelado: () => boolean; }

export async function completarCalificaciones(ls: Lugar[], o: Opciones): Promise<number> {
  const tanda = faltanCalificacion(ls).slice(0, cupoLibre('places'));
  let hechos = 0;
  for (const [i, l] of tanda.entries()) {
    if (o.cancelado()) break;
    o.avance(`Calificaciones: ${i + 1} de ${tanda.length} · ${l.nombre}`);
    try {
      const [r] = await buscarLugares([l.nombre, l.ciudad !== '—' ? l.ciudad : ''].filter(Boolean).join(', '), l, 1);
      // Solo se acepta si Google encontró el mismo sitio (a menos de 400 m).
      if (r && distanciaKm(l, r) < 0.4) {
        o.actualizar(l.id, { calificacion: r.calificacion, resenas: r.resenas, categoria: r.categoria, placeId: r.placeId, cerrado: r.cerrado ? 'permanente' : l.cerrado, googleRevisado: Date.now() });
        hechos++;
      } else o.actualizar(l.id, { googleRevisado: Date.now() });
    } catch (e) {
      if (e instanceof TopeAlcanzado) break;
      throw e;
    }
  }
  return hechos;
}

export async function completarHospedajes(ls: Lugar[], modelo: string, o: Opciones): Promise<number> {
  const tanda = faltanHospedaje(ls).slice(0, cupoLibre('gemini')); // todos los que permita el cupo del día (plan de pago con prepago, dic 2026)
  let hechos = 0, fallos = 0, seguidos = 0, motivo = '';
  for (const [i, l] of tanda.entries()) {
    if (o.cancelado()) break;
    o.avance(`Hospedajes: ${i + 1} de ${tanda.length} · ${l.nombre}${fallos ? ` · ${fallos} sin datos` : ''}`);
    try {
      const { info, tipo } = await investigarHospedaje(l, modelo);
      o.actualizar(l.id, { hospedaje: info, ...(tipo ? { tipo, tipoFijo: true } : {}) });
      hechos++; seguidos = 0;
    } catch (e) {
      if (e instanceof TopeAlcanzado || /cupo|saldo/i.test((e as Error).message)) throw e;
      fallos++; seguidos++; motivo = (e as Error).message;
      // Si fallan 3 seguidos es un problema general (modelo, red, Google): se detiene y lo dice, sin gastar más.
      if (seguidos >= 3) throw new Error(`Se detuvo: ${seguidos} hospedajes seguidos fallaron (${hechos} quedaron listos). Motivo: ${motivo}`);
    }
    await pausa(1500);
  }
  if (fallos) o.avance(`${fallos} hospedajes no se pudieron averiguar (motivo: ${motivo}).`);
  return hechos;
}
