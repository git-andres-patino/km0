#!/usr/bin/env python3
# Genera los artboards v2 de km0: íconos animados, mapa (claro/oscuro), ficha con fotos+menú, pasaporte con sellos variados.
import json, sys, os
OUT = sys.argv[1]

INK, CORAL, SAGE, MU = '#1B2140', '#E8573A', '#8DB8A5', '#5D6475'

# --- Íconos (viewBox 0 0 40 40). {i}=tinta, {a}=acento, {s}=salvia, {m}=gris ---
ICONOS = {
 'cafe': ('Café', 'Humo que sube de la taza',
  '<path class="humo h1" d="M15 15c-2-2 2-3 0-6" stroke="{a}" stroke-width="2" fill="none" stroke-linecap="round"/>'
  '<path class="humo h2" d="M19.5 15c-2-2 2-3 0-6" stroke="{a}" stroke-width="2" fill="none" stroke-linecap="round"/>'
  '<path class="humo h3" d="M24 15c-2-2 2-3 0-6" stroke="{a}" stroke-width="2" fill="none" stroke-linecap="round"/>'
  '<path d="M11 18h16v6a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z" fill="{i}"/>'
  '<path d="M27 20h1.5a3 3 0 0 1 0 6H27" stroke="{i}" stroke-width="2.2" fill="none"/>'
  '<path d="M9 33.5h22" stroke="{i}" stroke-width="2.2" stroke-linecap="round"/>'),
 'pescado': ('Pescado y mar', 'Pescado a la parrilla con llamitas',
  '<path d="M7 20c4-6 15-6 19 0c-4 6-15 6-19 0z" fill="{i}"/><path d="M25.5 20l6-5v10z" fill="{i}"/>'
  '<circle cx="11.5" cy="19" r="1.3" fill="{bg}"/><path d="M15 17.5c1 1.5 1 3.5 0 5M18.5 17c1 2 1 4 0 6" stroke="{bg}" stroke-width="1" fill="none"/>'
  '<path d="M7 27.5h26M7 30.5h26" stroke="{m}" stroke-width="1.6" stroke-linecap="round"/>'
  '<path class="llama l1" d="M13 37c-3.4-2.6-.4-6.6 2-9.5c1.4 3.2 4.4 4.6 2 9.5z" fill="{a}"/>'
  '<path class="llama l2" d="M19.5 37c-3.4-2.6-.4-6.6 2-9.5c1.4 3.2 4.4 4.6 2 9.5z" fill="{a}"/>'
  '<path class="llama l3" d="M26 37c-3.4-2.6-.4-6.6 2-9.5c1.4 3.2 4.4 4.6 2 9.5z" fill="{a}"/>'),
 'carne': ('Carnes y parrilla', 'Corte en la parrilla con llamitas',
  '<path d="M9 18c2-6 17-7 21-1c3 5-3 9-10 9c-6 0-12-3-11-8z" fill="{qt}"/>'
  '<path d="M12.5 17.5c3-2.5 11-3 15-.5" stroke="{qb}" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
  '<path d="M15 14.5l-2.5 8M20 13.8l-2.5 9M25 14.5l-2.5 8" stroke="{i}" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>'
  '<path d="M7 28.5h26M7 31.5h26" stroke="{m}" stroke-width="1.6" stroke-linecap="round"/>'
  '<path class="llama l1" d="M13 38c-3.4-2.6-.4-6.6 2-9.5c1.4 3.2 4.4 4.6 2 9.5z" fill="{a}"/>'
  '<path class="llama l2" d="M19.5 38c-3.4-2.6-.4-6.6 2-9.5c1.4 3.2 4.4 4.6 2 9.5z" fill="{a}"/>'
  '<path class="llama l3" d="M26 38c-3.4-2.6-.4-6.6 2-9.5c1.4 3.2 4.4 4.6 2 9.5z" fill="{a}"/>'),
 'mexicano': ('Mexicano', 'Taco que rebota',
  '<g class="rebota"><path d="M7 29a13 13 0 0 1 26 0z" fill="none" stroke="{i}" stroke-width="2.4" stroke-linejoin="round"/>'
  '<path d="M10 24c2-2 3 1 5-1s3 1 5-1 3 1 5-1 3 1 5 0" stroke="{s}" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
  '<circle cx="15" cy="21" r="1.8" fill="{a}"/><circle cx="21" cy="19.5" r="1.8" fill="{a}"/><circle cx="26" cy="21.5" r="1.8" fill="{a}"/></g>'
  '<path d="M9 33.5h22" stroke="{m}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>'),
 'italiano': ('Italiano y pizza', 'Queso que se estira',
  '<path d="M20 8l12 22H8z" fill="{i}"/><path d="M9.5 27.5h21" stroke="{qb}" stroke-width="3" stroke-linecap="round"/>'
  '<circle cx="19" cy="17" r="2.2" fill="{a}"/><circle cx="23" cy="23" r="2.2" fill="{a}"/><circle cx="16" cy="24" r="2" fill="{a}"/>'
  '<path class="gota" d="M14 30v4" stroke="{qb}" stroke-width="2.4" stroke-linecap="round"/>'),
 'brunch': ('Brunch y panadería', 'Miel que gotea sobre pancakes',
  '<rect x="9" y="22" width="22" height="4" rx="2" fill="{i}"/><rect x="10" y="26.5" width="20" height="4" rx="2" fill="{i}"/><rect x="11" y="31" width="18" height="4" rx="2" fill="{i}"/>'
  '<path d="M12 22c2-3 14-3 16 0" fill="{a}"/><rect x="17" y="15" width="6" height="4" rx="1" fill="{qb}" stroke="{i}" stroke-width="1"/>'
  '<path class="gota" d="M26 23v4" stroke="{a}" stroke-width="2.2" stroke-linecap="round"/>'),
 'helado': ('Heladería y postres', 'Helado que se derrite',
  '<path d="M14 21l6 15 6-15z" fill="{i}"/><path d="M16 24l6 4M17.5 29l4.5-3" stroke="{bg}" stroke-width="1" opacity=".6"/>'
  '<circle cx="20" cy="15" r="7" fill="{a}"/><circle cx="16" cy="18" r="3.5" fill="{a}"/><circle cx="24" cy="18" r="3.5" fill="{a}"/>'
  '<path class="gota" d="M25.5 21v4" stroke="{a}" stroke-width="2.2" stroke-linecap="round"/>'),
 'bar': ('Bar y rooftop', 'Burbujas que suben',
  '<path d="M10 11h20l-10 12z" fill="{s}"/><path d="M10 11h20l-10 12z" fill="none" stroke="{i}" stroke-width="2.2" stroke-linejoin="round"/>'
  '<path d="M20 23v9M15 33h10" stroke="{i}" stroke-width="2.2" stroke-linecap="round"/><circle cx="25" cy="9" r="2.5" fill="{a}"/>'
  '<circle class="burbuja b1" cx="17" cy="16" r="1" fill="{i}"/><circle class="burbuja b2" cx="21" cy="17" r="1" fill="{i}"/>'),
}

