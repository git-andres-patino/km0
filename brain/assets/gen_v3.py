#!/usr/bin/env python3
# v3 de km0: sección "Dormir" (hoteles, ecohoteles, glamping, cabañas, resorts).
# Reutiliza estilos, íconos y helpers de gen_v2.py (sin ejecutar su parte que escribe archivos).
import json, sys, os
OUT = sys.argv[1]
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen_v2.py')).read().split("archivos = {")[0]
_argv = sys.argv; sys.argv = [_argv[0], OUT]; exec(_src); sys.argv = _argv

# ---------- Tipos de hospedaje: color propio (tintas de los sellos) + ícono animado ----------
TIPOS_H = {
 'hotel':    ('Hotel', '#3B4A8C', '#9AA8F0', 'Ventanas que se encienden'),
 'ecohotel': ('Ecohotel', '#3E7A66', '#8DCFB4', 'Hoja que se mece en el techo'),
 'glamping': ('Glamping', '#5B4E9A', '#B9AEF2', 'Estrellas que titilan sobre el domo'),
 'cabana':   ('Cabaña', '#8A5A2B', '#E2B07E', 'Humo de la chimenea'),
 'resort':   ('Resort', '#2F6F8F', '#8CCBE8', 'Olas que van y vienen'),
}
ICO_H = {
 'hotel': ('<rect x="10" y="8" width="20" height="27" rx="2" fill="{c}"/><path d="M7 35h26" stroke="{c}" stroke-width="2.4" stroke-linecap="round"/>'
   '<rect class="ventana v1" x="13.5" y="12" width="4" height="4" rx="1" fill="{l}"/><rect class="ventana v2" x="22.5" y="12" width="4" height="4" rx="1" fill="{l}"/>'
   '<rect class="ventana v3" x="13.5" y="19" width="4" height="4" rx="1" fill="{l}"/><rect class="ventana v1" x="22.5" y="19" width="4" height="4" rx="1" fill="{l}"/>'
   '<rect x="17.5" y="27" width="5" height="8" rx="1" fill="{l}"/>'),
 'ecohotel': ('<path d="M7 21l13-10 13 10" stroke="{c}" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
   '<rect x="10" y="20" width="20" height="14" rx="2" fill="{c}"/><rect x="17.5" y="26" width="5" height="8" rx="1" fill="{l}"/>'
   '<g class="hoja"><path d="M25 13c0-6 5-8 9-8c0 5-3 9-9 8z" fill="{v}"/><path d="M25 13c2-2 4-4 7-6" stroke="{l}" stroke-width="1.2" fill="none"/></g>'),
 'glamping': ('<path d="M6 34c0-12 6-20 14-20s14 8 14 20z" fill="{c}"/><path d="M20 14v20M11 22c6 2 12 2 18 0" stroke="{l}" stroke-width="1.2" fill="none" opacity=".7"/>'
   '<path d="M17 34c0-4 1.5-7 3-7s3 3 3 7z" fill="{l}"/>'
   '<path class="estrella e1" d="M8 7l1 2.2 2.2 1-2.2 1L8 13.4l-1-2.2-2.2-1 2.2-1z" fill="{s}"/>'
   '<path class="estrella e2" d="M31 5l.8 1.7 1.7.8-1.7.8L31 10l-.8-1.7-1.7-.8 1.7-.8z" fill="{s}"/>'
   '<circle class="estrella e3" cx="25" cy="10" r="1.1" fill="{s}"/>'),
 'cabana': ('<path class="humo h1" d="M28 10c-2-2 2-3 0-6" stroke="{s}" stroke-width="2" fill="none" stroke-linecap="round"/>'
   '<path class="humo h2" d="M28 10c-2-2 2-3 0-6" stroke="{s}" stroke-width="2" fill="none" stroke-linecap="round"/>'
   '<rect x="26" y="11" width="4" height="9" fill="{c}"/><path d="M5 23l15-12 15 12" fill="{c}"/>'
   '<rect x="9" y="22" width="22" height="13" fill="{c}"/><path d="M9 26h22M9 30h22" stroke="{l}" stroke-width="1" opacity=".55"/>'
   '<rect x="17" y="27" width="6" height="8" rx="1" fill="{l}"/>'),
 'resort': ('<circle cx="30" cy="9" r="4" fill="{s}"/>'
   '<path d="M16 34c0-8 1-14 3-19" stroke="{c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
   '<path d="M19 15c-3-4-8-4-11-2c4 0 7 1 11 2zM19 15c2-5 7-6 10-5c-4 1-7 3-10 5zM19 15c-1 0-6 2-7 7c3-3 5-5 7-7zM19 15c2 1 6 4 6 8c-2-3-4-6-6-8z" fill="{c}"/>'
   '<g class="ola"><path d="M2 31c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0 5-2 8 0" stroke="{l}" stroke-width="2" fill="none" stroke-linecap="round"/>'
   '<path d="M2 36c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0 5-2 8 0" stroke="{c}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/></g>'),
}
ANIM_H = """
.ventana{animation:ventana 3s ease-in-out infinite}.v2{animation-delay:1s}.v3{animation-delay:2s}
@keyframes ventana{0%,100%{opacity:1}45%{opacity:.25}55%{opacity:1}}
.hoja{transform-box:fill-box;transform-origin:0% 100%;animation:hoja 2.6s ease-in-out infinite alternate}@keyframes hoja{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
.estrella{animation:titila 2s ease-in-out infinite}.e2{animation-delay:.7s}.e3{animation-delay:1.3s}@keyframes titila{0%,100%{opacity:1}50%{opacity:.15}}
.ola{animation:ola 2.4s ease-in-out infinite alternate}@keyframes ola{from{transform:translateX(-3px)}to{transform:translateX(3px)}}
@media (prefers-reduced-motion: reduce){.ventana,.hoja,.estrella,.ola{animation:none;opacity:1}}
"""

