# 08 · Arquitectura del código

> Para la próxima IA o persona que continúe: aquí está cómo está armada la app y por qué.

## Stack
- **React 19 + TypeScript + Vite**: app web en `app/`.
- **Capacitor 8**: envuelve la app web como **app nativa de iOS** (`app/ios/`), para instalarla en el iPhone por cable desde Xcode.
  - Se eligió Capacitor 8, y no la 9, porque el plugin del llavero (`@aparajita/capacitor-secure-storage@8`) es para la versión 8.
  - Usa Swift Package Manager; no necesita CocoaPods.
- **vite-plugin-pwa**: la misma app también se puede usar como web instalable (PWA).
- Fuentes **empaquetadas** (`@fontsource-variable/...`), para que funcione sin internet.
- Sin servidor propio: **todo vive en el teléfono**. Lugares y ajustes en `localStorage`, claves en el llavero de iOS.

## Estructura
```
app/
  index.html               meta de iOS, theme-color claro/oscuro
  vite.config.ts           PWA + base relativa (necesaria para Capacitor)
  capacitor.config.json    appId co.km0.app, appName km0, webDir dist
  src/
    main.tsx               fuentes + estilos + App
    index.css              tokens del diseño (claro y oscuro vía <html data-tema>)
    App.tsx                navegación por pestañas, ubicación, ficha de lugar
    data/lista-cafe.json   los 127 lugares de la lista "Café" de Google Maps (semilla)
    lib/
      modelo.ts            tipo Lugar, grupos (café/restaurante/brunch/otro), semilla, filtro de calidad
      geo.ts               distancia, rumbo, links de Google Maps, coordenadas desde un link pegado
      almacen.ts           hooks de lugares y ajustes (localStorage) + tema
      claves.ts            API keys: llavero iOS (nativo) o localStorage (solo navegador, pruebas)
      topes.ts             topes diarios de uso por servicio (anti-facturota)
      places.ts            Google Places API (New) Text Search
      gemini.ts            Gemini: extraer lugares de texto/voz/foto/video + asistente
    ui/                    Radar, Iconos (incluye logo Pin cero), Lugar (fila, tarjeta, ficha)
    pantallas/             Inicio, Agregar, Asistente, Pasaporte, Paises, Ajustes
  ios/                     proyecto Xcode generado por Capacitor (App.xcodeproj)
```

## Decisiones técnicas
- **Radar con escala logarítmica**, anillos de 1, 5 y 25 km: así caben a la vez lo que está a 300 m y lo que está a 25 km.
- **Si no hay GPS**, el centro es el centro de Medellín (6.2518, -75.5636) y se muestra "Medellín (aprox.)".
- **Ver en Maps / Cómo llegar** son URLs universales de Google Maps (`maps/search/?api=1`, `maps/dir/?api=1`): gratis y sin clave.
- **Agregar sin claves**: se pega un link de Google Maps (de él se sacan las coordenadas) y se escribe el nombre.
- **Agregar con claves**:
  1. Gemini extrae los lugares (JSON con esquema).
  2. Places los verifica.
  3. Se aplica el filtro.
  4. Se agrupan por país · ciudad.
  5. Se avisa cuando el mismo nombre existe en otra ciudad.
- **Asistente**: a Gemini se le envía un **resumen** de hasta 120 lugares (id | nombre | categoría | ciudad | estado | distancia). Responde con ids de tus lugares, o con una consulta para Places. Los resultados externos se filtran con tu filtro de calidad.
- **Datos de la semilla**: el filtro descarta las filas que eran solo una dirección. Los lugares "Cerrado permanentemente" no salen en Inicio.

## Cómo correrla
```bash
cd app && npm install && npm run dev        # navegador en http://localhost:5173
npm run build && npx cap sync ios           # copiar a iOS
npx cap open ios                            # abrir en Xcode
```
