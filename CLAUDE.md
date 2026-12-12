# km0 · Kilómetro Cero

App personal para guardar y descubrir lugares (restaurantes y cafés primero; luego hoteles y turismo).

**Antes de hacer cualquier cosa, lee [brain/README.md](brain/README.md).** Ahí están la visión, todas las decisiones, el diseño, la tecnología, los sellos y los pendientes.

Código: `app/` (React + TypeScript + Vite + Capacitor 8 para iOS). Cómo correrlo y su estructura: `brain/08-arquitectura.md`. Para instalarlo en el iPhone: `brain/11-instalar-en-iphone.md`.

Reglas rápidas:
- Las decisiones tomadas están en `brain/02-decisiones.md`: no se vuelven a discutir, salvo que el usuario lo pida.
- Cada decisión nueva se agrega al final de ese archivo, con fecha.
- Estilo: color sutil y **modo oscuro obligatorio**.
- La IA de la app es **solo Gemini**. No se paga UX Pilot.
- Escribir todo en español (Colombia).
- **Cada avance va a `brain/10-bitacora.md`** (lo más nuevo arriba): qué se hizo, qué se verificó y qué falta. El usuario quiere poder seguir con otra IA leyendo solo el brain.
- **Dos repos:** este es público (`km0`) y no lleva datos personales. Todo lo personal va en `privado/`, que es el repo privado `km0-privado` (ignorado por el público). En los documentos se usan marcadores `<…>`.