def ico_h(k, size=40, oscuro=False):
    nom, c, cl, _ = TIPOS_H[k]
    # c = figura (color del tipo), l = recortes (color del fondo), s = brillo (sol, estrellas, humo), v = hoja
    col, luz, sol, hoja = (cl, '#10131C', '#FFE9A8', '#8DCFB4') if oscuro else (c, '#FFFFFF', '#E8A33A', '#5FAF8C')
    return f'<svg width="{size}" height="{size}" viewBox="0 0 40 40" aria-hidden="true">' + ICO_H[k].format(c=col, l=luz, s=sol, v=hoja) + '</svg>'

def doc3(title, body, w, h):
    return doc(title, body, w, h, ANIM_H)

T = T_OSCURO
def chip(txt, on=False, ico=''):
    if on: return f'<span style="flex:none;height:34px;padding:0 13px;border-radius:17px;background:{T["pr"]};color:{T["onpr"]};font-size:13px;font-weight:700;display:flex;align-items:center;gap:5px">{ico}{txt}</span>'
    return f'<span style="flex:none;height:34px;padding:0 12px 0 {"6px" if ico else "12px"};border-radius:17px;background:{T["sf"]};border:1px solid {T["ln"]};font-size:13px;display:flex;align-items:center;gap:5px">{ico}{txt}</span>'

# Íconos de características (trazo simple, 18px)
def ic(path, c='currentColor', s=18):
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg>'
P_PISCINA = '<path d="M2 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M2 14c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M7 12V5a2 2 0 0 1 4 0M15 12V5a2 2 0 0 1 4 0M7 8h8"/>'
P_MAR = '<path d="M2 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><circle cx="17" cy="7" r="3"/>'
P_COMIDA = '<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>'
P_ESTRELLA = '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'
P_WIFI = '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0"/><circle cx="12" cy="19.5" r=".8"/>'
P_SPA = '<path d="M12 20c-4 0-8-3-8-8 3 0 6 1 8 4 2-3 5-4 8-4 0 5-4 8-8 8zM12 16c-2-3-2-7 0-11 2 4 2 8 0 11z"/>'
P_JACUZZI = '<path d="M3 13h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM7 10c0-2 2-2 2-4M12 10c0-2 2-2 2-4M17 10c0-2 2-2 2-4"/>'
P_MASCOTA = '<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5-2 3-4 3-4 0-4-3z"/>'
P_FOGATA = '<path d="M12 3c3 3 4 6 2 9 2 0 3-1 3-3 2 3 1 8-5 8s-7-5-5-8c0 2 1 3 2 3-1-3 0-6 3-9zM4 21l16-3M20 21L4 18"/>'
P_VISTA = '<path d="M3 18l6-8 4 5 3-3 5 6z"/><circle cx="17" cy="7" r="2"/>'
P_PARQ = '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/>'

