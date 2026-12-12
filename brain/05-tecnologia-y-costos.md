# 05 · Tecnología y costos

> Los precios aquí son aproximados. **Verificarlos al momento de construir.**

## Piezas
| Pieza | Para qué | Costo aproximado (uso personal) |
|---|---|---|
| App web instalable (PWA) | La app en el celular | Hosting gratis o casi gratis |
| **Gemini API** (Flash) | Entender voz, fotos, videos y texto; el asistente; generar imágenes de sellos | Un video de 1 min son unos 16 mil tokens, cerca de medio centavo de dólar. Charla: fracciones de centavo. Imágenes de sellos: centavos por imagen (verificar). Hay nivel gratis en Google AI Studio. |
| **Google Places API** | Verificar lugares: calificación, número de reseñas, coordenadas, fotos, horario | Cuota gratis mensual por tipo de consulta; para una persona normalmente $0. Pide tarjeta en Google Cloud. |
| Links de Google Maps | Ver en Maps / Cómo llegar | Gratis (URLs `maps/dir/?api=1&destination=…&destination_place_id=…`) |
| Base de datos y almacenamiento | Lugares, listas, sellos e imágenes | Plan gratis de un servicio tipo Supabase o Firebase (por decidir) |

## Flujo "agregar desde video"
1. El usuario sube un video.
2. **Gemini** devuelve una lista de lugares (nombre, ciudad, país, pista) en JSON.
3. **Places** busca cada uno, con sesgo por país o ciudad si se dijo.
4. El código aplica el **filtro** (4,5★ / 200+) y agrupa por país.
5. El usuario confirma qué guardar y en qué lista.

## Cómo mantener el costo bajo
- Filtros, botones y orden: **código**, no IA.
- La IA se usa **solo cuando el usuario la llama**.
- Las búsquedas de Places se guardan en caché.
- Se pone un **tope de gasto** en Google Cloud y en AI Studio.

## Cuentas que debe crear el usuario (él pone las claves, nunca en el chat)
- Google Cloud (Places API), con tarjeta y tope de gasto.
- Google AI Studio (Gemini API key).

## Notas de herramientas
- **UX Pilot**: solo plan gratis. El MCP quedó **desconectado**. Para volver a usarlo: `claude mcp add --transport http uxpilot https://mcp.uxpilot.net/mcp` y luego `/mcp` para iniciar sesión. En el plan gratis no deja leer el HTML de lo que hace su agente: hay que reconstruir desde las imágenes.
- Skills instaladas: `web-design-guidelines` (Vercel) y `ui-design` (UX Pilot). También `frontend-design`, que ya estaba.
- Sobre Google Maps: no hay API para leer ni escribir las listas guardadas del usuario. Para traerlas: Google Takeout ("Guardado", un CSV por lista) o leer la lista compartida en el navegador.
