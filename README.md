# km0 · Kilómetro Cero

App personal para guardar y descubrir lugares: dónde comer, dónde dormir y qué hacer.

### 👉 Página y demo en vivo: **https://git-andres-patino.github.io/km0/**

Ahí está la app funcionando (con lugares de ejemplo) y todos los diseños: la primera idea, las paletas, el modo claro y oscuro, los logos, los íconos animados y la sección Dormir.

## Qué hace

- **Mapa** con íconos animados por tipo: Comer, Dormir (hotel, ecohotel, glamping, cabaña, resort), Hacer e Iglesia.
- **Agregar como sea:** texto, voz, foto, video o un link de TikTok, YouTube o Instagram; también desde «Compartir» en el iPhone.
- **Gemini** lee el contenido, encuentra los lugares y lee el menú en fotos; **Google Places** verifica la calificación y las reseñas.
- **Ficha** con fotos, menú, «Qué dice la gente» y, en hospedajes, piscina, mar, comida y precio por noche.
- **Pasaporte** con un sello por cada lugar visitado y **asistente** que conoce tus listas.
- **Gasto controlado:** topes diarios y mensuales; nada corre de noche ni en segundo plano.

## Tecnología

React + TypeScript + Vite, empaquetada para iOS con Capacitor 8. Mapa con MapLibre y OpenFreeMap. Las claves se guardan en el llavero del iPhone.

## Estructura

- `app/`: código de la app. Cómo correrla: `brain/08-arquitectura.md`.
- `docs/`: la página pública (GitHub Pages): demo y diseños.
- `brain/`: visión, decisiones, diseño, arquitectura y bitácora del proyecto.

Los datos personales (listas de lugares e identificadores) no están en el repo. Sin ellos, la app usa los datos de ejemplo de `app/src/data/ejemplo/`.