def marcador_h(k, est='q', precio=''):
    nom, c, cl, _ = TIPOS_H[k]
    ring = cl
    badge = '' if est == 'q' else f'<span style="position:absolute;right:-5px;top:-5px;width:16px;height:16px;border-radius:8px;background:{SAGE};border:2px solid {T["mark"]};color:#1B2140;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center">✓</span>'
    tag = f'<span style="margin-top:3px;font-size:11px;font-weight:800;color:#10131C;background:{cl};padding:2px 7px;border-radius:8px">{precio}</span>' if precio else ''
    # casita: cuadrado redondeado (comer = círculo)
    return (f'<div style="position:relative;width:46px;height:46px;border-radius:14px;background:{T["mark"]};border:3px solid {ring};box-shadow:0 4px 12px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center">'
            + ico_h(k, 32, True) + badge + '</div>'
            + f'<div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid {ring};margin-top:-2px"></div>' + tag)

def nav():
    return f'''<nav aria-label="Principal" style="position:absolute;left:16px;right:16px;bottom:18px;height:60px;border-radius:30px;background:{T['nav']};border:1px solid {T['ln']};display:flex;align-items:center;justify-content:space-around;font-size:12px">
<span style="color:#FFFFFF;font-weight:700">Inicio</span><span style="color:{T['navoff']}">Pasaporte</span>
<span style="width:52px;height:52px;margin-top:-22px;border-radius:26px;background:{T['ac']};border:5px solid {T['bg']};display:flex;align-items:center;justify-content:center;color:#FFFFFF"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>
<span style="color:{T['navoff']}">Asistente</span><span style="color:{T['navoff']}">Países</span></nav>'''

def segmento(activo='dormir'):
    def s(k, txt):
        on = k == activo
        return f'<span style="flex:1;height:38px;border-radius:19px;{"background:"+T["pr"]+";color:"+T["onpr"]+";font-weight:800" if on else "color:"+T["mu"]+";font-weight:600"};display:flex;align-items:center;justify-content:center;gap:6px;font-size:14px">{txt}</span>'
    return f'<div role="tablist" aria-label="Qué buscas" style="display:flex;gap:4px;padding:4px;border-radius:23px;background:{T["sf"]};border:1px solid {T["ln"]};box-shadow:0 6px 18px rgba(0,0,0,.18)">{s("comer","Comer")}{s("dormir","Dormir")}{s("hacer","Hacer · pronto")}</div>'

def badge_tipo(k, grande=False):
    nom, c, cl, _ = TIPOS_H[k]
    return f'<span style="display:inline-flex;align-items:center;gap:5px;height:{30 if grande else 26}px;padding:0 10px 0 4px;border-radius:9px;background:{cl}22;border:1px solid {cl}66;color:{cl};font-size:{13 if grande else 12}px;font-weight:800;letter-spacing:.3px">{ico_h(k, 22 if grande else 20, True)}{nom.upper()}</span>'

def rasgo(path, txt, color=None, fuerte=False):
    col = color or T['tx']
    return f'<span style="display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border-radius:8px;background:{T["bg"]};border:1px solid {T["ln"]};font-size:12px;font-weight:{700 if fuerte else 500};color:{col}">{ic(path, col, 15)}{txt}</span>'

