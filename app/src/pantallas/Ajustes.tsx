import { useEffect, useRef, useState } from 'react';
import type { Lugar } from '../lib/modelo';
import { completarCalificaciones, completarHospedajes, cupoLibre, faltanCalificacion, faltanHospedaje } from '../lib/completar';
import type { Ajustes as TAjustes } from '../lib/almacen';
import { enmascarar, esNativo, guardarClave, leerClave, type NombreClave } from '../lib/claves';
import { leerTopes, guardarTopes, leerUso, leerUsoMes, TECHO_MES, MAX_DIA, type Topes } from '../lib/topes';
import { probarClave } from '../lib/probar';
import { IcAtras } from '../ui/Iconos';

interface Props { ajustes: TAjustes; setAjustes: (a: TAjustes) => void; onVolver: () => void; onRestablecer: () => void; lugares: Lugar[]; actualizar: (id: string, c: Partial<Lugar>) => void; }

function CampoClave({ nombre, titulo, ayuda, pasos, enlace }: { nombre: NombreClave; titulo: string; ayuda: string; pasos: string[]; enlace: { texto: string; url: string } }) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { leerClave(nombre).then(setActual); }, [nombre]);
  const guardar = async (v: string) => {
    try { await guardarClave(nombre, v); setActual(v.trim()); setNueva(''); setMsg(v ? 'Guardada ✓' : 'Borrada'); }
    catch (e) { setMsg('No se pudo guardar: ' + ((e as Error)?.message ?? String(e))); }
  };
  const [probando, setProbando] = useState(false);
  const probar = async () => {
    setProbando(true); setMsg('Probando…');
    try { setMsg(await probarClave(nombre)); } catch (e) { setMsg((e as Error).message); }
    setProbando(false);
  };
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="between"><strong>{titulo}</strong><span className={actual ? 'ok' : 'warn'} style={{ fontSize: 13, fontWeight: 700 }}>{actual ? enmascarar(actual) : 'Sin configurar'}</span></div>
      <div className="aviso">{ayuda}</div>
      {!actual && (
        <ol className="aviso" style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 4 }}>
          {pasos.map((p) => <li key={p}>{p}</li>)}
        </ol>
      )}
      {!actual && <a className="btn ghost" href={enlace.url} target="_blank" rel="noreferrer">{enlace.texto}</a>}
      <label className="sr" htmlFor={'k-' + nombre}>{titulo}</label>
      <input id={'k-' + nombre} className="input" type="password" autoComplete="off" spellCheck={false} placeholder="Pega aquí la API key…" value={nueva} onChange={(e) => setNueva(e.target.value)} />
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
        <button className="btn pr" disabled={!nueva.trim()} onClick={() => guardar(nueva)}>Guardar</button>
        <button className="btn ghost" disabled={!actual} onClick={() => guardar('')}>Borrar</button>
      </div>
      {actual && <button className="btn ghost" disabled={probando} onClick={probar}>Probar conexión (gratis)</button>}
      {msg && <div className="aviso" aria-live="polite">{msg}</div>}
    </div>
  );
}

/** Campo numérico que se puede borrar del todo mientras se escribe; el valor se guarda (y se ajusta al máximo) al salir del campo. */
function CampoTope({ id, titulo, valor, max, onGuardar }: { id: string; titulo: string; valor: number; max: number; onGuardar: (v: number) => void }) {
  const [texto, setTexto] = useState(String(valor));
  useEffect(() => { setTexto(String(valor)); }, [valor]);
  const guardar = () => {
    const n = parseInt(texto, 10);
    const final = Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : valor; // vacío = se queda como estaba
    setTexto(String(final)); onGuardar(final);
  };
  return (
    <div className="field"><label htmlFor={id}>{titulo}</label>
      <input id={id} className="input num" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={texto}
        onChange={(e) => setTexto(e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, ''))}
        onBlur={guardar} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
    </div>
  );
}