def icono(k, size=40, bg='#FFFFFF', i=INK, a=CORAL, s=SAGE, m=MU, qt='#A63A20', qb='#F8E6DF'):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 40 40" aria-hidden="true">' + ICONOS[k][2].format(i=i, a=a, s=s, m=m, bg=bg, qt=qt, qb=qb) + '</svg>'

ANIM = """
.humo{animation:humo 2.4s ease-in-out infinite;opacity:0}.h2{animation-delay:.6s}.h3{animation-delay:1.2s}
@keyframes humo{0%{opacity:0;transform:translateY(3px)}35%{opacity:1}100%{opacity:0;transform:translateY(-5px)}}
.llama{transform-box:fill-box;transform-origin:50% 100%;animation:llama .7s ease-in-out infinite alternate}.l2{animation-delay:.25s}.l3{animation-delay:.5s}
@keyframes llama{from{transform:scaleY(1)}to{transform:scaleY(.6) scaleX(1.1)}}
.rebota{animation:rebota 1.6s ease-in-out infinite}@keyframes rebota{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.gota{animation:gota 1.8s ease-in infinite}@keyframes gota{0%{opacity:0;transform:translateY(-2px)}30%{opacity:1}100%{opacity:0;transform:translateY(4px)}}
.burbuja{animation:burbuja 1.6s ease-out infinite}.b2{animation-delay:.8s}@keyframes burbuja{0%{opacity:0;transform:translateY(3px)}40%{opacity:1}100%{opacity:0;transform:translateY(-5px)}}
@media (prefers-reduced-motion: reduce){.humo,.llama,.rebota,.gota,.burbuja{animation:none;opacity:1}}
"""

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">'

def doc(title, body, w, h, extra_css=''):
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
body{{margin:0}}
{ANIM}{extra_css}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