# ---------- 1. Hoja de íconos de hospedaje ----------
def hoja_h():
    cards = ''
    for k, (nom, c, cl, anim) in TIPOS_H.items():
        cards += f'''<div style="background:#FFFFFF;border:1px solid #DCDFD6;border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;gap:10px">
<div style="width:86px;height:86px;border-radius:22px;background:#F1F2EE;display:flex;align-items:center;justify-content:center">{ico_h(k, 68)}</div>
<div style="width:86px;height:86px;border-radius:22px;background:#10131C;display:flex;align-items:center;justify-content:center">{ico_h(k, 68, True)}</div></div>
<div style="display:flex;align-items:center;gap:8px"><span style="width:14px;height:14px;border-radius:4px;background:{c}"></span><span style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:20px">{nom}</span></div>
<div style="font-size:13px;color:#5D6475;line-height:1.4">{anim}</div></div>'''
    comer = f'''<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:52px;height:52px;border-radius:26px;background:#fff;border:3px solid {CORAL};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(27,33,64,.18)">{icono('cafe', 36)}</div><span style="font-size:12px;font-weight:700">Comer · círculo</span></div>'''
    dormir = ''.join(f'''<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:52px;height:52px;border-radius:15px;background:#fff;border:3px solid {TIPOS_H[k][1]};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(27,33,64,.18)">{ico_h(k, 36)}</div><span style="font-size:12px;font-weight:700">{TIPOS_H[k][0]}</span></div>''' for k in TIPOS_H)
    body = f'''<div style="width:1440px;height:700px;box-sizing:border-box;background:#F1F2EE;color:#1B2140;font-family:'DM Sans',sans-serif;padding:44px 48px;display:flex;flex-direction:column;gap:24px">
<div style="display:flex;justify-content:space-between;align-items:flex-end">
<h1 style="margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:42px;letter-spacing:-1px">Dormir: 5 tipos que se distinguen de un vistazo</h1>
<div style="font-size:15px;color:#5D6475;max-width:420px;text-align:right">Cada tipo tiene su color (las mismas tintas de los sellos) y su ícono animado.</div></div>
<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px">{cards}</div>
<div style="display:flex;align-items:center;gap:26px;background:#FFFFFF;border:1px solid #DCDFD6;border-radius:22px;padding:18px 24px">
<div style="font-weight:700;font-size:15px;max-width:360px;line-height:1.4">En el mapa, <span style="color:{CORAL}">comer va en círculo</span> y <span style="color:#3B4A8C">dormir va en "casita"</span> (cuadrado redondeado) con el color del tipo.</div>
{comer}<div style="width:1px;height:60px;background:#DCDFD6"></div>{dormir}</div>
</div>'''
    return doc3('Íconos de hospedaje', body, 1440, 700)

# ---------- 2. Mapa en modo Dormir ----------
PINES_H = [('glamping', 'q', '$ 380 mil', 60, 236), ('cabana', 'q', '$ 210 mil', 250, 214), ('ecohotel', 'f', '$ 290 mil', 150, 330),
           ('hotel', 'q', '$ 450 mil', 290, 352), ('resort', 'q', 'Todo incl.', 40, 440), ('glamping', 'q', '', 228, 470)]