function CompletarDatos({ lugares, actualizar, modelo }: { lugares: Lugar[]; actualizar: (id: string, c: Partial<Lugar>) => void; modelo: string }) {
  const [msg, setMsg] = useState('');
  const [corriendo, setCorriendo] = useState<'' | 'cal' | 'hosp'>('');
  const cancelar = useRef(false);
  const fc = faltanCalificacion(lugares).length, fh = faltanHospedaje(lugares).length;
  const libreP = cupoLibre('places'), libreG = cupoLibre('gemini');
  async function correr(que: 'cal' | 'hosp') {
    cancelar.current = false; setCorriendo(que); setMsg('Empezando…');
    const o = { actualizar, avance: setMsg, cancelado: () => cancelar.current };
    try {
      const n = que === 'cal' ? await completarCalificaciones(lugares, o) : await completarHospedajes(lugares, modelo, o);
      setMsg((prev) => `${cancelar.current ? 'Detenido. ' : 'Listo. '}${n} ${que === 'cal' ? 'lugares con calificación nueva' : 'hospedajes completados'}.${/no se pudieron/.test(prev) ? ' ' + prev : ''}`);
    } catch (e) { setMsg((e as Error).message); }
    setCorriendo('');
  }
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="aviso">Completa por tandas lo que falta, sin pasar los topes (siempre deja 10 consultas libres para el día). Solo corre mientras esta pantalla está abierta y tú lo pides.</div>
      <div className="between"><strong>Calificaciones de Google</strong><span className="aviso num">Faltan {fc}</span></div>
      <button className="btn pr" disabled={!!corriendo || !fc || !libreP} onClick={() => correr('cal')}>
        {fc ? (libreP ? `Completar ${Math.min(fc, libreP)} ahora (gratis, cupo de Google)` : 'Sin cupo de Places hoy · vuelve mañana') : 'Todo completo ✓'}
      </button>
      <div className="between"><strong>Piscina, mar y precio de hospedajes</strong><span className="aviso num">Faltan {fh}</span></div>
      <button className="btn pr" disabled={!!corriendo || !fh || !libreG} onClick={() => correr('hosp')}>
        {fh ? (libreG ? `Averiguar ${Math.min(fh, libreG)} ahora (≈ ${Math.max(10, Math.round(Math.min(fh, libreG) * 1.5))} pesos de tu saldo · unos ${Math.max(1, Math.round(Math.min(fh, libreG) * 12 / 60))} min)` : 'Sin cupo de Gemini hoy · vuelve mañana') : 'Todo completo ✓'}
      </button>
      {corriendo && <button className="btn ghost" onClick={() => { cancelar.current = true; }}>Detener</button>}
      {msg && <div className="aviso" aria-live="polite">{msg}</div>}
    </div>
  );
}

