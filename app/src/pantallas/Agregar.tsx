import { useEffect, useRef, useState } from 'react';
import { esDormir, tipoDe } from '../lib/tipos';
import { grupoDe, pasaFiltro, type Estado, type FiltroCalidad, type Lugar } from '../lib/modelo';
import { coordenadasDeLink, type Punto } from '../lib/geo';
import { leerClave } from '../lib/claves';
import { extraerLugares } from '../lib/gemini';
import { detectarEnlace, leerEnlace, nombreRed } from '../lib/enlaces';
import { buscarLugares, type ResultadoPlace } from '../lib/places';
import { IcCerrar, IcEnviar, IcFoto, IcLink, IcMic, IcVideo } from '../ui/Iconos';

interface Props {
  centro: Punto; filtro: FiltroCalidad; modelo: string; listas: string[]; inicial?: string;
  onGuardar: (ls: Lugar[]) => void; onCerrar: () => void;
}
interface Candidato { r: ResultadoPlace; elegido: boolean; otros: ResultadoPlace[]; }

const fmt = new Intl.NumberFormat('es-CO');

export function Agregar({ centro, filtro, modelo, listas, inicial, onGuardar, onCerrar }: Props) {
  const [texto, setTexto] = useState(inicial ?? '');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [grabando, setGrabando] = useState(false);
  const [estadoMsg, setEstadoMsg] = useState('');
  const [error, setError] = useState('');
  const [cands, setCands] = useState<Candidato[] | null>(null);
  const [lista, setLista] = useState(listas[0] ?? 'Quiero ir');
  const [estado, setEstado] = useState<Estado>('guardado');
  const [hayClaves, setHayClaves] = useState({ places: false, gemini: false });
  const [manualNombre, setManualNombre] = useState('');
  const grab = useRef<MediaRecorder | null>(null);
  const fotoRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const [clavesListas, setClavesListas] = useState(false);
  useEffect(() => { Promise.all([leerClave('places'), leerClave('gemini')]).then(([p, g]) => { setHayClaves({ places: !!p, gemini: !!g }); setClavesListas(true); }); }, []);
  // Si llegó algo compartido desde otra app, se busca solo apenas se sabe qué claves hay.
  const yaBuscoCompartido = useRef(false);
  useEffect(() => { if (inicial && clavesListas && !yaBuscoCompartido.current) { yaBuscoCompartido.current = true; buscar(); } }, [inicial, clavesListas]); // eslint-disable-line react-hooks/exhaustive-deps

  async function grabarVoz() {
    if (grabando) { grab.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const trozos: Blob[] = [];
      rec.ondataavailable = (e) => trozos.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const tipo = rec.mimeType || 'audio/mp4';
        setArchivo(new File(trozos, 'nota-de-voz.' + (tipo.includes('webm') ? 'webm' : 'm4a'), { type: tipo }));
        setGrabando(false);
      };
      grab.current = rec; rec.start(); setGrabando(true);
    } catch { setError('No pude usar el micrófono. Revisa el permiso en Ajustes del iPhone.'); }
  }

  async function buscar() {
    setError(''); setCands(null);
    const coord = coordenadasDeLink(texto);
    try {
      if (!archivo && coord && !hayClaves.places) { setEstadoMsg(''); setCands([]); return; } // modo manual
      let consultas: string[] = [];
      const enlace = !archivo && !coord ? detectarEnlace(texto) : null;
      if (enlace && !hayClaves.gemini) { setError('Para leer links de redes falta la API key de Gemini (Ajustes).'); setEstadoMsg(''); return; }
      if (enlace) {
        setEstadoMsg(`Leyendo el link de ${nombreRed(enlace.red)}…`);
        const lec = await leerEnlace(enlace);
        const resto = texto.replace(enlace.url, '').trim();
        setEstadoMsg(lec.youtube ? 'Gemini está viendo el video de YouTube (hasta 2 min)…' : 'Gemini está leyendo la publicación…');
        const ext = await extraerLugares(modelo, { texto: [lec.texto, resto].filter(Boolean).join('\n') || undefined, youtube: lec.youtube });
        consultas = ext.map((e) => [e.nombre, e.pista, e.ciudad, e.pais].filter(Boolean).join(', '));
        if (!consultas.length) { setError('No encontré lugares en ese link. Si el nombre solo aparece en el video, toma un pantallazo o graba la pantalla.'); setEstadoMsg(''); return; }
      } else if (hayClaves.gemini && (archivo || texto.trim().length > 40)) {
        setEstadoMsg('Gemini está leyendo…');
        const ext = await extraerLugares(modelo, { texto: texto.trim() || undefined, archivo: archivo ?? undefined });
        consultas = ext.map((e) => [e.nombre, e.pista, e.ciudad, e.pais].filter(Boolean).join(', '));
        if (!consultas.length) { setError('No encontré lugares en eso. Prueba escribiendo el nombre y la ciudad.'); setEstadoMsg(''); return; }
      } else if (texto.trim()) {
        consultas = [texto.trim()];
      } else if (archivo) {
        setError('Para leer voz, fotos o videos falta la API key de Gemini (Ajustes).'); return;
      }
      if (!hayClaves.places) { setError('Para buscar el lugar falta la API key de Google Places (Ajustes). Mientras tanto, pega un link de Google Maps y escribe el nombre.'); setEstadoMsg(''); return; }
      setEstadoMsg(`Buscando ${consultas.length} ${consultas.length === 1 ? 'lugar' : 'lugares'} en Google…`);
      const res: Candidato[] = [];
      for (const q of consultas.slice(0, 10)) {
        const rs = await buscarLugares(q, centro, 3);
        if (rs[0]) res.push({ r: rs[0], elegido: pasaFiltro(rs[0], filtro) !== false, otros: rs.slice(1).filter((o) => o.nombre === rs[0].nombre && o.ciudad !== rs[0].ciudad) });
      }
      setCands(res); setEstadoMsg('');
      if (!res.length) setError('Google no encontró coincidencias. Agrega la ciudad o el país al texto.');
    } catch (e) { setError((e as Error).message); setEstadoMsg(''); }
  }

  function guardar() {
    const ahora = Date.now();
    if (cands && cands.length === 0) {
      const p = coordenadasDeLink(texto);
      if (!p || !manualNombre.trim()) return;
      onGuardar([{ id: 'm' + ahora, nombre: manualNombre.trim(), nota: '', direccion: '', lat: p.lat, lng: p.lng, calificacion: null, resenas: null, categoria: '', grupo: grupoDe('', manualNombre), tipo: tipoDe('', manualNombre), cerrado: '', estado, listas: [lista], ciudad: '—', pais: 'Colombia', creado: ahora, visitado: estado === 'fui' ? ahora : undefined }]);
      return;
    }
    const nuevos = (cands ?? []).filter((c) => c.elegido).map((c, i) => ({
      id: 'p' + ahora + i, nombre: c.r.nombre, nota: '', direccion: c.r.direccion, lat: c.r.lat, lng: c.r.lng,
      calificacion: c.r.calificacion, resenas: c.r.resenas, categoria: c.r.categoria, grupo: grupoDe(c.r.categoria, c.r.nombre), tipo: tipoDe(`${c.r.categoria} ${c.r.tipoGoogle.replace(/_/g, ' ')}`, c.r.nombre), tipoFijo: esDormir(tipoDe(`${c.r.categoria} ${c.r.tipoGoogle.replace(/_/g, ' ')}`, c.r.nombre)) || undefined,
      cerrado: c.r.cerrado ? 'permanente' as const : '' as const, estado, listas: [lista], ciudad: c.r.ciudad || '—', pais: c.r.pais || 'Colombia',
      creado: ahora, visitado: estado === 'fui' ? ahora : undefined, placeId: c.r.placeId,
    }));
    if (nuevos.length) onGuardar(nuevos);
  }

  const porPais = new Map<string, Candidato[]>();
  (cands ?? []).forEach((c) => { const k = [c.r.pais, c.r.ciudad].filter(Boolean).join(' · ') || 'Sin ubicación'; porPais.set(k, [...(porPais.get(k) ?? []), c]); });
  const elegidos = (cands ?? []).filter((c) => c.elegido).length;

  return (
    <>
      <div className="between">
        <button className="iconbtn" aria-label="Cerrar" onClick={onCerrar}><IcCerrar /></button>
        <span className="eyebrow">Nuevo lugar</span>
        <span style={{ width: 44 }} />
      </div>
      <div>
        <h1 className="h1" style={{ fontSize: 40 }}>Mándame<br />lo que sea<span className="dot">.</span></h1>
        <div className="sub">Yo encuentro el lugar y reviso si pasa tu filtro.</div>
      </div>

      <button className="btn pr" style={{ height: 88, justifyContent: 'flex-start', gap: 16, padding: '0 18px', borderRadius: 24 }} onClick={grabarVoz}>
        <span style={{ width: 52, height: 52, borderRadius: 26, background: 'var(--ac)', color: 'var(--onac)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IcMic /></span>
        <span style={{ textAlign: 'left' }}><span className="h2" style={{ display: 'block', fontSize: 19 }}>{grabando ? 'Grabando… toca para parar' : 'Nota de voz'}</span><span style={{ fontWeight: 400, fontSize: 13, opacity: .8 }}>Cuéntame el nombre y dónde queda</span></span>
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <button className="card" style={{ display: 'flex', flexDirection: 'column', gap: 26, textAlign: 'left', fontWeight: 700 }} onClick={() => fotoRef.current?.click()}><span className="dot"><IcFoto /></span>Foto o pantallazo</button>
        <button className="card" style={{ display: 'flex', flexDirection: 'column', gap: 26, textAlign: 'left', fontWeight: 700 }} onClick={() => videoRef.current?.click()}><span className="dot"><IcVideo /></span>Video con varios lugares</button>
      </div>
      <input ref={fotoRef} type="file" accept="image/*" hidden onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
      <input ref={videoRef} type="file" accept="video/*" hidden onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
      {archivo && <div className="card between" style={{ padding: 12 }}><span className="ellipsis">{archivo.name} · {(archivo.size / 1024 / 1024).toFixed(1)} MB</span><button className="iconbtn" aria-label="Quitar archivo" onClick={() => setArchivo(null)}><IcCerrar /></button></div>}

      <div className="row" style={{ background: 'var(--sf)', border: '1px solid var(--ln)', borderRadius: 20, padding: '6px 6px 6px 14px' }}>
        <span style={{ color: 'var(--mu)' }}><IcLink /></span>
        <label className="sr" htmlFor="txt">Texto, dirección o link</label>
        <input id="txt" className="grow" style={{ border: 0, background: 'transparent', fontSize: 16, height: 44, outline: 'none' }} autoComplete="off" placeholder="Nombre, dirección o link (TikTok, YouTube…)" value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') buscar(); }} />
        <button className="iconbtn" style={{ background: 'var(--pr)', color: 'var(--onpr)', border: 0 }} aria-label="Buscar lugar" onClick={buscar}><IcEnviar /></button>
      </div>
      {(!hayClaves.places || !hayClaves.gemini) && (
        <div className="aviso">{!hayClaves.places && 'Sin API key de Google Places: por ahora puedes pegar un link de Google Maps y escribir el nombre. '}{!hayClaves.gemini && 'Sin API key de Gemini no se leen voz, fotos ni videos. '}Configúralas en Ajustes.</div>
      )}
      {estadoMsg && <div className="aviso" aria-live="polite">{estadoMsg}</div>}
      {error && <div className="warn" aria-live="polite" style={{ fontSize: 14 }}>{error}</div>}

      {cands && cands.length === 0 && coordenadasDeLink(texto) && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="eyebrow">Agregar a mano</span>
          <div className="field"><label htmlFor="mn">Nombre del lugar</label><input id="mn" className="input" value={manualNombre} onChange={(e) => setManualNombre(e.target.value)} placeholder="Ej. Café del pueblo" /></div>
        </div>
      )}

      {cands && cands.length > 0 && (
        <>
          <div className="eyebrow" style={{ marginTop: 4 }}>Lo que encontré · {cands.length}</div>
          {[...porPais.entries()].map(([k, cs]) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <strong>{k}</strong>
              <div className="list">
                {cs.map((c) => {
                  const pasa = pasaFiltro(c.r, filtro);
                  return (
                    <label key={c.r.placeId} className="item" style={{ cursor: 'pointer' }}>
                      <input type="checkbox" checked={c.elegido} onChange={(e) => setCands((xs) => xs!.map((x) => (x === c ? { ...x, elegido: e.target.checked } : x)))} style={{ width: 20, height: 20, accentColor: 'var(--ac)' }} />
                      <span className="grow"><span className="t" style={{ display: 'block' }}>{c.r.nombre}</span><span className="m num" style={{ display: 'block' }}>{c.r.calificacion ?? '—'} ★ · {c.r.resenas != null ? fmt.format(c.r.resenas) : '—'} reseñas · {c.r.categoria}</span>
                        {c.otros.length > 0 && <span className="m warn" style={{ display: 'block' }}>También existe en {c.otros.map((o) => o.ciudad).join(', ')}.</span>}</span>
                      {pasa != null && <span className={`tag ${pasa ? 'fui' : 'quiero'}`}>{pasa ? 'PASA' : 'NO PASA'}</span>}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </>
      )}

      {cands && (cands.length > 0 || coordenadasDeLink(texto)) && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <strong>¿A qué lista lo agrego?</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[...new Set([...listas, 'Quiero ir'])].map((n) => <button key={n} className="chip" aria-pressed={lista === n} onClick={() => setLista(n)}>{n}</button>)}
            <button className="chip" style={{ borderStyle: 'dashed' }} onClick={() => { const n = prompt('Nombre de la nueva lista'); if (n?.trim()) setLista(n.trim()); }}>+ Nueva</button>
          </div>
          <div className="seg" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}><button aria-pressed={estado === 'guardado'} onClick={() => setEstado('guardado')}>Solo guardar</button><button aria-pressed={estado === 'quiero'} onClick={() => setEstado('quiero')}>Quiero ir</button><button aria-pressed={estado === 'fui'} onClick={() => setEstado('fui')}>Ya fui</button></div>
          <button className="btn ac" style={{ height: 54, fontSize: 17 }} disabled={cands.length === 0 ? !manualNombre.trim() : elegidos === 0} onClick={guardar}>
            {cands.length === 0 ? 'Guardar lugar' : `Guardar ${elegidos} ${elegidos === 1 ? 'lugar' : 'lugares'}`}
          </button>
        </div>
      )}
    </>
  );
}