def mapa_h():
    pines = ''.join(f'<button aria-label="{TIPOS_H[k][0]}" style="position:absolute;left:{x}px;top:{y}px;background:none;border:0;padding:0;display:flex;flex-direction:column;align-items:center">{marcador_h(k, e, p)}</button>' for k, e, p, x, y in PINES_H)
    svg = f'''<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;inset:0">
<rect width="390" height="844" fill="{T['tierra']}"/>
<path d="M-20 560 C 80 520, 170 620, 260 575 S 380 520, 420 540 L 420 860 L -20 860 Z" fill="{T['agua']}"/>
<path d="M-20 560 C 80 520, 170 620, 260 575 S 380 520, 420 540" fill="none" stroke="#2A3B55" stroke-width="10" opacity=".5"/>
<circle cx="300" cy="150" r="70" fill="{T['parque']}"/><circle cx="70" cy="330" r="55" fill="{T['parque']}"/><rect x="170" y="390" width="120" height="70" rx="30" fill="{T['parque']}"/>
<g fill="none" stroke-linecap="round"><path d="M-10 280 C 100 300, 260 230, 400 260" stroke="{T['calle']}" stroke-width="12"/>
<path d="M130 -10 C 150 200, 110 380, 170 560" stroke="{T['calle']}" stroke-width="12"/><path d="M-10 430 L 400 400" stroke="{T['calle2']}" stroke-width="7"/></g>
<text x="250" y="640" fill="#5E7BA6" font-family="DM Sans" font-size="11" font-weight="700" letter-spacing="3">MAR CARIBE</text></svg>'''
    card = f'''<div style="display:flex;gap:12px;background:{T['sf']};border:1px solid {T['ln']};border-radius:20px;padding:10px">
<div data-picture-slot style="width:78px;height:96px;flex:none;border-radius:14px;background:{T['ln']};color:{T['mu']};font-size:10px;display:flex;align-items:center;justify-content:center;text-align:center">Foto del glamping</div>
<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:5px">
<div>{badge_tipo('glamping')}</div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:17px;line-height:1.1">[Glamping frente al mar]</div>
<div style="font-size:12px;color:{T['mu']}">4,8 ★ · 612 reseñas · <span style="color:{T['tx']};font-weight:800">$ 380.000</span>/noche</div>
<div style="display:flex;gap:5px;flex-wrap:wrap">{rasgo(P_PISCINA,'Piscina','#8CCBE8',True)}{rasgo(P_MAR,'Mar a 3 min','#8CCBE8',True)}</div></div></div>'''
    body = f'''<div style="width:390px;height:844px;position:relative;overflow:hidden;background:{T['tierra']};color:{T['tx']};font-family:'DM Sans',sans-serif">
{svg}{pines}
<div aria-hidden="true" style="position:absolute;left:96px;top:390px;width:18px;height:18px;border-radius:9px;background:#2F6BFF;border:3px solid #FFFFFF;box-shadow:0 0 0 12px rgba(47,107,255,.18)"></div>
<div style="position:absolute;left:16px;right:16px;top:52px;display:flex;flex-direction:column;gap:9px">
{segmento('dormir')}
<div style="display:flex;gap:7px;overflow:hidden">{chip('Todos', True)}{chip('Glamping', False, ico_h('glamping', 22, True))}{chip('Cabañas', False, ico_h('cabana', 22, True))}{chip('Ecohotel', False, ico_h('ecohotel', 22, True))}</div>
<div style="display:flex;gap:7px;overflow:hidden">{chip('Piscina', False, ic(P_PISCINA, '#8CCBE8', 16))}{chip('Cerca al mar', False, ic(P_MAR, '#8CCBE8', 16))}{chip('Todo incluido', False, ic(P_COMIDA, '#E2B07E', 16))}</div>
</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:250px;background:{T['bg']};border-radius:28px 28px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.3);padding:10px 16px 0;box-sizing:border-box;display:flex;flex-direction:column;gap:10px">
<div style="width:40px;height:5px;border-radius:3px;background:{T['ln']};align-self:center"></div>{card}</div>
{nav()}</div>'''
    return doc3('Mapa · Dormir', body, 390, 844)

# ---------- 3. Lista de hospedajes ----------
LISTA = [('glamping', '[Glamping frente al mar]', 'Santa Marta · 2,1 km', '4,8', '612', '$ 380.000', [(P_PISCINA,'Piscina','#8CCBE8'),(P_MAR,'Mar a 3 min','#8CCBE8'),(P_COMIDA,'Desayuno incl.','#E2B07E')], 'hace 3 días'),
         ('resort', '[Resort todo incluido]', 'Barú · 38 km', '4,6', '3.204', '$ 1.150.000', [(P_COMIDA,'Todo incluido','#E2B07E'),(P_PISCINA,'3 piscinas','#8CCBE8'),(P_MAR,'Playa propia','#8CCBE8')], 'hace 1 semana'),
         ('cabana', '[Cabañas en la montaña]', 'Guatapé · 64 km', '4,9', '288', '$ 210.000', [(P_JACUZZI,'Jacuzzi','#B9AEF2'),(P_FOGATA,'Fogata','#E2B07E'),(P_MASCOTA,'Mascotas','#8DCFB4')], 'hace 8 meses'),
         ('ecohotel', '[Ecohotel en el bosque]', 'Jardín · 120 km', '4,7', '451', 'Sin dato', [(P_SPA,'Spa','#8DCFB4'),(P_VISTA,'Vista','#8DCFB4')], ''),
         ('hotel', '[Hotel boutique]', 'El Poblado · 900 m', '4,5', '1.870', '$ 450.000', [(P_PISCINA,'Piscina','#8CCBE8'),(P_WIFI,'Wifi','#9AA8F0')], 'hoy')]