# ---------- 1. Hoja de íconos ----------
def hoja():
    cards = ''
    for k, (nom, anim, _) in ICONOS.items():
        cards += f'''<div style="background:#FFFFFF;border:1px solid #DCDFD6;border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:14px;align-items:flex-start">
<div style="display:flex;gap:14px;align-items:center">
<div style="width:96px;height:96px;border-radius:24px;background:#F1F2EE;display:flex;align-items:center;justify-content:center">{icono(k, 76, bg='#F1F2EE')}</div>
<div style="width:96px;height:96px;border-radius:24px;background:#10131C;display:flex;align-items:center;justify-content:center">{icono(k, 76, bg='#10131C', i='#ECEEF4', a='#F07155', m='#A2A9BC', qt='#F4A08C', qb='#3A2420')}</div>
</div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:20px">{nom}</div>
<div style="font-size:13px;color:#5D6475;line-height:1.4">{anim}</div></div>'''
    marcadores = ''
    for k, est in [('cafe', 'q'), ('pescado', 'q'), ('carne', 'f'), ('bar', 'q')]:
        ring = CORAL if est == 'q' else SAGE
        badge = '' if est == 'q' else f'<span style="position:absolute;right:-3px;top:-3px;width:18px;height:18px;border-radius:9px;background:{SAGE};border:2px solid #fff;color:#1B2140;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center">✓</span>'
        marcadores += f'''<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="position:relative;width:52px;height:52px;border-radius:26px;background:#fff;border:3px solid {ring};box-shadow:0 4px 12px rgba(27,33,64,.18);display:flex;align-items:center;justify-content:center">{icono(k, 36)}{badge}</div><div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid {ring};margin-top:-8px"></div></div>'''
    body = f'''<div style="width:1440px;height:820px;box-sizing:border-box;background:#F1F2EE;color:#1B2140;font-family:'DM Sans',sans-serif;padding:48px;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;justify-content:space-between;align-items:flex-end">
<h1 style="margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:44px;letter-spacing:-1px">Íconos animados por tipo de lugar</h1>
<div style="font-size:15px;color:#5D6475">Claro y oscuro · se mueven solos · respetan "reducir movimiento"</div></div>
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px">{cards}</div>
<div style="display:flex;align-items:center;gap:28px;background:#FFFFFF;border:1px solid #DCDFD6;border-radius:22px;padding:18px 24px">
<div style="font-weight:700;font-size:15px;max-width:330px">Así se ven como marcadores en el mapa. El aro coral significa Quiero ir; el aro salvia con ✓, Ya fui.</div>{marcadores}</div>
</div>'''
    return doc('Íconos animados km0', body, 1440, 820)

# ---------- 2. Mapa ----------
T_CLARO = dict(bg='#F1F2EE', sf='#FFFFFF', ln='#DCDFD6', tx='#1B2140', mu='#5D6475', pr='#1B2140', onpr='#FFFFFF', ac='#E8573A',
    tierra='#ECEDE7', calle='#FFFFFF', calle2='#F7F7F3', parque='#DCE8DF', agua='#CFDDE8', mark='#FFFFFF', nav='#1B2140', navoff='#AEB4C8', icoI=INK, icoA=CORAL, icoM=MU, qt='#A63A20', qb='#F8E6DF')
T_OSCURO = dict(bg='#10131C', sf='#181C28', ln='#2A2F42', tx='#ECEEF4', mu='#A2A9BC', pr='#ECEEF4', onpr='#10131C', ac='#F07155',
    tierra='#151925', calle='#232838', calle2='#1C2130', parque='#18282A', agua='#16233A', mark='#20253A', nav='#181C28', navoff='#8C93A8', icoI='#ECEEF4', icoA='#F07155', icoM='#A2A9BC', qt='#F4A08C', qb='#3A2420')

PINES = [('cafe', 'q', 'Café Uno', 70, 250), ('pescado', 'q', '', 250, 210), ('carne', 'f', '', 170, 330), ('cafe', 'f', 'CAFÉ DOS', 300, 330),
         ('mexicano', 'q', '', 60, 420), ('bar', 'q', '', 270, 440), ('italiano', 'q', '', 150, 470), ('brunch', 'q', 'Brunch Uno', 300, 520), ('helado', 'q', '', 90, 540)]

def marcador(k, est, t, etiqueta=''):
    ring = t['ac'] if est == 'q' else SAGE
    badge = '' if est == 'q' else f'<span style="position:absolute;right:-4px;top:-4px;width:16px;height:16px;border-radius:8px;background:{SAGE};border:2px solid {t["mark"]};color:#1B2140;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center">✓</span>'
    lab = f'<span style="margin-top:2px;font-size:11px;font-weight:700;color:{t["tx"]};background:{t["sf"]};border:1px solid {t["ln"]};padding:2px 7px;border-radius:8px">{etiqueta}</span>' if etiqueta else ''
    return (f'<div style="position:relative;width:46px;height:46px;border-radius:23px;background:{t["mark"]};border:3px solid {ring};box-shadow:0 4px 12px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center">'
            + icono(k, 32, bg=t['mark'], i=t['icoI'], a=t['icoA'], m=t['icoM'], qt=t['qt'], qb=t['qb']) + badge + '</div>'
            + f'<div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid {ring};margin-top:-2px"></div>' + lab)

