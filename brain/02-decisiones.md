# 02 · Registro de decisiones

Formato: fecha · decisión · por qué. Las más nuevas van al final.

## 8 dic 2026

| # | Decisión | Por qué |
|---|---|---|
| 1 | Hacer una **app propia** en vez de seguir solo con Google Maps | Google no da listas "solo tuyas", ni etiquetas, ni estados. Además, su API no deja leer ni escribir las listas guardadas. |
| 2 | Será una **app web instalable en el celular** (PWA) | Es lo más simple para una sola persona; no hay que publicarla en tiendas. |
| 3 | La **navegación se delega a Google Maps** con links "Ver en Maps" y "Cómo llegar" | Google ya resuelve rutas muy bien, y los links no cuestan nada. |
| 4 | Las listas de Google se **importan una vez**, con Google Takeout o leyendo la lista compartida | No hay API para sincronizar. Desde la importación, km0 es la lista principal. |
| 5 | **Filtro de calidad:** 4,5★ o más y 200 reseñas o más (alternativa: 4★ con 250+) | Es la preferencia personal del usuario. El filtro lo aplica el código, no la IA. |
| 6 | **Solo Gemini** como IA (API key), multimodal | Entiende voz, fotos, videos y texto con un solo proveedor. Un video de 1 minuto cuesta cerca de medio centavo de dólar con Flash. Se descartó Claude API para la app porque no recibe video. |
| 7 | **Google Places API** para verificar lugares (calificación, reseñas, coordenadas, fotos) | Funciona en todo el mundo. Para uso personal, la cuota gratuita alcanza. |
| 8 | La IA **solo se usa cuando el usuario la llama**; los filtros y los botones son código | Para mantener el costo en centavos al mes. |
| 9 | **Cualquier país**: si se dice el país o la ciudad, se busca allí; si no, primero cerca, y si hay duda se pregunta | El usuario guarda lugares de México, Guatemala, etc. |
| 10 | **Fase 1 = solo restaurantes y cafés**; hoteles y turismo después | Para empezar con algo concreto. |
| 11 | Inicio con **radar** (tú en el centro, anillos de distancia) en vez de un mapa común | Es la propuesta distintiva; UX Pilot llegó a la misma idea. |
| 12 | Estilo **sutil**: base neutra con un acento usado con mesura, nada muy colorido | Preferencia explícita del usuario. |
| 13 | **Modo oscuro obligatorio** en todas las pantallas | Preferencia explícita: "muy importante". |
| 14 | Dirección visual final: **"sutil"**, con estructura de UX Pilot reconstruida en el lienzo propio | Fue la que más gustó, ajustada a menos color. |
| 15 | **No pagar UX Pilot.** Solo plan gratis; lo que genere se reconstruye en el lienzo propio | No depender de herramientas pagas. El MCP de UX Pilot se desconectó para no gastar tokens. |
| 16 | **Nombre: Kilómetro Cero, marca corta km0** | No se amarra a la comida, sirve para hoteles y turismo, y "tú eres el km 0". Se descartaron Brújula, Sobremesa, Antojo, Rumbo, Sello, Baquiano, Andanza, Querencia, Joya, Pinta, Allá, entre otros. |
| 17 | **Logo: "Pin cero"**, el cero de km0 estirado como pin de mapa, en coral | Es el más simple y se reconoce en tamaño pequeño. |
| 18 | **Desarrollo en pausa**; primero se deja todo documentado en este brain | Decisión del usuario. |
| 19 | Sellos: **no** mostrar en gris todos los restaurantes posibles; **sí** una colección finita de **pueblos/municipios** | Una lista infinita de restaurantes no tiene sentido; los pueblos sí son una colección que se puede completar. Ver 06. |

## 10 dic 2026