def lista_h():
    filas = ''
    for k, nom, donde, cal, res, precio, rs, cuando in LISTA:
        cl = TIPOS_H[k][2]
        viejo = '8 meses' in cuando
        nota = (f'<span style="font-size:11px;color:{"#F07155" if viejo else T["mu"]};font-weight:{700 if viejo else 400}">Precio consultado {cuando}{" · actualízalo" if viejo else ""}</span>' if cuando else f'<span style="font-size:11px;color:{T["mu"]}">Sin precio publicado · toca para buscarlo</span>')
        filas += f'''<div style="display:flex;gap:12px;background:{T['sf']};border:1px solid {T['ln']};border-left:4px solid {cl};border-radius:18px;padding:10px">
<div data-picture-slot style="width:84px;height:110px;flex:none;border-radius:12px;background:{T['ln']};color:{T['mu']};font-size:10px;display:flex;align-items:center;justify-content:center;text-align:center">Foto</div>
<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
<div style="display:flex;justify-content:space-between;align-items:center">{badge_tipo(k)}<span style="font-size:12px;color:{T['mu']};font-weight:700">{cal} ★</span></div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:16px;line-height:1.1">{nom}</div>
<div style="font-size:12px;color:{T['mu']}">{donde} · {res} reseñas</div>
<div style="display:flex;gap:4px;flex-wrap:wrap">{''.join(rasgo(p, t, c) for p, t, c in rs)}</div>
<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:2px"><span style="font-size:15px;font-weight:800">{precio}<span style="font-size:11px;font-weight:500;color:{T['mu']}">{"" if precio == "Sin dato" else " /noche"}</span></span></div>{nota}</div></div>'''
    body = f'''<div style="width:390px;min-height:1290px;box-sizing:border-box;background:{T['bg']};color:{T['tx']};font-family:'DM Sans',sans-serif;padding:52px 16px 100px;display:flex;flex-direction:column;gap:12px;position:relative">
{segmento('dormir')}
<div style="margin-top:6px"><div style="font-size:12px;font-weight:700;letter-spacing:1.4px;color:{T['mu']}">TUS HOSPEDAJES · 5</div>
<h1 style="margin:4px 0 0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:32px;line-height:1;letter-spacing:-.5px">Dónde dormir<span style="color:{T['ac']}">.</span></h1></div>
<div style="display:flex;gap:7px;overflow:hidden">{chip('Todos', True)}{chip('Hotel', False, ico_h('hotel', 22, True))}{chip('Resort', False, ico_h('resort', 22, True))}{chip('Glamping', False, ico_h('glamping', 22, True))}</div>
<div style="display:flex;gap:7px;overflow:hidden">{chip('Piscina', False, ic(P_PISCINA, '#8CCBE8', 16))}{chip('Cerca al mar', False, ic(P_MAR, '#8CCBE8', 16))}{chip('Hasta $ 400 mil', False)}</div>
{filas}
{nav()}</div>'''
    return doc3('Lista · Dónde dormir', body, 390, 1290)

