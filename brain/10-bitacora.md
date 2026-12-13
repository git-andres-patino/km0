# 10 · Bitácora de desarrollo

Registro de cada sesión de trabajo: qué se hizo, qué se encontró y qué quedó pendiente. **Lo más nuevo va arriba.**

---

## 2026-12-12 · Sesión 25: el asistente decía "no encontré nada nuevo" sin razón

- Caso: "Quiero hamburguesa buena que no esté en mi lista" → buscó "hamburguesa buena en Laureles, Medellín" y respondió que no había nada.
- Causas encontradas en el código:
  1. **Se tragaba los errores de Google Places**: si fallaba (tope diario, clave, red), el texto de error se reemplazaba por "no encontré nada nuevo". Ese día se habían gastado muchas consultas completando calificaciones, así que es la causa más probable.
  2. **El barrio "Laureles" era inventado**: venía del ejemplo del prompt de Gemini, no del usuario.
  3. Pedía solo 10 resultados y descartaba como "ya guardado" cualquier local a menos de 40 m de uno guardado, aunque fuera otro negocio (en Laureles son muchos).
  4. El "buena" en la consulta no sirve: el filtro de calidad lo pone la app.
- Arreglos (`pantallas/Asistente.tsx`, `lib/gemini.ts`, `App.tsx`):
  - Si Places falla, el asistente lo dice ("No pude buscar en Google: …").
  - Si Google trae resultados pero se descartan todos, dice cuántos y por qué (ya guardados, no pasan el filtro, cerrados).
  - Pide 20 resultados. "Ya guardado" = mismo placeId, o a menos de 40 m **y** con nombre parecido.
  - Gemini recibe la ZONA ACTUAL (el lugar elegido o, con GPS, el barrio del guardado más cercano) y tiene prohibido inventar barrios o poner adjetivos.
- Verificado: `tsc` y `npm run build` pasan. Instalado y abierto en el iPhone por cable (BUILD SUCCEEDED). 
- **Causa real, destapada al mostrar el error:** `lib/places.ts` se caía con `undefined is not an object (evaluating 't.types.includes')`: Google Places a veces manda componentes de dirección sin `types`. Toda búsqueda de lugares nuevos fallaba y antes el asistente lo escondía. Arreglo: `c.types?.includes(t)`. Reinstalado en el iPhone. **Falta que el usuario confirme** con una búsqueda real.

## 2026-12-12 · Sesión 24: el método de km0 como skill global

- Se creó el skill global **`desarrollo-de-apps`** (`~/.claude/skills/desarrollo-de-apps/`): la forma de trabajar de este proyecto, para usarla en cualquier app nueva.
  - Fases: arranque y brain, diseño con opciones en un lienzo, stack de iPhone, APIs con topes, validaciones y publicación.
  - Ahí quedaron las lecciones de km0: iCloud, firma ad-hoc, modelos de Gemini que se retiran, prepago y límites, y fusión de importaciones.
- Pedido del usuario incluido en el skill:
  - **Dos repos desde el inicio**: `<nombre>-privado` con la carpeta `privado/` y `<nombre>` público, para el portafolio. Al arrancar se pregunta si va a GitHub y si será público.
  - **"Si no está en el brain, no pasó"**: tabla de qué se anota dónde, y `AGENTS.md` / `GEMINI.md` para seguir con otras IA.
