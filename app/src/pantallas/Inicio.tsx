import { useMemo, useState } from 'react';
import { OCASIONES, pasaFiltro, type FiltroCalidad, type Lugar, type Ocasion } from '../lib/modelo';
import { TIPOS, TIPOS_DORMIR, TIPOS_HACER, TIPOS_IGLESIA, rubroDe, type Rubro, type Tipo } from '../lib/tipos';
import { distanciaKm, type Punto } from '../lib/geo';
import { Mapa } from '../ui/Mapa';
import { IconoTipo } from '../ui/IconoTipo';
import { FilaLugar, TarjetaCercano } from '../ui/Lugar';
import { IcAbajo, IcAjustes, IcFlecha, LogoKm0 } from '../ui/Iconos';

interface Props {
  rubroInicial?: Rubro | 'todo'; encuadre?: Punto[];
  lugares: Lugar[]; centro: Punto; yo: Punto | null; oscuro: boolean; nombreCentro: string; filtro: FiltroCalidad;
  onAbrir: (id: string) => void; onEstado: (id: string) => void; onPaises: () => void; onAjustes: () => void; onCentrarEnMi: () => void;
}

export function Inicio({ rubroInicial, encuadre, lugares, centro, yo, oscuro, nombreCentro, filtro, onAbrir, onEstado, onPaises, onAjustes, onCentrarEnMi }: Props) {
  const [rubro, setRubroEstado] = useState<Rubro | 'todo'>(rubroInicial ?? 'todo');
  const [tipo, setTipo] = useState<Tipo | 'todos'>('todos');
  const [extras, setExtras] = useState({ piscina: false, mar: false, todo: false });
  const [ocasion, setOcasion] = useState<Ocasion | null>(null);
  const setRubro = (r: Rubro | 'todo') => { setRubroEstado(r); setTipo('todos'); setSel(undefined); setExtras({ piscina: false, mar: false, todo: false }); };
  const [soloQuiero, setSoloQuiero] = useState(false);
  const [soloFiltro, setSoloFiltro] = useState(false);
  const [vista, setVista] = useState<'mapa' | 'lista'>('mapa');
  const [sel, setSel] = useState<string>();
  const [volar, setVolar] = useState(0);
  const [verTodos, setVerTodos] = useState(false);

  const visibles = useMemo(() => lugares
    .filter((l) => l.cerrado !== 'permanente')
    .filter((l) => rubro === 'todo' || rubroDe(l.tipo) === rubro)
    .filter((l) => tipo === 'todos' || l.tipo === tipo)
    .filter((l) => !extras.piscina || l.hospedaje?.piscina === 'si')
    .filter((l) => !extras.mar || l.hospedaje?.mar === 'si')
    .filter((l) => !extras.todo || l.hospedaje?.comida === 'todo')
    .filter((l) => !ocasion || l.ocasiones?.includes(ocasion))
    .filter((l) => !soloQuiero || l.estado === 'quiero')
    .filter((l) => !soloFiltro || pasaFiltro(l, filtro) === true)
    .map((l) => ({ l, d: distanciaKm(centro, l) }))
    .sort((a, b) => a.d - b.d), [lugares, rubro, tipo, extras, ocasion, soloQuiero, soloFiltro, filtro, centro]);

  const presentes = useMemo(() => new Set(lugares.map((l) => l.tipo)), [lugares]);
  const destacado = (sel && visibles.find((x) => x.l.id === sel)?.l) || visibles.find((x) => !x.l.cerrado)?.l;
  const lista = verTodos ? visibles : visibles.slice(0, 15);

  const chips = (
    <div className="chips" role="group" aria-label="Tipo de lugar">
      <button className="chip" aria-pressed={tipo === 'todos'} onClick={() => setTipo('todos')}>Todos</button>
      {OCASIONES.filter((o) => lugares.some((l) => l.ocasiones?.includes(o.id))).map((o) => (
        <button key={o.id} className="chip" aria-pressed={ocasion === o.id} onClick={() => setOcasion((x) => (x === o.id ? null : o.id))}>{o.corto}</button>
      ))}
      {(rubro === 'comer' ? TIPOS : rubro === 'dormir' ? TIPOS_DORMIR : rubro === 'hacer' ? TIPOS_HACER : rubro === 'iglesia' ? TIPOS_IGLESIA : [...TIPOS, ...TIPOS_DORMIR, ...TIPOS_HACER, ...TIPOS_IGLESIA]).filter((t) => presentes.has(t.id)).map((t) => (
        <button key={t.id} className="chip" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}><IconoTipo tipo={t.id} size={24} />{t.corto}</button>
      ))}
      {rubro === 'dormir' && <>
        <button className="chip" aria-pressed={extras.piscina} onClick={() => setExtras((x) => ({ ...x, piscina: !x.piscina }))}>Piscina</button>
        <button className="chip" aria-pressed={extras.mar} onClick={() => setExtras((x) => ({ ...x, mar: !x.mar }))}>Cerca al mar</button>
        <button className="chip" aria-pressed={extras.todo} onClick={() => setExtras((x) => ({ ...x, todo: !x.todo }))}>Todo incluido</button>
      </>}
      <button className="chip" aria-pressed={soloQuiero} onClick={() => setSoloQuiero((v) => !v)}>Por visitar</button>
      <button className="chip" aria-pressed={soloFiltro} onClick={() => setSoloFiltro((v) => !v)}>{String(filtro.minEstrellas).replace('.', ',')}★ · {filtro.minResenas}+</button>
    </div>
  );
  const rubros = (
    <div className="rubros" role="group" aria-label="Qué buscas">
      <button aria-pressed={rubro === 'todo'} onClick={() => setRubro('todo')}>Todo</button>
      <button aria-pressed={rubro === 'comer'} onClick={() => setRubro('comer')}>Comer</button>
      <button aria-pressed={rubro === 'dormir'} onClick={() => setRubro('dormir')}>Dormir</button>
      <button aria-pressed={rubro === 'hacer'} onClick={() => setRubro('hacer')}>Hacer</button>
      <button aria-pressed={rubro === 'iglesia'} onClick={() => setRubro('iglesia')}>Iglesia</button>
    </div>
  );
  const vacio = rubro === 'dormir'
    ? 'Aún no tienes hospedajes con estos filtros. Toca + y escribe el nombre del hotel, glamping o cabaña, o compártelo desde TikTok.'
    : 'No hay lugares con estos filtros.';
  const barra = (
    <div className="between">
      <button className="pill" onClick={onPaises}><span className="dot"><IcFlecha size={15} /></span>{nombreCentro}<IcAbajo /></button>
      <div className="row">
        {vista === 'lista' && <LogoKm0 size={24} />}
        <button className="iconbtn" aria-label="Ajustes" onClick={onAjustes}><IcAjustes /></button>
      </div>
    </div>
  );

  if (vista === 'mapa') {
    return (
      <>
        <Mapa encuadre={encuadre} lugares={visibles.map((x) => x.l)} centro={centro} yo={yo} oscuro={oscuro} seleccionado={destacado?.id} onElegir={setSel} volarA={volar} />
        <div className="mapa-top">{barra}{rubros}{chips}</div>
        <div className="mapa-sheet">
          <div className="mapa-fab">
            <button className="iconbtn" aria-label="Centrar en mi ubicación" style={{ color: '#2F6BFF' }} onClick={() => { setSel(undefined); onCentrarEnMi(); setVolar((v) => v + 1); }}><IcFlecha /></button>
            <button className="iconbtn" aria-label="Ver como lista" onClick={() => setVista('lista')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg>
            </button>
          </div>
          {destacado
            ? <TarjetaCercano l={destacado} centro={centro} titulo={sel ? 'Elegido' : 'Más cercano'} onAbrir={() => onAbrir(destacado.id)} onEstado={() => onEstado(destacado.id)} />
            : <div className="card aviso">{vacio}</div>}
        </div>
      </>
    );
  }

  return (
    <>
      {barra}
      <div>
        <h1 className="h1">{rubro === 'dormir' ? <>Dónde<br />dormir</> : rubro === 'comer' ? <>Dónde<br />comer</> : <>Tus sitios,<br />a tu alrededor</>}<span className="dot">.</span></h1>
        <div className="sub num">{visibles.filter((x) => x.d <= 15).length} guardados en 15&nbsp;km · {visibles.filter((x) => x.d <= 15 && x.l.estado === 'quiero').length} por visitar</div>
      </div>
      {rubros}
      {chips}
      <button className="btn pr" onClick={() => setVista('mapa')}>Ver en el mapa</button>
      {visibles.length === 0 && <div className="card aviso">{vacio}</div>}
      <div className="list">
        {lista.map(({ l }) => <FilaLugar key={l.id} l={l} centro={centro} onAbrir={onAbrir} />)}
      </div>
      {!verTodos && visibles.length > lista.length && <button className="btn ghost" onClick={() => setVerTodos(true)}>Ver los {visibles.length}</button>}
    </>
  );
}