# ---------- 4. Ficha de hospedaje ----------
def dato(path, color, titulo, valor, sub):
    return f'''<div style="background:{T['sf']};border:1px solid {T['ln']};border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:6px">
<span style="width:34px;height:34px;border-radius:10px;background:{color}22;display:flex;align-items:center;justify-content:center">{ic(path, color, 19)}</span>
<span style="font-size:11px;font-weight:700;letter-spacing:1px;color:{T['mu']}">{titulo}</span>
<span style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:17px;line-height:1.1">{valor}</span>
<span style="font-size:12px;color:{T['mu']};line-height:1.35">{sub}</span></div>'''
def ficha_h():
    ofrece = ''.join(rasgo(p, t, c) for p, t, c in [(P_JACUZZI,'Jacuzzi','#B9AEF2'),(P_SPA,'Spa','#8DCFB4'),(P_WIFI,'Wifi','#9AA8F0'),(P_MASCOTA,'Pet friendly','#8DCFB4'),(P_FOGATA,'Fogata','#E2B07E'),(P_VISTA,'Vista al mar','#8CCBE8'),(P_PARQ,'Parqueadero','#9AA8F0')])
    fotos = ''.join(f'<div data-picture-slot style="width:74px;height:74px;flex:none;border-radius:14px;background:{T["ln"]};color:{T["mu"]};font-size:10px;display:flex;align-items:center;justify-content:center">{n}</div>' for n in ['Domo', 'Piscina', 'Playa', 'Desayuno'])
    cl = TIPOS_H['glamping'][2]
    body = f'''<div style="width:390px;min-height:1500px;box-sizing:border-box;background:{T['bg']};color:{T['tx']};font-family:'DM Sans',sans-serif;display:flex;flex-direction:column">
<div style="position:relative">
<div data-picture-slot style="width:100%;height:290px;background:{T['ln']};color:{T['mu']};font-size:13px;display:flex;align-items:center;justify-content:center">Foto principal del glamping</div>
<button aria-label="Cerrar" style="position:absolute;left:16px;top:54px;width:44px;height:44px;border-radius:22px;border:0;background:rgba(16,19,28,.75);color:#fff;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<div style="position:absolute;left:16px;bottom:-26px;width:58px;height:58px;border-radius:17px;background:{T['mark']};border:3px solid {cl};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.3)">{ico_h('glamping', 42, True)}</div></div>
<div style="padding:38px 18px 28px;display:flex;flex-direction:column;gap:14px">
<div>{badge_tipo('glamping', True)}
<h1 style="margin:8px 0 0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:29px;line-height:1.05">[Glamping frente al mar]</h1>
<div style="margin-top:6px;font-size:14px;color:{T['mu']}">Santa Marta · 2,1 km · <span style="color:{T['tx']};font-weight:700">4,8 ★</span> · 612 reseñas</div></div>
<div style="background:{T['sf']};border:1px solid {T['ln']};border-radius:20px;padding:16px;display:flex;justify-content:space-between;align-items:center;gap:10px">
<div><div style="font-size:11px;font-weight:700;letter-spacing:1px;color:{T['mu']}">PRECIO POR NOCHE · APROX.</div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:28px;line-height:1.1;white-space:nowrap">$&nbsp;380.000</div>
<div style="font-size:13px;font-weight:600;color:{T['tx']}">COP por noche · 2 personas</div>
<div style="font-size:12px;color:{T['mu']}">Consultado hace 3 días · puede variar por fecha</div></div>
<span style="flex:none;height:40px;padding:0 12px;border-radius:12px;border:1px solid {T['ln']};font-size:13px;font-weight:700;display:flex;align-items:center">Ver precios</span></div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:19px;margin-top:2px">Lo importante</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
{dato(P_PISCINA, '#8CCBE8', 'PISCINA', 'Sí, infinita', 'Abierta de 7 a. m. a 9 p. m.')}
{dato(P_MAR, '#8CCBE8', 'MAR', 'A 300 m', '3 min caminando · playa pública')}
{dato(P_COMIDA, '#E2B07E', 'COMIDA', 'Desayuno incluido', 'Todo incluido: +$&nbsp;120.000 por persona')}
{dato(P_ESTRELLA, '#FFD36E', 'CALIFICACIÓN', '4,8 de 5', '612 reseñas en Google · pasa tu filtro')}
</div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:19px;margin-top:2px">Qué ofrece</div>
<div style="display:flex;flex-wrap:wrap;gap:6px">{ofrece}</div>
<div style="display:flex;gap:8px;overflow:hidden">{fotos}</div>
<div style="display:flex;gap:10px;align-items:flex-start;background:{T['sf']};border:1px dashed {T['ln']};border-radius:16px;padding:12px">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="{T['ac']}" stroke-width="2" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:1px"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>
<div style="font-size:12px;line-height:1.45;color:{T['mu']}"><strong style="color:{T['tx']}">Calificación, fotos y ubicación: Google.</strong> Piscina, mar, comida y precio: Gemini los busca en la web y en las reseñas. Guardado con fecha; a los 6 meses se marca en rojo. Confírmalo antes de reservar.</div></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
<span style="height:48px;border-radius:14px;border:1px solid {T['ln']};font-weight:700;display:flex;align-items:center;justify-content:center">Ver en Maps</span>
<span style="height:48px;border-radius:14px;background:{T['pr']};color:{T['onpr']};font-weight:700;display:flex;align-items:center;justify-content:center">Cómo llegar</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;background:{T['sf']};border:1px solid {T['ln']};border-radius:14px;padding:4px;gap:4px">
<span style="height:40px;border-radius:10px;background:#3A2420;color:#F4A08C;font-weight:700;display:flex;align-items:center;justify-content:center">Quiero ir</span>
<span style="height:40px;border-radius:10px;color:{T['mu']};font-weight:600;display:flex;align-items:center;justify-content:center">✓ Ya fui</span></div>
</div></div>'''
    return doc3('Ficha de hospedaje', body, 390, 1500)