def mapa(t, titulo):
    pines = ''
    for k, est, lab, x, y in PINES:
        pines += f'<button aria-label="{ICONOS[k][0]}" style="position:absolute;left:{x}px;top:{y}px;background:none;border:0;padding:0;display:flex;flex-direction:column;align-items:center">{marcador(k, est, t, lab)}</button>'
    svg = f'''<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;inset:0">
<rect width="390" height="844" fill="{t['tierra']}"/>
<path d="M-20 600 C 90 560, 160 650, 250 610 S 380 540, 420 580 L 420 640 C 380 610, 300 680, 230 660 S 80 620, -20 660 Z" fill="{t['agua']}"/>
<rect x="210" y="120" width="150" height="110" rx="26" fill="{t['parque']}"/><circle cx="60" cy="360" r="52" fill="{t['parque']}"/>
<g fill="none" stroke-linecap="round"><path d="M-10 240 L 400 190" stroke="{t['calle']}" stroke-width="16"/>
<path d="M150 -10 C 170 200, 120 380, 200 860" stroke="{t['calle']}" stroke-width="16"/>
<path d="M-10 400 L 400 360" stroke="{t['calle2']}" stroke-width="9"/><path d="M310 -10 L 270 560" stroke="{t['calle2']}" stroke-width="9"/>
<path d="M40 -10 L 100 520" stroke="{t['calle2']}" stroke-width="7"/><path d="M-10 120 L 400 90" stroke="{t['calle2']}" stroke-width="7"/>
<path d="M-10 520 L 400 480" stroke="{t['calle2']}" stroke-width="7"/></g></svg>'''
    body = f'''<div style="width:390px;height:844px;position:relative;overflow:hidden;background:{t['tierra']};color:{t['tx']};font-family:'DM Sans',sans-serif">
{svg}
{pines}
<button aria-label="Grupo de 12 lugares" style="position:absolute;left:206px;top:568px;width:48px;height:48px;border-radius:24px;border:3px solid {t['mark']};background:{t['pr']};color:{t['onpr']};font-weight:800;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,.2)">+12</button>
<div aria-hidden="true" style="position:absolute;left:186px;top:392px;width:18px;height:18px;border-radius:9px;background:#2F6BFF;border:3px solid #FFFFFF;box-shadow:0 0 0 12px rgba(47,107,255,.18)"></div>
<div style="position:absolute;left:16px;right:16px;top:54px;display:flex;flex-direction:column;gap:10px">
<div style="display:flex;gap:8px">
<div style="flex:1;height:48px;border-radius:24px;background:{t['sf']};border:1px solid {t['ln']};box-shadow:0 6px 18px rgba(0,0,0,.10);display:flex;align-items:center;gap:8px;padding:0 16px;font-size:14px;font-weight:600"><svg width="15" height="15" viewBox="0 0 24 24" fill="{t['ac']}" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>Cerca de mí · El Poblado</div>
<button aria-label="Ajustes" style="width:48px;height:48px;border-radius:24px;background:{t['sf']};border:1px solid {t['ln']};color:{t['tx']};display:flex;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></button></div>
<div style="display:flex;gap:8px;overflow:hidden">
<span style="flex:none;height:36px;padding:0 14px;border-radius:18px;background:{t['pr']};color:{t['onpr']};font-size:13px;font-weight:700;display:flex;align-items:center">Todos</span>
<span style="flex:none;height:36px;padding:0 12px 0 6px;border-radius:18px;background:{t['sf']};border:1px solid {t['ln']};font-size:13px;display:flex;align-items:center;gap:4px">{icono('cafe', 24, bg=t['sf'], i=t['icoI'], a=t['icoA'], m=t['icoM'])}Café</span>
<span style="flex:none;height:36px;padding:0 12px 0 6px;border-radius:18px;background:{t['sf']};border:1px solid {t['ln']};font-size:13px;display:flex;align-items:center;gap:4px">{icono('carne', 24, bg=t['sf'], i=t['icoI'], a=t['icoA'], m=t['icoM'], qt=t['qt'], qb=t['qb'])}Carnes</span>
<span style="flex:none;height:36px;padding:0 12px 0 6px;border-radius:18px;background:{t['sf']};border:1px solid {t['ln']};font-size:13px;display:flex;align-items:center;gap:4px">{icono('pescado', 24, bg=t['sf'], i=t['icoI'], a=t['icoA'], m=t['icoM'])}Mar</span>
</div></div>
<div style="position:absolute;right:16px;top:600px;display:flex;flex-direction:column;gap:8px">
<button aria-label="Centrar en mi ubicación" style="width:44px;height:44px;border-radius:22px;background:{t['sf']};border:1px solid {t['ln']};color:#2F6BFF;display:flex;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg></button></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:206px;background:{t['bg']};border-radius:28px 28px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.12);padding:10px 16px 0;box-sizing:border-box;display:flex;flex-direction:column;gap:10px">
<div style="width:40px;height:5px;border-radius:3px;background:{t['ln']};align-self:center"></div>
<div style="display:flex;gap:12px;align-items:center;background:{t['sf']};border:1px solid {t['ln']};border-radius:20px;padding:10px">
<div data-picture-slot style="width:64px;height:64px;flex:none;border-radius:14px;background:{t['ln']};color:{t['mu']};font-size:10px;display:flex;align-items:center;justify-content:center">Foto</div>
<div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:700;letter-spacing:1px;color:{t['mu']}">MÁS CERCANO · 350 M</div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:18px">[Café cercano]</div>
<div style="font-size:12px;color:{t['mu']}">4,8 ★ · 1.915 reseñas · Café</div></div>
<span style="flex:none;width:44px;height:44px;border-radius:22px;background:{t['pr']};color:{t['onpr']};display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg></span></div>
</div>
<nav aria-label="Principal" style="position:absolute;left:16px;right:16px;bottom:18px;height:60px;border-radius:30px;background:{t['nav']};border:1px solid {t['ln']};display:flex;align-items:center;justify-content:space-around;font-size:12px">
<span style="color:#FFFFFF;font-weight:700">Mapa</span><span style="color:{t['navoff']}">Pasaporte</span>
<span style="width:52px;height:52px;margin-top:-22px;border-radius:26px;background:{t['ac']};border:5px solid {t['bg']};display:flex;align-items:center;justify-content:center;color:#FFFFFF"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>
<span style="color:{t['navoff']}">Asistente</span><span style="color:{t['navoff']}">Países</span></nav>
</div>'''
    return doc(titulo, body, 390, 844)