- Verificado: el validador de skills lo aprueba. Paquete en `~/Documents/claude/skills-paquetes/desarrollo-de-apps.skill` (fuera del repo).
- **Repo privado `km0-privado` creado** (https://github.com/git-andres-patino/km0-privado, visibilidad PRIVATE verificada).
  - Lo privado quedó en **una sola carpeta `privado/`** en la raíz, como dice el método nuevo:
    - `datos-personales.md` (antes `brain/privado/`);
    - `datos/` (antes `app/src/data/privado/`);
    - `referencias/` (antes `referencias-uxpilot/`).
  - `privado/` es su propio repo git y el público la ignora.
  - `lib/datos.ts` lee `../../../privado/datos/*.json`. En Vite, `server.fs.allow: ['..']`.
  - Verificado: con la carpeta compila con tus datos reales; sin ella, con los de ejemplo.
  - Para otro computador: clonar `km0` y, dentro, `git clone …/km0-privado privado`.

---

## 2026-12-12 · Sesión 23: repositorio git (público), sin datos personales

### Página pública `docs/` (lienzo + demo)
- `docs/index.html`: presentación de km0, **demo en vivo** (`docs/app/`, la app compilada **solo con datos de ejemplo**) y las 34 pantallas del lienzo «Mapa personal de lugares» en 11 filas (primera idea, paletas, estilo claro/oscuro, logos, íconos, v2, Dormir).
- `docs/disenos/*.html`: cada tablero del lienzo convertido a HTML estático (sin el motor del lienzo; los colores `{{c.x}}` ya resueltos).
  - Nombres reales de lugares cambiados por inventados (Café Aurora, Café Brisa, Olivo Cocina, Pradera Picnic…); la zona del dueño → El Poblado y Envigado.
- Datos de ejemplo ampliados (`app/src/data/ejemplo/`): 19 lugares inventados de todos los tipos, más una sede de ejemplo de la Iglesia.
- Para regenerar la demo: mover `privado/datos` fuera, `npx vite build --outDir ../docs/app --emptyOutDir` desde `app/`, y devolver la carpeta. **Nunca compilar la demo con los datos privados.**
- Ver en local: configuración «pagina» de `.claude/launch.json` (puerto 5180). Verificado: carga sin errores y se cruzaron los 656 nombres y direcciones privados contra `docs/`: ninguno aparece.

### Repo

- La carpeta no era un repo; tampoco existía uno en GitHub. Se hizo `git init` (rama `main`) y el primer commit. Repo público creado y subido (con confirmación del usuario): https://github.com/git-andres-patino/km0. Verificado en GitHub: no están las carpetas privadas y los commits usan el correo anónimo. GitHub Pages activado desde `main` /docs: **https://git-andres-patino.github.io/km0/** (verificado: página, demo y diseños cargan). Está en el README raíz y como «website» del repo. Pages es gratis para repos públicos. Cada cambio en `docs/` que se suba se publica solo.
- **Datos personales fuera del repo** (`.gitignore` en la raíz):
  - `app/src/data/privado/`: listas reales (café, listas de Google, iglesias). `lib/datos.ts` las carga con `import.meta.glob`; si no existen, usa `app/src/data/ejemplo/` (genéricos).
    - Verificado: compila sin la carpeta privada, usa los ejemplos y en el compilado no aparece ningún lugar real.
  - `brain/privado/datos-personales.md`: identificadores reales. En los documentos públicos se usan marcadores: `<UDID_DEL_IPHONE>`, `<TEAM_ID>`, `<id-proyecto-places>`, `<id-proyecto-gemini>`, `<cuenta-facturacion>`, `<lienzo-de-diseño>`, `<lista-maps-cafe>`.
  - `referencias-uxpilot/`: capturas con lugares reales.
- **También se cambió:**
  - Centro por defecto: de la zona del dueño al centro de Medellín (`CENTRO_DEFECTO`).
  - Enlace de credenciales sin el id del proyecto.
  - Nombres de listas personales y montos de saldo, quitados de los documentos.
  - Nombres reales en `brain/assets/gen_v2.py` → genéricos.
- Commits firmados con el correo anónimo de GitHub (configuración solo de este repo), no con el Gmail.
- Revisión final con `git grep` de correo, nombre, UDID, team, facturación, proyectos, enlaces, claves, zona y lugares personales: sin resultados.
- Se borró de nuevo la copia de iCloud `ios/App/App/config 2.xml`. El `.gitignore` ignora los archivos `* 2.*`.

---

## 2026-12-12 · Sesión 22: vista previa de lugares nuevos (sin guardar)

- **Problema:** en el asistente, los lugares nuevos (que no están en tus listas) no se podían abrir; solo se podían guardar.
- **Arreglo:**
  - `pantallas/Asistente.tsx`:
    - `aLugar(p)` convierte el resultado de Google en un Lugar sin guardar, con id `"p" + placeId` para reutilizar fotos y menú si se guarda.
    - Tocar el nombre abre la ficha (prop `onVer`). Si ya está guardado, abre la ficha guardada.
    - El botón muestra "✓ Guardado" cuando ya lo está.
  - `ui/Lugar.tsx` → `DetalleLugar` con modo `previa`: aviso "Vista previa: no está en tus listas" + botón "Guardar"; sin "Listas" ni "Quitar".
  - `App.tsx` → estado `previa`. Mirar fotos, opiniones o datos del hotel solo actualiza la vista previa. Tocar "Guardar", o marcar "Quiero ir"/"Ya fui", lo agrega a los lugares y abre la ficha guardada.
- **Al guardar se conserva todo lo averiguado en la vista previa** (pedido del usuario):
  - `App.tsx` recuerda cada vista previa en `vistas` (ref por id) y, al guardar desde la ficha o desde la lista del asistente, mezcla con `pick()`: opinión, hospedaje, calificación, `placeId`, nota y tipo fijo.
  - Fotos y menú ya se reutilizaban por el id `"p" + placeId`.
  - Si el hospedaje ya tiene datos, `investigarNuevos` no vuelve a llamar a Gemini.
  - Reabrir una vista previa muestra lo ya averiguado.
- Compila. No se pudo probar en el navegador (el asistente necesita las claves).
- **Instalado en el iPhone**, junto con la sección Iglesia y el nombre completo (sesión 21).

---

## 2026-12-12 · Sesión 21: sección Iglesia (Iglesia Universal) con paloma

- **Búsqueda a mano en Google Maps** (navegador integrado, sin Places API ni Gemini). Búsquedas: Antioquia en general, Medellín, Bello, Itagüí/Envigado/Sabaneta, Urabá/Apartadó, Turbo, Caucasia.
  - **14 en Antioquia:**
    - Medellín (6): Centro/Parque Bolívar, San Juan, Cl 44, Cra 46, Castilla, Manrique.
    - Una en Bello, Itagüí, Girardota, Puerto Berrío, Apartadó y Caucasia.
    - Rionegro (2).
  - Descartadas por estar fuera de Antioquia: Bogotá, Quibdó, La Dorada, Honda, Puerto Boyacá. También "Iglesia El Reino de Dios" de Bello (parece otra iglesia). En Turbo no hay.
  - Datos en `app/src/data/iglesias.json` (nombre, dirección, ciudad, lat, lng, calificación, reseñas).
- **Código:**
  - Tipo `iglesia` y rubro "iglesia" en `lib/tipos.ts` (`TIPOS_IGLESIA`, `colorTipo` → `--t-iglesia`: rojo #C8102E en claro, #FF7A85 en oscuro).
  - Ícono: corazón rojo con paloma blanca que bate las alas (`.ala`) en `ui/IconoTipo.tsx`.
  - Mapa: clase `.templo`, con aro del color de iglesia.
  - Inicio: selector Todo | Comer | Dormir | Hacer | **Iglesia** (fuente de 13 px). Países cuenta "🕊 n".
  - Pasaporte: `Sello` recibe `iglesia`. Sello redondo rojo con "IGLESIA UNIVERSAL" en arco, paloma, ciudad y fecha; `estiloSello(id, true)` fuerza círculo y tinta roja.
  - `migrarIglesias` (marca `km0.iglesias.v1`): las guardadas con "Iglesia Universal" pasan de plan a iglesia, y se agregan las 14 sin duplicar (< 60 m).
- **Verificado en el navegador:**
  - 15 iglesias en total: 14 de Antioquia (Cra 46 se fusionó con la ya guardada) + la de Cartagena.
  - Sección y sello vistos con una visita de prueba, ya revertida.
  - Paloma blanca en los dos modos.
- **Nombre completo** (pedido del usuario): "Iglesia Universal del Reino de Dios".
  - Tipo, lista y sedes con formato "Iglesia Universal del Reino de Dios · <sede>"; Rionegro Cl 49 / Rionegro Cra 44. Las ya guardadas sin sede reciben la ciudad.
  - El sello dice "IGLESIA UNIVERSAL" en el arco de arriba y "DEL REINO DE DIOS" en el de abajo.
  - Verificado en el navegador con una reimportación completa (15 iglesias).
- Instalado en el iPhone en la sesión 22.

---

## 2026-12-12 · Sesión 20: hoteles fallando en silencio → la app ya no adivina modelos

- El usuario lanzó "Averiguar 87" y quedaron 84 pendientes; en Ajustes salían 187 consultas de Gemini en el día.
- AI Studio (último día): 199 solicitudes, la gran mayoría **404 NotFound** (~175), algunos 402 (antes de cargar saldo) y algunos 429. Solo recibieron peticiones "Gemini 3.5 Flash Lite" y "Gemini 3.8 Flash".
- **Causa probable:** la tanda corrió con la versión anterior, que probaba `gemini-2.5-flash-lite` y `gemini-2.5-flash` (retirados): 2 errores 404 por hotel × 84. Además, `completarHospedajes` tragaba los errores y seguía.
- **Arreglos:**
  - `lib/modelos.ts`: `modelosDisponibles()` usa ListModels (gratis; caché de 1 día en `km0.modelos.v1`). `ordenarCandidatos()` prefiere flash-lite, luego flash; "latest" y versiones nuevas primero; sin TTS, imagen, live ni embedding; máximo 4.
  - `llamarCompleto` solo prueba modelos que existen. Con búsqueda, un 400 ("no acepta la búsqueda") pasa al siguiente modelo. Los errores incluyen el mensaje de Google.
  - `completarHospedajes`: cuenta los fallos; **3 seguidos → se detiene** y muestra el motivo; al final dice cuántos no se pudieron.
  - "Probar conexión" de Gemini muestra cuántos modelos hay y cuál usará la app.
- Verificado: compila; el orden de modelos se probó con una lista de ejemplo. Instalado en el iPhone.
- **Falta:** que el usuario vuelva a lanzar "Averiguar 84" y confirmar en el teléfono.
- **Respaldo:** el usuario lo dejó para después (opción 1: diario en Archivos + exportar; opción 2: Google Drive automático). Anotado en pendientes.

---

## 2026-12-12 · Sesión 19: estado neutro "Guardado"

- **Problema:** todo aparecía como "Quiero ir" sin que el usuario lo marcara; al quitarlo pasaba a "Ya fui".
- **Arreglo:**
  - `Estado` = `'guardado' | 'quiero' | 'fui'`. "Guardado" es neutro y es el estado por defecto (semilla, importación, guardar desde el asistente).
  - Migración única `km0.estados.v2`: lo que tenía id "g…" (semilla o importación) y estaba en "quiero" pasa a "guardado". Lo agregado a mano ("p…", "m…") se respeta.
  - Botón de la tarjeta: marca o quita "Quiero ir" (✓). En la ficha, "Quiero ir" y "Ya fui" son botones que se quitan al tocarlos otra vez (vuelven a neutro).
  - Etiqueta: neutro no muestra nada.
  - Mapa: aro gris para neutro (clase `.neutro`); las casitas siguen con el color de su tipo.
  - Agregar: "Solo guardar" (por defecto) | "Quiero ir" | "Ya fui".
- Verificado en el navegador: 319 lugares pasaron a neutro; tocar → "✓ Quiero ir"; tocar otra vez → neutro (no "Ya fui").
- Instalado en el iPhone.

---

## 2026-12-12 · Sesión 18: calificación uno por uno y "Qué dice la gente"

- Confirmado en el iPhone: la investigación de hoteles ya funciona con Flash Lite (un hotel de la costa con desayuno, wifi, vista, playa…).
- **Nuevo en la ficha (comer y dormir):** sección "Qué dice la gente", en `ui/Opiniones.tsx` + `lib/opiniones.ts`.
  - Botón "Ver calificación y qué dice la gente".
  - **1 consulta de Place Details** con `rating,userRatingCount,primaryTypeDisplayName,businessStatus,reviews,reviewSummary,editorialSummary`. Va en el SKU Enterprise + Atmosphere, que tiene 1.000 gratis al mes, y cuenta en el tope de Places.
  - Si el lugar no tiene `placeId`, se busca por nombre y solo se acepta si queda a < 400 m.
  - Gemini (Flash Lite, ~1 COP) ordena las 5 reseñas (y el `reviewSummary` de Google, si existe) en: resumen de máx. 40 palabras, 👍 hasta 4 y 👎 hasta 3.
  - Se guarda en `Lugar.opinion` con fecha: en rojo a los 6 meses, con botón "Actualizar".
- Verificado en el navegador con datos de prueba (ya borrados). Instalado en el iPhone.
- **Falta:** probarlo en el teléfono con un lugar real.

---

## 2026-12-12 · Sesión 17: modelos 2.5 retirados

- En la ficha de un hotel, "Averiguar lo importante" dio "El modelo gemini-2.5-flash no existe". **Google retiró los 2.5** (404): fallaban el principal y el de respaldo.
- Arreglo en `lib/gemini.ts`: `MODELO_BUSQUEDA` = `gemini-flash-lite-latest`. Con el plan de pago, la búsqueda funciona en los 3.x (5.000 búsquedas gratis al mes y luego 14 USD por 1.000).
  - Respaldo de búsqueda: flash-lite-latest → 3.5-flash-lite → 3.1-flash-lite → flash-latest → 3.8-flash.
  - Respaldo general: sin modelos 2.5.
  - Si todos fallan, el error dice qué modelos se probaron.
- Texto de la ficha: "Gratis" → "Cuesta 1 o 2 pesos de tu saldo".
- Instalado en el iPhone. **Falta** confirmar en el teléfono que la investigación del hotel funciona.
- Decisión 40: el modelo de búsqueda ya no es `gemini-2.5-flash-lite`.

---

## 2026-12-12 · Sesión 16: campos de topes y hoteles de una vez

- **Bug:** en Ajustes no se podía borrar el 0 de "Places por día". Era un input numérico controlado: vacío → 0, y al escribir quedaba "0100".
  - Arreglo: componente `CampoTope` en `pantallas/Ajustes.tsx`, con texto local mientras se escribe. Se guarda al salir del campo o con Enter, ajustado entre 0 y el máximo; si queda vacío, conserva el valor anterior.
  - Lo usan Places y Gemini. Los títulos muestran el máximo.
- Verificado en el navegador (375×812):
  - Los dos campos se pueden borrar del todo.
  - 100 y 300 se guardan bien.
  - 5000 → 100.
  - Vacío → conserva el valor.
- **Hoteles de una vez:** `completarHospedajes` ya no corta en 30. Usa todo el cupo libre del día y una pausa de 1,5 s. El botón muestra cuántos, el costo (~1,5 COP cada uno) y los minutos estimados.
- Instalado en el iPhone.

---

## 2026-12-12 · Sesión 15: tope de Places subido a 100/día (TEMPORAL)

- Para completar las 227 calificaciones en 2 o 3 días, gratis:
  - Google Cloud → Cuotas → `SearchTextRequest per day`: 30 → **100**. Verificado; uso del día: 13.
  - En la app, `MAX_DIA.places` = 100 en `lib/topes.ts`. El usuario debe poner 100 en Ajustes → "Places por día".
- El techo fijo de la app de **900/mes** sigue, por debajo de las 1.000 gratis de Text Search. Con la clave usada desde fuera, el peor caso del mes serían ~3.100 búsquedas, unos 73 USD: por eso es temporal.
- ⚠️ **PENDIENTE: volver a poner 30 en Google (`SearchTextRequest per day`) y `MAX_DIA.places` = 60** cuando terminen las calificaciones (hacia el 15 dic 2026).

---

## 2026-12-12 · Sesión 14: texto del asistente coherente con lo que encuentra

- Con saldo, el asistente ya funciona. "Mexicanos en Laureles que no estén en mi lista" trajo Mexique, Milagros, Zacatecas y El Pinche Cabrón (ninguno guardado). Pero el texto decía "No tengo restaurantes mexicanos nuevos…", que es confuso.
- **Causa:** Gemini escribe "respuesta" antes de que la app busque en Google.
- **Arreglo** en `pantallas/Asistente.tsx`:
  - Si hubo búsqueda, el texto lo arma la app: "Busqué “X” y encontré N lugares que no están en tus listas y pasan tu filtro". Si no hay resultados, lo dice con el filtro.
  - En `lib/gemini.ts` se le pide a Gemini dejar "respuesta" vacía cuando busca.
- Ajustes → textos de costo corregidos (seguían diciendo "gratis / sin tarjeta"):
  - Calificaciones: "(gratis, cupo de Google)".
  - Hospedajes: tanda máxima de 30 con un costo estimado (~1,5 COP por hotel).
  - Tokens del mes con su costo aproximado (0,0008 COP por token, tarifa de Flash Lite) y aviso de que se descuenta del prepago.
- Instalado en el iPhone.

---

## 2026-12-12 · Sesión 13: error 402 de Gemini = falta prepago

- En el iPhone, el asistente respondió "Gemini respondió 402".
- **Causa:** la cuenta de facturación «km0» exige **prepago** para la API de Gemini (AI Studio → Facturación: "Se requiere prepago…", saldo COP 0). La clave figura como "Nivel 1 · Pospago" con el botón "Configurar prepago".
- La compra de créditos la tiene que hacer el usuario: es un pago con su tarjeta. Opciones: COP 15.000 / 60.000 / 300.000 / otro importe. Recomendado: **el monto mínimo y recarga automática apagada**.
- App: mensaje claro para el 402 en `lib/gemini.ts`. `lib/completar.ts` ahora muestra el error de saldo en vez de cortar en silencio.
- **Hecho:** el usuario cargó saldo de prepago (11 dic). Verificado en AI Studio: crédito disponible, **recarga automática desactivada**, y ya no aparece el aviso de prepago.
- Instalada en el iPhone la versión con el mensaje del 402.
- **Falta:** que el usuario pruebe el asistente.

---

## 2026-12-12 · Sesión 12: Gemini de pago con corte duro

- Proyecto km0 IA vinculado a la cuenta de facturación «km0». Costo al vincular: $0.
- Límite de inversión creado y verificado: "Gemini km0 corte 20 mil", 17.000 COP/mes, proyecto km0 IA + Gemini API, estado **Configurado**.
- Servicios del proyecto: solo Gemini API (11 solicitudes en el panel; mediana de 26 s con el modelo viejo 3.8 Flash).
- App: tanda de hoteles subida a 30 (`lib/completar.ts`); comentario del plan en `lib/gemini.ts`.
- El presupuesto viejo "km0 tope gasto" (alerta de 4.000 COP para toda la cuenta) sigue activo: enviará correos temprano (desde 2.000 COP). Es solo un aviso, no corta nada.
- **Instalada en el iPhone** (incluye lo de las sesiones 10, 11 y 12) y abierta con `devicectl`.
- **Falta:** ver el primer cobro real en Facturación (los costos tardan hasta 24 h en aparecer).

---

## 2026-12-12 · Sesión 11: uso real, costos, asistente más preciso y Países

- **Uso real** (leído en AI Studio y en Cloud Console):
  - Gemini (proyecto km0 IA, plan gratis): 10 solicitudes, 24.240 tokens de entrada y 2.245 de salida en 28 días, y 1 error 429. Con `gemini-flash-latest` (= 3.8 Flash) el límite gratis es **20 al día y 5 por minuto**: por eso "se gastó".
  - Places hoy: 11 búsquedas, 5 detalles y 16 fotos. Cupo gratis: 1.000 al mes por cada tipo, así que el costo es $0.
- **Precios** (dic 2026, a confirmar en las páginas oficiales):
  - Places: Text Search Enterprise $35 por 1.000 después de 1.000 gratis al mes; Place Photos $7 por 1.000 después de 1.000 gratis.
  - Gemini 3.8 Flash de pago: $0,375 por millón de tokens de entrada (sube a $0,75 el 1 ene 2027) y $1,875 por millón de salida.
  - Búsqueda de Google desde Gemini 3 de pago: 5.000 gratis al mes y luego $14 por 1.000.
- **Arreglos:**
  - Asistente:
    - Ahora recibe el historial de las últimas 6 líneas, así que entiende "uno que no tenga".
    - Recibe TODOS los lugares con tipo, zona, calificación y ocasiones.
    - Las búsquedas en Google deben ser concretas (tipo + barrio + ciudad).
    - Los resultados excluyen lo ya guardado (mismo `placeId` o < 40 m); muestra hasta 5.
    - Ya no muestra "— ★ · — reseñas".
  - Modelo por defecto Flash Lite, con respaldo ante 404 y migración del ajuste viejo; hospedajes con `gemini-2.5-flash-lite` + búsqueda (tanda de 15).
  - Países:
    - El conteo mezclaba comer y dormir, y el mapa solo mostraba el rubro activo (una ciudad con solo hospedajes, 0 para comer → "no veo nada").
    - Ahora cada ciudad muestra "🍽 n · 🛏 n", abre en el rubro con más lugares y el mapa encuadra todos los de la ciudad (`fitBounds`).
- **Todo y Hacer (pedido del usuario):**
  - Rubro "Todo" (por defecto) además de Comer, Dormir y Hacer. Hacer usa el tipo nuevo `plan` (`TIPOS_HACER`, ícono con bandera animada `.bandera`).
  - Los 14 sitios "hacer" de las listas ahora son lugares. `migrarPlanes` los agrega una sola vez en teléfonos que ya habían importado (marca `km0.planes.migrados`).
  - Países: cada ciudad muestra "🍽 · 🛏 · 🧭", abre en "Todo" y encuadra todos sus lugares.
- **Memoria:** el usuario pidió que siempre se le hable en español; guardado en la memoria del asistente.
- **Verificado:**
  - Compila.
  - En el navegador: Todo por defecto, planes con su ícono, Hacer activo. una ciudad con solo hospedajes muestra sus hospedajes.
- **Falta:**
  - Instalar en el iPhone (estaba desconectado).
  - Probar el asistente con la clave real.
  - Confirmar que `gemini-flash-lite-latest` responde; si no, el respaldo prueba los otros nombres.

---

## 2026-12-11 · Sesión 10: botón "Completar datos"

- `lib/completar.ts`:
  - `completarCalificaciones`: Places Text Search por nombre y ciudad. Se acepta si está a < 400 m y entonces guarda calificación, reseñas, categoría, `placeId` y si está cerrado. Siempre marca `googleRevisado` para no reintentar.
  - `completarHospedajes`: `investigarHospedaje` con una pausa de 5 s entre llamadas.
  - `cupoLibre` = mínimo entre (tope del día − usado − 10) y (techo del mes − usado − 10).
- `pantallas/Ajustes.tsx` → sección "Completar datos": muestra cuántos faltan, botón por tanda, "Detener" y avance en vivo. `App.tsx` le pasa `lugares` y `actualizar`.
- **Verificado:**
  - Compila.
  - En el navegador se ve "Faltan 215" calificaciones (tanda de 20) y "Faltan 87" hospedajes (tanda de 30).
  - No se probó con claves reales: el navegador no tiene claves, y la clave de Places solo sirve en la app.
- **Falta:** instalar en el iPhone (estaba desconectado) y correr las primeras tandas.

---

## 2026-12-11 · Sesión 9: todas las listas de Google Maps importadas y clasificadas ✅

- **Cómo se sacaron:**
  - Google Maps en el navegador integrado, con la sesión del usuario.
  - La lista de cada guardado sale del servicio interno `maps/preview/entitylist/getlist`. Se capturó interceptando XHR/fetch en la página y abriendo las 19 listas con contenido; las otras 4 están vacías.
  - Cada fila trae nombre, dirección, lat/lng y nota. **No trae calificación ni categoría.**
  - Resultado: 500 entradas, que son **320 sitios únicos**.
- **Para pasar los datos al disco:**
  - La CSP de google.com bloquea pedidos a localhost.
  - Se navegó la pestaña a `localhost:5173/#<datos>` y desde ahí se hizo POST a un middleware temporal de Vite (`/__km0_recibir`), **ya quitado** de `vite.config.ts`.
- **Clasificación hecha a mano por nombre, dirección y lista:**
  - Comer 220: 72 cafés, 71 carnes/restaurantes, 25 brunch, 15 bar/rooftop, 14 italianos, 9 mar, 7 mexicanos, 7 postres.
  - Dormir 86: 46 hoteles, 16 glamping, 14 ecohoteles, 7 cabañas, 3 resorts.
  - Hacer 14.
  - Ocasión "cita": todo lo de las listas de citas del usuario. "Eventos": un centro de eventos.
- **Código:**
  - `data/listas-google.json` (fila: `[nombre, dirección, lat, lng, nota, listas, tipo, ocasiones]`).
  - `lib/importarGoogle.ts`: importación única, con la marca `km0.importado.google.v1`; lo de "hacer" va a `km0.hacer.v1`.
  - `lib/almacen.ts` la llama al cargar.
  - `Lugar.ocasiones` + `OCASIONES` en `lib/modelo.ts`; chips "❤️ Cita" y "🎉 Eventos" en Inicio y botones en la ficha.
  - "Volver a cargar mis listas de Google Maps" en Ajustes también repite la importación.
- **Fusión:** primero se fusionaba a < 60 m, y eso mezclaba restaurantes distintos del mismo centro comercial. Ahora es < 8 m, o < 60 m con alguna palabra del nombre en común.
- **Resultado en la app (verificado en el navegador):** 307 lugares = 123 que ya había + 184 nuevos (122 fusionados); 220 para comer y 87 para dormir; 88 marcados para cita.
- **Instalada en el iPhone.**
- **Falta / ideas:**
  - Los 184 nuevos no tienen calificación ni reseñas. Se pueden completar con Places, que tiene cupo de 30 al día.
  - Los 87 hospedajes aún no tienen piscina, mar ni precio: se averiguan desde la ficha (Gemini gratis).
  - La sección "Hacer" puede usar `km0.hacer.v1`.

---

## 2026-12-11 · Sesión 8: sección Dormir construida ✅

- **Modelo:** `lib/tipos.ts` agrega los tipos `TipoDormir` (hotel, ecohotel, glamping, cabana, resort), `esDormir`, `rubroDe`, `colorTipo` y `tipoDormirDe` (detecta por categoría/tipo de Google y nombre). `Lugar` gana `hospedaje?: InfoHospedaje` y `tipoFijo` (para que el tipo que fijó Gemini no se recalcule al abrir).
- **Gemini con búsqueda:** `lib/hospedaje.ts` → `investigarHospedaje` (herramienta `google_search`, respuesta JSON en texto, fuentes desde `groundingMetadata`). `gemini.ts` ahora tiene `llamarCompleto` (herramientas + respuesta completa). Al guardar un hospedaje, `App.tsx` lo investiga en segundo plano; también hay botón "Averiguar lo importante" / "Actualizar" en la ficha.
- **UI:**
  - `ui/IconoTipo.tsx`: 5 íconos animados (ventanas, hoja, estrellas, humo, olas) con `--t-*` y `--h-*` en `index.css` (claro/oscuro).
  - `ui/Mapa.tsx`: marcador "casita" con el color del tipo y la etiqueta de precio.
  - `ui/Hospedaje.tsx`: `BadgeTipo`, `Rasgos`, `PrecioNoche` (rojo a los 6 meses), `BloqueHospedaje` ("Lo importante", "Qué ofrece", fuentes, "Ver precios" en Google Hotels).
  - `ui/Lugar.tsx`: fila y tarjeta especiales para hospedajes; la ficha no muestra la pestaña Menú.
  - `pantallas/Inicio.tsx`: selector Comer | Dormir | Hacer (pronto) y filtros Piscina / Cerca al mar / Todo incluido.
- **Arreglos de paso:**
  - Los botones flotantes del mapa quedaban tapados por una tarjeta alta; ahora van dentro de `.mapa-sheet`, encima de la tarjeta.
  - Los íconos de los chips en la vista de lista estaban desalineados.
  - El texto del precio en las casitas no se leía en modo claro.
- **Places:** `places.primaryType` se pide para clasificar mejor (`lodging`, `resort_hotel`, `campground`…).
- **iCloud otra vez:** `npm install` deshizo el `.nosync`; iCloud metió 13.114 archivos duplicados "X 2.js" y uno en `ios/App/App/config 2.xml` (idéntico, borrado). Solución: atributo `com.apple.fileprovider.ignore#P` en `node_modules` (decisión 35).
- **Verificado:**
  - En el navegador (dev, 375×812) con 5 hospedajes de prueba (ya borrados): mapa con casitas y precios, lista con rasgos y fecha en rojo, ficha con "Lo importante", y modo oscuro.
  - Compila: `tsc` y Xcode iOS firmado.
- **Instalada en el iPhone** y abierta con `devicectl`.
- **Falta:**
  - Probar `investigarHospedaje` con la clave real; no se pudo en el simulador, porque no tiene claves.

---

## 2026-12-11 · Sesión 7: diseño de "Dormir" (hoteles) — aprobado

- Nueva fila **v3** en el lienzo de diseño (artifact `<lienzo-de-diseño>`, versión 1797023320-1b70). Archivos `V3*.dc.html`, generados con `brain/assets/gen_v3.py` (usa `gen_v2.py`).
- **5 tipos**, cada uno con color propio (tintas de los sellos) e ícono animado:
  - Hotel: azul índigo, ventanas que se encienden.
  - Ecohotel: verde, hoja que se mece.
  - Glamping: lila, estrellas que titilan.
  - Cabaña: madera, humo de chimenea.
  - Resort: azul mar, olas.
- **En el mapa, comer = círculo y dormir = "casita"** (cuadrado redondeado) del color del tipo, con etiqueta de precio por noche.
- **Pantallas:**
  - Mapa con selector Comer | Dormir | Hacer (pronto), chips de tipo y de filtros (Piscina, Cerca al mar, Todo incluido).
  - Lista con tarjetas (borde del color del tipo, rasgos y precio con fecha; rojo a los 6 meses).
  - Ficha: precio por noche aprox. con fecha + "Lo importante" (piscina, mar, comida/todo incluido, calificación) + "Qué ofrece" + aviso de fuentes.
  - Agregar desde TikTok detectando el tipo.
- **De dónde salen los datos (plan):**
  - Google Places: calificación, reseñas, fotos, ubicación y tipo base (`lodging`, `resort_hotel`, `campground`…).
  - Gemini con búsqueda de Google (gratis en el proyecto sin tarjeta): piscina, distancia al mar, todo incluido/desayuno, servicios y precio aproximado por noche. Se guarda con fecha.
  - Glamping y ecohotel no existen como tipo en Google: los detecta Gemini por nombre y descripción.
- **Falta:** aprobación del usuario y luego implementar en la app.

---

## 2026-12-11 · Sesión 6: menú con fecha, links de redes y "Compartir → km0"

- **Menú "se quedaba pensando":** no había límite de tiempo y las fotos se descargaban con `fetch` (en el iPhone puede quedar bloqueado). Arreglado:
  - Gemini con límite de 90 s y mensajes claros (incluido el 429 de cupo agotado).
  - Fotos descargadas con HTTP nativo (`CapacitorHttp`), máximo 20 s cada una.
  - Avance paso a paso ("Descargando 4 fotos…", "Gemini está leyendo…").
  - Se cuentan los **tokens** de Gemini (hoy/mes) y se muestran en Ajustes.
- **Google no separa las fotos del menú**: Places entrega todas las fotos mezcladas, sin categoría. Por eso Gemini revisa las 4 fotos. Es gratis porque el proyecto km0 IA no tiene tarjeta.
- **Menú/fotos con fecha:** `Vigencia` en `ui/Lugar.tsx`, `haceCuanto`/`esViejo` en `lib/fotos.ts`. En rojo a los 6 meses + "Volver a leer" (pide fotos nuevas y vuelve a leer).
- **Links:** `lib/enlaces.ts` (detectar red, TikTok vía `"desc"` de la página pública porque oEmbed ya no trae el texto, YouTube vía `fileData` en Gemini con baja resolución, Instagram/Facebook vía og:description o mensaje pidiendo pantallazo). Integrado en `pantallas/Agregar.tsx`.
- **Compartir → km0:** nuevo target `ios/App/Compartir` (Share Extension, `co.km0.app.compartir`), esquema `km0://agregar?texto=…` en Info.plist, `@capacitor/app` escucha `appUrlOpen` en `App.tsx`. La extensión copia el texto al portapapeles como respaldo.
  - Se agregó a mano en `project.pbxproj` (respaldo del original en el scratchpad de la sesión). IDs `AA00…01`–`AA00…10`.
  - Ojo: Xcode exige `APPLICATION_EXTENSION_API_ONLY = YES`; la app se abre llamando `openURL:options:completionHandler:` en tiempo de ejecución.
- **Problema de iCloud:** el disco está al 91 % y macOS desalojó 14.000 archivos de `node_modules` y varios del código ("dataless"), así que `tsc` fallaba con `ENOEXEC`. Solución: `node_modules.nosync` + enlace simbólico, reinstalado; se forzó la bajada de los archivos de código.
- **Verificado:** compila (`tsc` + Xcode, simulador e iOS firmado). En el simulador, `km0://agregar?texto=<link TikTok>` abre Agregar con el link y lanza la búsqueda. Lectura de TikTok probada con un video público. Instagram sin sesión: no devuelve texto, así que aparece el mensaje de pantallazo.
- **Instalada en el iPhone** (con la extensión Compartir), abierta con `devicectl`.
- **Falta:** probar en el teléfono: Compartir desde TikTok/YouTube/Instagram, leer un menú real y ver la fecha. Recomendación al usuario: liberar espacio en disco o marcar la carpeta del proyecto como "Mantener descargado".

---

## 2026-12-11 · Sesión 5: claves de Google con topes anti-cobro ✅

- **¿Por qué "no se veía el mapa"?** El mapa no usa Google (es OpenFreeMap) y sí carga; al abrir la app la pantalla queda negra 2–4 s mientras arranca el WebView, y en oscuro el mapa es muy oscuro. Verificado con captura en el simulador.
- **Google Cloud, hecho desde el navegador integrado con la sesión del usuario** (detalle en `09-seguridad-y-claves.md` → "Estado real"):
  - Proyecto **km0 IA** + clave Gemini «km0 app», **sin facturación** (gratis, no puede cobrar).
  - Proyecto **<id-proyecto-places>**: cuenta de facturación «km0» (el usuario dio el clic final de habilitar facturación), Places API (New) habilitada, clave «km0 Places iOS» restringida a Places + `co.km0.app`.
  - Cuotas diarias en Google: búsqueda/detalles/fotos 30; el resto de Places en 0. Verificado en la tabla de cuotas.
  - Presupuesto 4.000 COP con alertas por correo.
- **App:**
  - `lib/topes.ts`: Places 30/día + techo mensual fijo 900; tope diario con máximo editable.
  - `lib/fotos.ts`: 4 fotos por lugar (antes 8).
  - `lib/probar.ts` (nuevo): probar claves sin gastar.
  - `pantallas/Ajustes.tsx`: **flujo guiado** por clave (pasos, botón "Abrir AI Studio / Google Cloud", Guardar, "Probar conexión (gratis)") y uso del mes.
  - Compila (`tsc`), instalada en el simulador, flujo visto en Ajustes.
- **Instalada en el iPhone del usuario** (v2 + flujo de claves), compilada, instalada y abierta con `devicectl`.
- **Falta:** que el usuario pegue las dos claves en Ajustes (yo no escribo claves) y pruebe; instalar en el iPhone (la clave de Places solo funciona dentro de la app, no en navegador). Probar fotos/menú/asistente con claves reales.

---

## 2026-12-11 · Sesión 4: v2 en la app (simulador) ✅

Se pasó a la app el diseño v2. Verificado en el simulador del iPhone 18 Pro y en el navegador.
- **Mapa real:** MapLibre GL 6 + teselas gratis de **OpenFreeMap** (estilo `positron`), **recoloreado** con la paleta de km0. Probado en claro y en oscuro: cambia con el sistema.
  - Archivo: `app/src/ui/Mapa.tsx`.
  - Sin API key ni costo. La atribución de OpenStreetMap es obligatoria y queda visible abajo.
  - Marcadores HTML con el **ícono animado** del tipo, aro coral (Quiero ir) o salvia con ✓ (Ya fui), **agrupación "+N"** al estar a menos de 46 px (al tocar, acerca) y punto azul de "tú".
  - Botones: centrar en mí y ver como lista.
- **8 tipos de lugar:** `app/src/lib/tipos.ts` (`tipoDe()` según la categoría de Google y el nombre). Íconos en `app/src/ui/IconoTipo.tsx` y animaciones en `index.css`.
  - Los chips de filtro muestran ícono + nombre y solo aparecen los tipos que existen en tus lugares.
  - Ajuste: lo que no es comida (hotel, museo, centro comercial) usa el ícono de café.
- **Pasaporte con sellos variados:** `app/src/ui/Sello.tsx`.
  - Forma, tinta y rotación **fijas por lugar** (hash del id).
  - Borde de tinta gastada con filtro SVG.
  - El nombre se encoge si es largo.
  - Página con fondo tipo pasaporte, en dos columnas desordenadas.
- **Ficha con pestañas Info / Fotos / Menú:** `app/src/lib/fotos.ts`.
  - **Fotos:** busca el `placeId` una vez → Place Details (`photos`) → hasta 8 fotos (`media?skipHttpRedirect`). Se guardan en caché.
  - **Menú:** las fotos se envían a Gemini con un esquema JSON (secciones, platos, precios y en qué fotos está el menú). Queda en caché. Si no hay foto del menú, lo dice.
  - **No probado:** faltan las API keys. Cada llamada pasa por los topes diarios.

### Problemas encontrados y cómo se resolvieron
- *"Worker failed to load"* (MapLibre 6 con Vite): se importa el worker con `maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url` y `maplibregl.setWorkerUrl(...)`.
- **Mapa en blanco:** el CSS de MapLibre (`.maplibregl-map { position: relative }`) le quitaba la altura al contenedor. Se arregló con `.mapa-wrap.maplibregl-map { position: fixed; inset: 0 }`.
- `import maplibregl from` no funciona en v6: se usa `import * as maplibregl`.

### Pendiente
- **Instalar la v2 en el iPhone real** (comandos en 11).
- Probar fotos y menú cuando el usuario ponga las claves.
- Mejorar la clasificación con los `types` de Google Places cuando haya clave: hoy, muchos "Restaurante" genéricos salen como carnes.
- Evitar que burbujas "+N" se monten encima del marcador elegido.

---

## 2026-12-11 · Sesión 3: diseño v2 (íconos y pasaporte aprobados)

El usuario probó la app en su iPhone: "se ve súper bien". Pidió cuatro cambios y que primero se diseñen en el lienzo:
1. **Mapa en vez de radar**, con **íconos por tipo de lugar** animados: café con humito, pescado y carne en la parrilla, etc. Además, **separar los restaurantes por tipo**.
2. **Fotos** del restaurante en la ficha.
3. **Menú leído de las fotos** que suben los clientes.
4. **Sellos de pasaporte variados** y al azar (redondos, cuadrados, rectangulares, mancha de tinta…), como en un pasaporte real.

Se publicó en el lienzo la sección **"v2 · Mapa con íconos, fotos y menú, sellos variados"**:
- **Íconos animados (8 tipos):**
  - Café: humo.
  - Pescado y mar: parrilla con llamas.
  - Carnes: parrilla con llamas.
  - Mexicano: taco que rebota.
  - Italiano/pizza: queso que gotea.
  - Brunch/panadería: miel sobre pancakes.
  - Heladería: gota.
  - Bar/rooftop: burbujas.

  Cada uno en claro y oscuro. Respetan "reducir movimiento". Como marcador, el aro coral es Quiero ir y el aro salvia con ✓ es Ya fui.
- **Mapa claro y oscuro:** marcadores con ícono, burbuja de grupo "+12", punto azul de "tú", chips con íconos y hoja inferior con el más cercano.
- **Ficha:** foto grande, tira de fotos, pestañas Fotos / Menú / Info y menú leído por Gemini, con aviso y fotos de origen.
- **Pasaporte:** 7 formas de sello, 6 tintas, rotación al azar, borde gastado (filtro SVG de turbulencia) y fondo de página tipo pasaporte.

### Cómo se haría (análisis técnico)
- **Mapa real:**
  - Recomendado: **MapLibre GL + teselas gratis de OpenStreetMap** (por ejemplo OpenFreeMap), con un estilo propio en los colores de km0 (claro y oscuro). **Sin API key y sin costo.**
  - Alternativa: Google Maps JS (requiere clave y cobra por cargas de mapa después de la cuota gratis).
  - Los marcadores serían HTML con los SVG animados, con agrupación cuando se amontonan.
- **Tipos de restaurante:** se derivan de la categoría de Google ("Restaurante de mariscos", "Asador", "Pizzería"…) y del nombre, igual que hoy `grupoDe()`, ampliado a 8 tipos.
- **Fotos:** necesitan Google Places.
  1. Buscar el `placeId` de cada lugar (una sola vez; queda guardado).
  2. Pedir `photos` en Place Details.
  3. Bajar las fotos con Place Photos.

  Tiene costo por consulta dentro de la cuota gratis. Se guardan en caché y solo se piden al abrir la ficha.
- **Menú:**
  - Gemini mira las fotos del lugar, identifica cuáles son del menú y lo transcribe (platos y precios). Se guarda para no repetir.
  - Limitación: Places devuelve **máximo unas 10 fotos** por lugar y no siempre incluyen el menú. Si no hay foto del menú, la app lo dice.
  - Costo: centavos por lugar, una sola vez.
- **Sellos:** solo diseño y código. Forma, tinta y rotación salen **al azar, pero fijas por lugar** (semilla = id del lugar), para que no cambien cada vez.

---

## 2026-12-11 · Sesión 2: instalada en el iPhone real ✅

- iPhone del usuario (iPhone 17 Pro Max) conectado por cable: Xcode lo detectó como "connected".
- Xcode ya tenía el **Personal Team** del usuario (Apple ID gratis), con team `<TEAM_ID>`.
- Se compiló y firmó desde la terminal con `-allowProvisioningUpdates`. El bundle **`co.km0.app` estaba disponible**: no hubo que cambiarlo.
- Se instaló y abrió con `xcrun devicectl`: **"Launched application"**. No se vio el aviso de desarrollador no confiable.
- **Recordar:** con la cuenta gratis, la firma **vence a los 7 días**. Para renovarla, se conecta el iPhone y se repiten los comandos de "Reinstalar rápido" en 11.
- Pendiente: que el usuario confirme en el teléfono (permiso de ubicación, radar, modo oscuro) y cree las API keys (09).

---

## 2026-12-10 · Sesión 1b: simulador de iOS ✅

### Hecho y verificado en el simulador (iPhone 18 Pro, iOS 27.2)
- La app **compila y abre** como app nativa (Capacitor). El primer arranque tarda unos 10 s en el simulador.
- **Ícono Pin cero** y nombre **km0** en la pantalla de inicio.
- **Ubicación:** se cambió al **GPS nativo** (`@capacitor/geolocation`). Con la ubicación de la web salían **dos avisos de permiso** (iOS y "localhost"); ahora es uno solo, con el texto en español. Con GPS en El Poblado, Inicio muestra **"Cerca de mí" · 102 guardados en 15 km**.
- **Llavero (Keychain):** se guardó una clave de prueba → "Guardada ✓ ••••••1234" → se borró. Funciona.
  - **Hallazgo:** compilando sin firma (`CODE_SIGNING_ALLOWED=NO`), el llavero falla. Hay que compilar con firma ad-hoc (`CODE_SIGN_IDENTITY=-`). Ver 11.
- **Modo oscuro:** sigue al sistema (probado cambiando el simulador a oscuro).
- **Arreglos:**
  - Con el teclado abierto se oculta la barra inferior.
  - Puntos del radar más pequeños.
  - Las etiquetas de los anillos en diagonal, para que no se corten.
- Scripts nuevos: `npm run ios` (build + sync) y `npm run abrir-xcode`.
- Guía para instalar en el iPhone por cable: **brain/11-instalar-en-iphone.md**.

### Pendiente
- **Instalar en el iPhone real** (con el usuario: cable, Apple ID en Xcode, Modo de desarrollador).
- El usuario crea las **API keys** (Places y Gemini) con restricciones y topes (09) y prueba Agregar y Asistente con datos reales.
- Mejoras posibles:
  - Agrupar puntos del radar cuando se amontonan.
  - Importar más listas (Takeout).
  - Sellos de pueblo (06).
- El texto de las notas de voz con MediaRecorder dentro de la app iOS **no se probó** (necesita micrófono real).

---

## 2026-12-10 · Sesión 1: arranque del desarrollo (fase 1)

**Pedido del usuario:**
- Empezar a desarrollar, con la meta de **instalarla en el iPhone** mañana por cable.
- Dejar espacio para las **API keys** de Google Maps/Places y de Gemini, con seguridad y topes.
- Registrar todo en brain.
- Liberar memoria si hace falta.

### Hecho
- **Memoria:** el Mac tiene 8 GB. Se cerró **Google Chrome** (unos 700 MB) con permiso del usuario. Se dejaron abiertos Claude y superwhisper.
- **Datos reales:** se leyó la lista compartida "Café" de Google Maps desde el navegador. Salieron **127 lugares** con nombre, nota, dirección, **coordenadas**, calificación, reseñas y categoría. Están en `app/src/data/lista-cafe.json`.
  - 109 traen calificación y categoría; los demás quedan en `null`, porque la página no los mostró.
  - 4 filas eran solo direcciones sueltas y la app las ignora.
  - Hay lugares cerrados (temporal o permanentemente) y la app los marca.
  - Hallazgo útil: la página de una lista compartida trae todo en `window.APP_INITIALIZATION_STATE` (un string que empieza con `)]}'` y contiene `placelists/list`). Ver 08.
- **App creada** en `app/` con React + TypeScript + Vite. Arquitectura en 08.
- **Pantallas funcionando:**
  - **Inicio:** radar logarítmico, filtros por categoría, "Por visitar", filtro 4,5★/200+, vista Radar/Lista, tarjeta del más cercano, lista por distancia.
  - **Ficha del lugar:** calificación, reseñas, si pasa el filtro, Quiero ir / Ya fui, Ver en Maps, Cómo llegar, nota personal y quitar.
  - **Pasaporte:** sellos de los lugares con "Ya fui" (con fecha), pestañas por país y progreso por lista. Los sellos de pueblo aparecen como "próximamente".
  - **Países:** agrupa por país y ciudad; tocar una ciudad centra el radar ahí.
  - **Agregar:** nota de voz (MediaRecorder), foto, video, texto o link.
    - Sin claves: link de Google Maps + nombre.
    - Con claves: Gemini → Places → filtro → revisión por país.
  - **Asistente:** chat con Gemini sobre tus lugares, más búsqueda externa con Places y tu filtro.
  - **Ajustes:**
    - Tema (sistema, claro u oscuro) y filtro de calidad.
    - **API keys**: Places y Gemini, guardadas en el llavero de iOS.
    - Modelo de Gemini.
    - **Topes diarios** (100 Places y 40 Gemini por defecto) con el uso de hoy.
    - Restablecer datos.
- **Modo claro y oscuro** probados en el navegador (oscuro sigue al sistema).
- **iOS:** proyecto nativo con **Capacitor 8** (`app/ios/`), bundle **`co.km0.app`**. Se agregaron los textos de permisos (ubicación, micrófono, cámara, fotos) y el **ícono Pin cero** de 1024 px.
- Documentos nuevos en brain: 08 (arquitectura), 09 (seguridad y claves) y esta bitácora.

### Verificado
- `npm run build` compila sin errores de TypeScript.
- Revisado en el navegador, a tamaño de celular:
  - Inicio con 127 lugares reales y radar.
  - Ficha → "Ya fui" → aparece el sello en Pasaporte.
  - Ajustes, modo claro y modo oscuro.

### No verificado todavía
- Llamadas reales a Google Places y Gemini: no hay claves aún.
- Grabar voz dentro de la app de iOS: falta probarlo en el simulador o en el iPhone.

### Pendiente inmediato
- Compilar y probar en el **simulador de iOS** (ver la siguiente entrada si se logró).
- **Instalar en el iPhone por cable** (necesita al usuario: conectar el teléfono, confiar en el Mac y elegir su Apple ID en Xcode → Signing).