# ---------- 5. Agregar: detecta el tipo ----------
def agregar_h():
    body = f'''<div style="width:390px;height:844px;box-sizing:border-box;background:{T['bg']};color:{T['tx']};font-family:'DM Sans',sans-serif;padding:54px 18px 24px;display:flex;flex-direction:column;gap:14px">
<div style="font-size:12px;font-weight:700;letter-spacing:1.6px;color:{T['mu']}">COMPARTIDO DESDE TIKTOK</div>
<h1 style="margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:30px;line-height:1.05">Encontré 2 lugares para dormir<span style="color:{T['ac']}">.</span></h1>
<div style="font-size:13px;color:{T['mu']}">Gemini leyó el video y detectó el tipo de cada uno.</div>
{''.join(f"""<div style="background:{T['sf']};border:1px solid {T['ln']};border-left:4px solid {TIPOS_H[k][2]};border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:7px">
<div style="display:flex;justify-content:space-between;align-items:center">{badge_tipo(k)}<span style="width:26px;height:26px;border-radius:8px;background:{T['pr']};color:{T['onpr']};font-weight:900;display:flex;align-items:center;justify-content:center">✓</span></div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:17px">{n}</div>
<div style="font-size:12px;color:{T['mu']}">{d}</div>
<div style="display:flex;gap:5px;flex-wrap:wrap">{''.join(rasgo(p, t, c) for p, t, c in rs)}</div></div>""" for k, n, d, rs in [
  ('glamping', '[Glamping frente al mar]', '4,8 ★ · 612 reseñas · Santa Marta, Colombia · ✓ pasa tu filtro', [(P_PISCINA,'Piscina','#8CCBE8'),(P_MAR,'Mar a 3 min','#8CCBE8'),(P_COMIDA,'Desayuno incl.','#E2B07E')]),
  ('cabana', '[Cabañas en la Sierra]', '4,9 ★ · 288 reseñas · Minca, Colombia · ✓ pasa tu filtro', [(P_JACUZZI,'Jacuzzi','#B9AEF2'),(P_VISTA,'Vista','#8DCFB4')])])}
<div style="font-size:12px;color:{T['mu']};font-weight:700;letter-spacing:1px;margin-top:4px">GUARDAR EN</div>
<div style="display:flex;gap:7px">{chip('Viaje a Santa Marta', True)}{chip('Quiero ir')}{chip('+ Nueva lista')}</div>
<span style="margin-top:auto;height:54px;border-radius:16px;background:{T['ac']};color:#fff;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center">Guardar 2 lugares</span>
</div>'''
    return doc3('Agregar · detecta el tipo de hospedaje', body, 390, 844)

archivos = {
  'V3IconosDormir.dc.html': hoja_h(),
  'V3MapaDormir.dc.html': mapa_h(),
  'V3ListaDormir.dc.html': lista_h(),
  'V3FichaHospedaje.dc.html': ficha_h(),
  'V3AgregarDormir.dc.html': agregar_h(),
}
for n, c in archivos.items():
    open(os.path.join(OUT, n), 'w').write(c)
    print(n, len(c))

c = json.load(open(os.path.join(OUT, 'canvas.json')))
Y = 8752 + 940 + 1180 + 500   # debajo de la fila v2
pos = {'V3IconosDormir.dc.html': (0, Y, 1440, 700, 'Dormir · 5 tipos de hospedaje'),
       'V3MapaDormir.dc.html': (0, Y + 820, 390, 844, 'Mapa · Dormir'),
       'V3ListaDormir.dc.html': (470, Y + 820, 390, 1290, 'Lista · Dónde dormir'),
       'V3FichaHospedaje.dc.html': (940, Y + 820, 390, 1500, 'Ficha de hospedaje'),
       'V3AgregarDormir.dc.html': (1410, Y + 820, 390, 844, 'Agregar · detecta el tipo')}
for f, (x, y, w, h, t) in pos.items():
    c['boards'][f] = {'x': x, 'y': y, 'w': w, 'h': h, 'title': t}
    if f not in c['order']: c['order'].append(f)
c['notes']['v3'] = {'x': 0, 'y': Y - 300, 'text': 'v3 · Dormir: hoteles, ecohoteles, glamping, cabañas y resorts', 'kind': 'title1', 'maxW': 1800}
json.dump(c, open(os.path.join(OUT, 'canvas.json'), 'w'), ensure_ascii=False)
print('ok')