# ---------- 3. Ficha con fotos y menú ----------
def ficha():
    t = T_CLARO
    fotos = ''.join(f'<div data-picture-slot style="width:72px;height:72px;flex:none;border-radius:14px;background:#DCDFD6;color:#5D6475;font-size:10px;display:flex;align-items:center;justify-content:center">{n}</div>' for n in ['Comida', 'Lugar', 'Menú', 'Comida'])
    def plato(n, p): return f'<div style="display:flex;align-items:baseline;gap:8px;font-size:14px"><span style="font-weight:600">{n}</span><span style="flex:1;border-bottom:1px dotted #C9CEC3;transform:translateY(-3px)"></span><span style="font-variant-numeric:tabular-nums;color:#1B2140;font-weight:700">{p}</span></div>'
    body = f'''<div style="width:390px;min-height:1180px;box-sizing:border-box;background:#F1F2EE;color:#1B2140;font-family:'DM Sans',sans-serif;display:flex;flex-direction:column">
<div style="position:relative">
<div data-picture-slot style="width:100%;height:300px;background:#DCDFD6;color:#5D6475;font-size:13px;display:flex;align-items:center;justify-content:center">Foto principal del restaurante</div>
<button aria-label="Cerrar" style="position:absolute;left:16px;top:54px;width:44px;height:44px;border-radius:22px;border:0;background:rgba(255,255,255,.92);color:#1B2140;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<span style="position:absolute;right:16px;bottom:14px;background:rgba(16,19,28,.7);color:#fff;font-size:12px;font-weight:700;padding:5px 10px;border-radius:10px">1 / 24 fotos</span>
<div style="position:absolute;left:16px;bottom:-26px;width:56px;height:56px;border-radius:28px;background:#fff;border:3px solid #E8573A;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.15)">{icono('pescado', 40)}</div>
</div>
<div style="padding:38px 20px 24px;display:flex;flex-direction:column;gap:14px">
<div><div style="font-size:12px;font-weight:700;letter-spacing:1.4px;color:#5D6475">PESCADO Y MAR · EL POBLADO · 1,2 KM</div>
<h1 style="margin:4px 0 0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:30px;line-height:1.05">[Restaurante de mar]</h1>
<div style="margin-top:6px;font-size:14px;color:#5D6475">4,7 ★ · 1.240 reseñas · <span style="color:#2C5E4C;font-weight:700">✓ Pasa tu filtro</span></div></div>
<div style="display:flex;gap:8px;overflow:hidden">{fotos}</div>
<div role="tablist" style="display:grid;grid-template-columns:repeat(3,1fr);background:#FFFFFF;border:1px solid #DCDFD6;border-radius:14px;padding:4px;gap:4px">
<span style="height:36px;border-radius:10px;color:#5D6475;font-weight:600;display:flex;align-items:center;justify-content:center">Fotos</span>
<span style="height:36px;border-radius:10px;background:#1B2140;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center">Menú</span>
<span style="height:36px;border-radius:10px;color:#5D6475;font-weight:600;display:flex;align-items:center;justify-content:center">Info</span></div>
<div style="background:#FFFFFF;border:1px solid #DCDFD6;border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;gap:10px;align-items:flex-start"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E8573A" stroke-width="2" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:2px"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>
<div style="font-size:13px;line-height:1.45;color:#5D6475"><strong style="color:#1B2140">Menú leído de 3 fotos de clientes</strong> por Gemini. Los precios pueden haber cambiado; tócalos para ver la foto original.</div></div>
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:17px;margin-top:4px">Entradas</div>
{plato('[Plato del menú]', '$ [precio]')}{plato('[Plato del menú]', '$ [precio]')}
<div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:17px;margin-top:6px">Fuertes</div>
{plato('[Plato del menú]', '$ [precio]')}{plato('[Plato del menú]', '$ [precio]')}{plato('[Plato del menú]', '$ [precio]')}
<div style="display:flex;gap:8px;margin-top:6px">
<div data-picture-slot style="width:64px;height:84px;border-radius:10px;background:#DCDFD6;color:#5D6475;font-size:9px;display:flex;align-items:center;justify-content:center;text-align:center">Foto menú 1</div>
<div data-picture-slot style="width:64px;height:84px;border-radius:10px;background:#DCDFD6;color:#5D6475;font-size:9px;display:flex;align-items:center;justify-content:center;text-align:center">Foto menú 2</div>
<div data-picture-slot style="width:64px;height:84px;border-radius:10px;background:#DCDFD6;color:#5D6475;font-size:9px;display:flex;align-items:center;justify-content:center;text-align:center">Foto menú 3</div></div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
<span style="height:48px;border-radius:14px;border:1px solid #DCDFD6;font-weight:700;display:flex;align-items:center;justify-content:center">Ver en Maps</span>
<span style="height:48px;border-radius:14px;background:#1B2140;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center">Cómo llegar</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;background:#FFFFFF;border:1px solid #DCDFD6;border-radius:14px;padding:4px;gap:4px">
<span style="height:40px;border-radius:10px;background:#F8E6DF;color:#A63A20;font-weight:700;display:flex;align-items:center;justify-content:center">Quiero ir</span>
<span style="height:40px;border-radius:10px;color:#5D6475;font-weight:600;display:flex;align-items:center;justify-content:center">✓ Ya fui</span></div>
</div></div>'''
    return doc('Ficha con fotos y menú', body, 390, 1180)