export function Ajustes({ ajustes, setAjustes, onVolver, onRestablecer, lugares, actualizar }: Props) {
  const [topes, setTopes] = useState<Topes>(leerTopes);
  const uso = leerUso();
  const usoMes = leerUsoMes();
  const cambiarTope = (k: keyof Topes, v: number) => { const t = { ...topes, [k]: Math.min(MAX_DIA[k], Math.max(0, v || 0)) }; setTopes(t); guardarTopes(t); };

  return (
    <>
      <div className="row"><button className="iconbtn" aria-label="Volver" onClick={onVolver}><IcAtras /></button><h1 className="h1" style={{ fontSize: 28 }}>Ajustes</h1></div>

      <h2 className="h2">Apariencia</h2>
      <div className="seg" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }} role="group" aria-label="Tema">
        {(['sistema', 'claro', 'oscuro'] as const).map((t) => (
          <button key={t} aria-pressed={ajustes.tema === t} onClick={() => setAjustes({ ...ajustes, tema: t })}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      <h2 className="h2">Tu filtro de calidad</h2>
      <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="field"><label htmlFor="f-e">Estrellas mínimas</label>
          <select id="f-e" className="input" value={ajustes.filtro.minEstrellas} onChange={(e) => setAjustes({ ...ajustes, filtro: { ...ajustes.filtro, minEstrellas: +e.target.value } })}>
            {[4, 4.2, 4.5, 4.7].map((v) => <option key={v} value={v}>{String(v).replace('.', ',')} ★</option>)}
          </select></div>
        <div className="field"><label htmlFor="f-r">Reseñas mínimas</label>
          <input id="f-r" className="input num" type="number" inputMode="numeric" min={0} step={50} value={ajustes.filtro.minResenas} onChange={(e) => setAjustes({ ...ajustes, filtro: { ...ajustes.filtro, minResenas: +e.target.value || 0 } })} /></div>
      </div>

      <h2 className="h2">API keys</h2>
      <div className="aviso">
        {esNativo() ? 'Se guardan cifradas en el llavero (Keychain) del iPhone. No salen del teléfono salvo para llamar a Google.' : 'Modo navegador: aquí las claves quedan en el almacenamiento del navegador (no es seguro). Úsalo solo para pruebas; en el iPhone van al llavero.'}
      </div>
      <CampoClave nombre="gemini" titulo="Gemini" ayuda="Para entender voz, fotos, videos y para el asistente. Va en el proyecto «km0 IA», que no tiene tarjeta: es gratis y no puede cobrar."
        pasos={['Abre Google AI Studio → Claves de API.', 'En la clave «km0 app» toca Copiar clave.', 'Vuelve aquí, pégala abajo y toca Guardar.', 'Toca Probar conexión.']}
        enlace={{ texto: 'Abrir AI Studio', url: 'https://aistudio.google.com/api-keys' }} />
      <CampoClave nombre="places" titulo="Google Places" ayuda="Para buscar lugares, fotos y calificaciones. Va en el proyecto «km0 Mapas», restringida solo a esta app y solo a Places, con topes diarios en Google."
        pasos={['Abre Google Cloud → Credenciales del proyecto km0 Mapas.', 'En la clave «km0 Places iOS» toca Mostrar clave y cópiala.', 'Vuelve aquí, pégala abajo y toca Guardar.', 'Toca Probar conexión (solo funciona dentro de la app del iPhone).']}
        enlace={{ texto: 'Abrir Google Cloud', url: 'https://console.cloud.google.com/apis/credentials' }} />
      <div className="field"><label htmlFor="mod">Modelo de Gemini</label>
        <input id="mod" className="input" spellCheck={false} autoComplete="off" value={ajustes.modeloGemini} onChange={(e) => setAjustes({ ...ajustes, modeloGemini: e.target.value.trim() })} /></div>

      <h2 className="h2">Topes diarios (anti-facturota)</h2>
      <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <CampoTope id="t-p" titulo={`Places por día (máx. ${MAX_DIA.places})`} valor={topes.places} max={MAX_DIA.places} onGuardar={(v) => cambiarTope('places', v)} />
        <CampoTope id="t-g" titulo={`Gemini por día (máx. ${MAX_DIA.gemini})`} valor={topes.gemini} max={MAX_DIA.gemini} onGuardar={(v) => cambiarTope('gemini', v)} />
        <div className="aviso num" style={{ gridColumn: '1 / -1' }}>Usado hoy: {uso.places} de Places · {uso.gemini} de Gemini. Al llegar al tope la app deja de llamar hasta mañana.</div>
        <div className="aviso num" style={{ gridColumn: '1 / -1' }}>Gemini: {(uso.tokens ?? 0).toLocaleString('es-CO')} tokens hoy · {(usoMes.tokens ?? 0).toLocaleString('es-CO')} este mes (≈ {Math.round((usoMes.tokens ?? 0) * 0.0008).toLocaleString('es-CO')} pesos, que se descuentan del saldo prepago; si se acaba, Gemini se detiene). Este mes: {usoMes.places} de {TECHO_MES.places} en Places (techo fijo, por debajo del cupo gratis de Google). La app nunca consulta sola ni en segundo plano: solo cuando tú tocas algo.</div>
      </div>
      <div className="aviso">Además, Google tiene sus propios topes diarios en el proyecto km0 Mapas: aunque la app fallara, Google corta antes de cobrar.</div>

      <h2 className="h2">Completar datos</h2>
      <CompletarDatos lugares={lugares} actualizar={actualizar} modelo={ajustes.modeloGemini} />

      <h2 className="h2">Datos</h2>
      <button className="btn ghost" onClick={() => { if (confirm('Esto borra tus cambios y vuelve a cargar tus listas originales de Google Maps. ¿Seguro?')) onRestablecer(); }}>Volver a cargar mis listas de Google Maps</button>
    </>
  );
}
