# 04 · Diseño

Versión pública del lienzo (sin datos personales) y demo: `docs/index.html`. Lienzo original con todo: `<lienzo-de-diseño>` (enlace en `brain/privado/datos-personales.md`)

## Qué hay en el lienzo (de arriba a abajo)
1. Primera versión (espresso con ámbar): Radar, Agregar, Asistente, Pasaporte, Revisar, Países. *Descartada por muy típica.*
2. Paletas alternativas: Zócalo, Cereza de café, Lila y mandarina. *Exploración.*
3. Conceptos de inicio: Postales, Mapa ilustrado, Tablero de salidas. *Exploración.*
4. **"Brújula sutil" claro y oscuro: la dirección elegida** (base UX Pilot reconstruida). 5 pantallas × 2 modos.
5. Nombres y logos (primera tanda, descartada).
6. **Logo km0: 5 propuestas. Elegida: Pin cero.**

## Principios
- **Llamativo pero sobrio.** El color se usa con mesura: base neutra y un solo acento.
- **Modo oscuro de primera clase**, no como algo agregado al final.
- Lo distintivo es el **radar** (inicio) y los **sellos** (pasaporte). Lo demás se mantiene tranquilo.
- Accesible: contraste AA, botones de 44 px o más, etiquetas para lectores de pantalla y foco visible (reglas de Vercel web-design-guidelines).

## Colores

| Uso | Claro | Oscuro |
|---|---|---|
| Fondo | `#F1F2EE` piedra | `#10131C` azul noche |
| Superficie (tarjetas) | `#FFFFFF` | `#181C28` |
| Línea / borde | `#DCDFD6` | `#2A2F42` |
| Texto | `#1B2140` tinta | `#ECEEF4` |
| Texto secundario | `#5D6475` | `#A2A9BC` |
| Botón principal | `#1B2140` con texto blanco | `#ECEEF4` con texto `#10131C` |
| **Acento coral** (Quiero ir, +, guardar) | `#E8573A` | `#F07155` |
| Salvia (Ya fui) | `#8DB8A5` | `#8DB8A5` |
| Etiqueta Quiero ir (fondo / texto) | `#F8E6DF` / `#A63A20` | `#3A2420` / `#F4A08C` |
| Etiqueta Ya fui (fondo / texto) | `#E1EDE6` / `#2C5E4C` | `#1E3530` / `#9ED3BD` |
| Panel del radar | `#1B2140` | `#181C28` |

## Tipografía
- **Bricolage Grotesque** (700–800): títulos, nombres de lugares y logotipo.
- **DM Sans** (400–700): texto y botones.
- **DM Mono**: datos técnicos, como el odómetro y los códigos.
- Números con `tabular-nums`.

## Logo · Pin cero
- Logotipo: **km** en tinta y el **0** convertido en **pin de mapa coral**, con el hueco ovalado del cero.
- Ícono de app: el pin coral solo, sobre fondo piedra (claro) o azul noche (oscuro), con esquinas redondeadas.
- Archivos: [assets/logo-pin-cero-claro.svg](assets/logo-pin-cero-claro.svg), [assets/logo-pin-cero-oscuro.svg](assets/logo-pin-cero-oscuro.svg) y [assets/logotipo-km0.svg](assets/logotipo-km0.svg).
- Nombre oficial: **Kilómetro Cero**. Marca corta: **km0**, en minúscula y siempre con el cero numérico.

## Componentes recurrentes
- Pill de ubicación, chips de filtro y etiquetas de estado (Quiero ir / Ya fui / PASA / NO PASA).
- Tarjeta de lugar: nombre, ★, reseñas, distancia y botones Ver en Maps / Cómo llegar / Guardar.
- Barra de navegación en píldora con el botón **+** coral en el centro.
- Sello: círculo con borde doble (sólido y punteado), levemente inclinado.