# ---------- 4. Pasaporte con sellos variados ----------
TINTAS = ['#C2412A', '#1B2140', '#3E7A66', '#5B4E9A', '#2F6F8F', '#8A5A2B']
def tinta_filtro(id):
    return f'<defs><filter id="{id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="{id[-1]}" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="1.6"/></filter></defs>'

def sello(forma, c, l1, l2, l3, x, y, rot, n):
    f = f'tinta{n}'
    if forma == 'circulo':
        w = h = 128
        inner = (f'<circle cx="64" cy="64" r="58" fill="none" stroke="{c}" stroke-width="4"/><circle cx="64" cy="64" r="44" fill="none" stroke="{c}" stroke-width="1.5"/>'
                 f'<path id="arc{n}" d="M 14 64 A 50 50 0 0 1 114 64" fill="none"/><text font-size="10" font-weight="800" letter-spacing="2" fill="{c}"><textPath href="#arc{n}" startOffset="50%" text-anchor="middle">{l1}</textPath></text>'
                 f'<text x="64" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="{c}">{l2}</text><text x="64" y="86" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1" fill="{c}">{l3}</text>')
    elif forma == 'rect':
        w, h = 170, 96
        inner = (f'<rect x="3" y="3" width="164" height="90" rx="4" fill="none" stroke="{c}" stroke-width="4"/><rect x="11" y="11" width="148" height="74" fill="none" stroke="{c}" stroke-width="1.2"/>'
                 f'<text x="85" y="34" text-anchor="middle" font-size="11" font-weight="800" letter-spacing="2" fill="{c}">{l1}</text><text x="85" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="{c}">{l2}</text>'
                 f'<text x="85" y="76" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1.5" fill="{c}">{l3}</text>')
    elif forma == 'cuadrado':
        w = h = 116
        inner = (f'<rect x="4" y="4" width="108" height="108" rx="18" fill="none" stroke="{c}" stroke-width="3" stroke-dasharray="7 4"/>'
                 f'<text x="58" y="40" text-anchor="middle" font-size="10" font-weight="800" letter-spacing="2" fill="{c}">{l1}</text><text x="58" y="64" text-anchor="middle" font-size="15" font-weight="800" fill="{c}">{l2}</text>'
                 f'<path d="M24 74h68" stroke="{c}" stroke-width="1.2"/><text x="58" y="90" text-anchor="middle" font-size="9" font-weight="700" fill="{c}">{l3}</text>')
    elif forma == 'ovalo':
        w, h = 160, 100
        inner = (f'<ellipse cx="80" cy="50" rx="76" ry="46" fill="none" stroke="{c}" stroke-width="3.5"/><ellipse cx="80" cy="50" rx="64" ry="35" fill="none" stroke="{c}" stroke-width="1.2" stroke-dasharray="2 3"/>'
                 f'<text x="80" y="38" text-anchor="middle" font-size="10" font-weight="800" letter-spacing="2" fill="{c}">{l1}</text><text x="80" y="58" text-anchor="middle" font-size="15" font-weight="800" fill="{c}">{l2}</text><text x="80" y="73" text-anchor="middle" font-size="9" font-weight="700" fill="{c}">{l3}</text>')
    elif forma == 'octagono':
        w = h = 120
        inner = (f'<polygon points="36,4 84,4 116,36 116,84 84,116 36,116 4,84 4,36" fill="none" stroke="{c}" stroke-width="3.5"/><polygon points="40,14 80,14 106,40 106,80 80,106 40,106 14,80 14,40" fill="none" stroke="{c}" stroke-width="1"/>'
                 f'<text x="60" y="48" text-anchor="middle" font-size="10" font-weight="800" letter-spacing="2" fill="{c}">{l1}</text><text x="60" y="68" text-anchor="middle" font-size="14" font-weight="800" fill="{c}">{l2}</text><text x="60" y="84" text-anchor="middle" font-size="9" font-weight="700" fill="{c}">{l3}</text>')
    elif forma == 'mancha':
        w, h = 150, 120
        inner = (f'<path d="M20 60 C 10 25, 55 5, 80 18 C 110 2, 148 30, 138 60 C 150 92, 112 118, 80 106 C 48 120, 12 100, 20 60 Z" fill="{c}" opacity=".16"/>'
                 f'<circle cx="138" cy="24" r="5" fill="{c}" opacity=".16"/><circle cx="12" cy="96" r="3.5" fill="{c}" opacity=".16"/>'
                 f'<text x="78" y="52" text-anchor="middle" font-size="10" font-weight="800" letter-spacing="2" fill="{c}" opacity=".85">{l1}</text><text x="78" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="{c}" opacity=".85">{l2}</text><text x="78" y="88" text-anchor="middle" font-size="9" font-weight="700" fill="{c}" opacity=".85">{l3}</text>')
    elif forma == 'triangulo':
        w, h = 140, 120
        inner = (f'<polygon points="70,4 136,116 4,116" fill="none" stroke="{c}" stroke-width="3.5" stroke-linejoin="round"/><polygon points="70,22 120,108 20,108" fill="none" stroke="{c}" stroke-width="1"/>'
                 f'<text x="70" y="74" text-anchor="middle" font-size="9" font-weight="800" letter-spacing="1.5" fill="{c}">{l1}</text><text x="70" y="92" text-anchor="middle" font-size="13" font-weight="800" fill="{c}">{l2}</text><text x="70" y="104" text-anchor="middle" font-size="8" font-weight="700" fill="{c}">{l3}</text>')
    return (f'<svg role="img" aria-label="Sello {l2}" width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="position:absolute;left:{x}px;top:{y}px;transform:rotate({rot}deg);opacity:.88;font-family:\'DM Sans\',sans-serif">'
            + tinta_filtro(f) + f'<g filter="url(#{f})">' + inner + '</g></svg>')