| # | Decisión | Por qué |
|---|---|---|
| 20 | La app se construye con **React + TypeScript + Vite** y se empaqueta como **app nativa de iOS con Capacitor 8** (además de PWA) | El usuario quiere probar en el **simulador de iOS** e instalarla en su iPhone **por cable**. Una PWA sola no se instala por cable. |
| 21 | Las **API keys las pone el usuario en Ajustes** y se guardan en el **llavero de iOS** | Seguridad: nunca en el código ni en el chat. Ver 09. |
| 22 | **Tres capas contra cobros**: restricción de la clave (bundle `co.km0.app` + una sola API), cuotas y presupuesto en Google, y topes diarios dentro de la app | Pedido explícito del usuario: "que no nos salga una facturota". |
| 23 | Bundle ID **`co.km0.app`** | Es neutral, sin datos personales. Debe coincidir con la restricción de la clave de Places. |
| 24 | Semilla de datos = la **lista "Café" real** (127 lugares con coordenadas), leída de la lista compartida | Para empezar con datos reales sin esperar a Takeout. |

## 11 dic 2026

| # | Decisión | Por qué |
|---|---|---|
| 25 | Inicio pasa de **radar a mapa**, con **marcadores con ícono animado por tipo de lugar** | El radar "se ve raro"; un mapa se entiende mejor. |
| 26 | **8 tipos de lugar** con ícono animado: café (humo), pescado y mar (parrilla con llamas), carnes (parrilla con llamas), mexicano, italiano/pizza, brunch/panadería, heladería y bar/rooftop. **Aprobados por el usuario.** | Para identificar rápido qué es cada lugar y separar los restaurantes por tipo. |
| 27 | **Sellos de pasaporte variados**: 7 formas, 6 tintas, rotación al azar (fija por lugar) y borde gastado. **Aprobado: "así es como lo quiero ver".** | Que se sienta como un pasaporte real. |
| 28 | Mapa con **MapLibre + teselas gratis de OpenStreetMap** y estilo propio claro y oscuro (propuesta; Google Maps queda como alternativa) | Sin API key ni costo. |
| 29 | **Fotos** (Places Photos) y **menú leído por Gemini** de las fotos, guardados en caché y pedidos solo al abrir la ficha | Pedido del usuario, con el menor costo posible. Requiere la API key de Places. |
| 30 | **Dos proyectos de Google** (11 dic 2026): **«km0 IA»** (Gemini, **sin facturación** → plan gratis, no puede cobrar) y **«km0 Mapas»** (Places, con facturación «km0»). | Si Gemini estuviera en un proyecto con tarjeta, pasaría a plan pago. Separarlos garantiza Gemini gratis. |
| 31 | **Topes duros en Google para Places**: búsquedas de texto, detalles y fotos en **30/día**; Autocomplete, Nearby y Lookup* en **0**. En la app: 30/día y **techo fijo de 900/mes**, solo 4 fotos por lugar. | 30×31 = 930 < 1.000 gratis al mes por SKU: Google corta antes de cobrar. El usuario no quiere sorpresas "de noche". |
| 32 | **Menú y fotos guardados con fecha** ("consultado hace X"); a los **6 meses** se marca en rojo y se sugiere volver a leer. "Volver a leer" pide confirmación. | No gastar dos veces en lo mismo; un menú no cambia en días. |
| 33 | **Links de redes sin iniciar sesión**: YouTube (Gemini ve el video), TikTok (texto público del post). Instagram/Facebook: se intenta la descripción pública y, si Meta la bloquea, se pide pantallazo o grabación. **Nunca** se piden contraseñas de redes. | Meta bloquea leer sin app aprobada; loguearse con la cuenta del usuario arriesga bloqueos. |
| 34 | **Botón "Compartir → km0"** (extensión de iOS) para links y texto. Abre km0 en Agregar con el link pegado y busca solo. | Es lo más natural: compartir desde la red sin copiar/pegar. |
| 35 | **`node_modules` excluida de iCloud con el atributo `com.apple.fileprovider.ignore#P`** (`xattr -w 'com.apple.fileprovider.ignore#P' 1 node_modules`). El truco `.nosync` + enlace no sirvió: `npm install` volvió a crear la carpeta y iCloud metió 13.000 copias "archivo 2". | La carpeta Documentos está en iCloud; con el disco lleno macOS desalojaba archivos y rompía la compilación. |
| 36 | **Sección Dormir aprobada** (11 dic 2026): 5 tipos (hotel, ecohotel, glamping, cabaña, resort) con color e ícono animado propios; marcador "casita" con precio; selector Comer \| Dormir \| Hacer; filtros Piscina / Cerca al mar / Todo incluido. Los datos de piscina, mar, comida, servicios y precio los busca **Gemini con búsqueda de Google** (gratis) al guardar el hospedaje y se guardan con fecha. | Pedido del usuario: distinguir tipos de un vistazo y ver lo importante sin abrir Google. |
| 37 | **Importar todas las listas de Google Maps** (11 dic 2026) en `app/src/data/listas-google.json`, clasificadas a mano por tipo. Se fusionan con lo existente: mismo sitio = < 8 m, o < 60 m con alguna palabra del nombre en común. Se importa una sola vez por teléfono. Los de "hacer" (miradores, iglesias, talleres…) quedan guardados para la futura sección Hacer. | El usuario quiere todo lo suyo en km0, sin duplicados. |
| 38 | **Ocasiones** en cada lugar: ❤️ Para una cita y 🎉 Para eventos. Filtro en Inicio y botones en la ficha. Las listas de citas del usuario quedan marcadas como cita. | Pedido del usuario: saber a dónde llevar a alguien y dónde hacen eventos. |
| 39 | **"Completar datos" en Ajustes, por tandas y solo cuando el usuario toca el botón.** Calificaciones con Places y piscina/mar/precio de hospedajes con Gemini; **siempre deja 10 consultas libres** del día y respeta el techo del mes. Places solo se acepta si el resultado está a < 400 m del sitio guardado. | Completar 215 calificaciones y 87 hoteles sin pasar del cupo gratis ni gastar de noche. |
| 40 | **Modelo de Gemini por defecto: Flash Lite** (`gemini-flash-lite-latest`, con respaldo automático si el nombre no existe). Hospedajes con búsqueda: `gemini-2.5-flash-lite` (reemplazado el 12 dic por `gemini-flash-lite-latest`: Google retiró los 2.5). Tope de Gemini en la app: 200 al día y 6.000 al mes. | En el plan gratis, Flash solo da 20 consultas al día (5 por minuto) y Flash Lite da 500 al día (15 por minuto). La búsqueda en Google gratis solo existe en los modelos 2.x (1.500 al día); en los 3.x es 0. |
| 41 | **Selector Todo \| Comer \| Dormir \| Hacer, con "Todo" por defecto.** "Hacer" ya está activo con el tipo `plan` (montaña con bandera): miradores, Catedral de Sal, spas, talleres… Desde Países, la ciudad abre en "Todo" y encuadra todos sus lugares. | El usuario quiere ver todo junto, no solo comer o dormir. |
| 42 | **Gemini de pago con corte duro** (12 dic 2026): proyecto km0 IA vinculado a la cuenta «km0» con **límite de inversión de 17.000 COP/mes** (Google pausa el servicio al llegar; objetivo: no pasar de 20.000 con IVA o excedente). Reemplaza la parte de la decisión 30 que decía "km0 IA sin facturación". | El plan gratis daba muy poco (Flash: 20 al día; sin búsqueda en Gemini 3). Uso esperado: de 2.000 a 16.000 COP/mes. |
| 43 | **"Qué dice la gente" en cada ficha**: Google Places (detalles con reseñas + `reviewSummary`) y Gemini lo resume en una frase + 👍/👎. Se pide uno por uno desde la ficha y se guarda con fecha. | El usuario quiere ver la calificación lugar por lugar y un resumen súper claro de las opiniones. |
| 44 | **Tres estados por lugar: Guardado (neutro, por defecto), Quiero ir y Ya fui.** Mirar un lugar no lo marca; los botones se quitan al tocarlos otra vez. | El usuario solo estaba mirando y la app ya lo marcaba como "Quiero ir". |
| 45 | **Sección propia "Iglesia" (Iglesia Universal)**, aparte de Hacer: ícono de corazón con paloma, color rojo y sello especial en el pasaporte. Las sedes de Antioquia se buscaron a mano en Google Maps (sin API ni Gemini). | Categoría especial con su propio ícono y sello. |