def pasaporte():
    S = [('circulo', TINTAS[0], 'MEDELLÍN · COL', 'CAFÉ UNO', '10 DIC 2026', 8, 6, -8),
         ('rect', TINTAS[1], 'ENTRADA · ADMITIDO', 'COCINA UNO', 'EL POBLADO · 11.12.26', 160, 20, 5),
         ('mancha', TINTAS[3], 'RIONEGRO', 'CASA DOS', '02 · 12 · 26', 10, 150, 0),
         ('octagono', TINTAS[2], 'LAURELES', 'CAFÉ DOS', '28 NOV 2026', 205, 148, -12),
         ('ovalo', TINTAS[4], 'GUARNE · ANT', 'PICNIC UNO', 'PICNIC · 05/12', 150, 290, 7),
         ('cuadrado', TINTAS[5], 'BELÉN', 'CAFÉ TRES', '19 · NOV · 26', 14, 300, -4),
         ('triangulo', TINTAS[0], 'SANTA ELENA', 'BISTRÓ UNO', '12 · 12 · 26', 200, 410, 10),
         ('circulo', TINTAS[2], 'ENVIGADO · COL', 'PANADERÍA UNO', '30 NOV 2026', 30, 430, 14)]
    sellos = ''.join(sello(*s, n=i) for i, s in enumerate(S))
    body = f'''<div style="width:390px;min-height:1000px;box-sizing:border-box;background:#F1F2EE;color:#1B2140;font-family:'DM Sans',sans-serif;padding:54px 20px 24px;display:flex;flex-direction:column;gap:16px">
<div><div style="font-size:12px;font-weight:700;letter-spacing:1.6px;color:#5D6475">PASAPORTE DE SABORES</div>
<h1 style="margin:6px 0 0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:38px;line-height:1;letter-spacing:-1px">8 sellos<br>y contando<span style="color:#E8573A">.</span></h1></div>
<div style="display:flex;gap:8px"><span style="height:40px;padding:0 16px;border-radius:20px;background:#1B2140;color:#fff;font-weight:700;display:flex;align-items:center">Colombia 8</span><span style="height:40px;padding:0 16px;border-radius:20px;border:1px solid #DCDFD6;display:flex;align-items:center">México 0</span></div>
<div style="position:relative;height:600px;border-radius:18px;border:1px solid #DCDFD6;overflow:hidden;background:#FBFAF6;background-image:repeating-radial-gradient(circle at 30% 20%, rgba(27,33,64,.035) 0 1px, transparent 1px 9px),repeating-linear-gradient(115deg, rgba(62,122,102,.04) 0 1px, transparent 1px 12px)">
<div style="position:absolute;left:12px;bottom:10px;font-size:10px;letter-spacing:3px;color:#B8BCB0;font-weight:700">KM0 · PÁGINA 1</div>
{sellos}
</div>
<div style="font-size:13px;color:#5D6475;line-height:1.45">Cada sello sale con <strong style="color:#1B2140">forma, tinta e inclinación al azar</strong> (círculo, rectángulo, óvalo, octágono, triángulo, cuadrado o mancha de tinta), con un borde gastado como de tinta real.</div>
</div>'''
    return doc('Pasaporte con sellos variados', body, 390, 1000)

def cambiar_tema(html):
    return html

archivos = {
  'V2Iconos.dc.html': hoja(),
  'V2Mapa.dc.html': mapa(T_CLARO, 'Inicio con mapa · claro'),
  'V2MapaOscuro.dc.html': mapa(T_OSCURO, 'Inicio con mapa · oscuro'),
  'V2Ficha.dc.html': ficha(),
  'V2Pasaporte.dc.html': pasaporte(),
}
for n, c in archivos.items():
    open(os.path.join(OUT, n), 'w').write(c)
    print(n, len(c))

c = json.load(open(os.path.join(OUT, 'canvas.json')))
Y = 8752
pos = {'V2Iconos.dc.html': (0, Y, 1440, 820, 'Íconos animados por tipo'),
       'V2Mapa.dc.html': (0, Y + 940, 390, 844, 'Mapa · claro'),
       'V2MapaOscuro.dc.html': (470, Y + 940, 390, 844, 'Mapa · oscuro'),
       'V2Ficha.dc.html': (940, Y + 940, 390, 1180, 'Ficha con fotos y menú'),
       'V2Pasaporte.dc.html': (1410, Y + 940, 390, 1000, 'Pasaporte · sellos variados')}
for f, (x, y, w, h, t) in pos.items():
    c['boards'][f] = {'x': x, 'y': y, 'w': w, 'h': h, 'title': t}
    if f not in c['order']: c['order'].append(f)
c['notes']['v2'] = {'x': 0, 'y': Y - 300, 'text': 'v2 · Mapa con íconos, fotos y menú, sellos variados', 'kind': 'title1', 'maxW': 1800}
json.dump(c, open(os.path.join(OUT, 'canvas.json'), 'w'), ensure_ascii=False)
print('ok')
