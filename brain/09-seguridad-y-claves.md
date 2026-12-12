# 09 · Seguridad de las API keys y topes de gasto

El usuario pide dos cosas: **que no le roben las claves** y **que nunca llegue una facturota**. Hay tres capas de protección.

## Estado real (configurado el 11 dic 2026)
- **Proyecto `km0 IA`** (`<id-proyecto-gemini>`, número <número-proyecto-gemini>): clave **«km0 app»**.
  - **Desde el 12 dic 2026 tiene facturación** (cuenta «km0»), a pedido del usuario.
  - **Límite de inversión «Gemini km0 corte 20 mil»**: 17.000 COP/mes, solo proyecto km0 IA + servicio Gemini API, con avisos al 50/80/100 %. Estado: "Configurado".
  - Al llegar al límite, Google **pausa Gemini** y lo reanuda el 1 del mes siguiente.
  - Se puso 17.000 y no 20.000 porque el corte no es instantáneo (Google avisa que puede facturar un pequeño excedente).
  - En ese proyecto solo está habilitada "Gemini API": ningún otro servicio puede cobrar.
- **Prepago obligatorio (descubierto el 12 dic):** AI Studio dice "Se requiere prepago para esta cuenta de facturación". Sin créditos, Gemini responde **402**.
  - Se compran en AI Studio → Facturación → "Configurar prepago": COP 15.000, 60.000, 300.000 u otro importe.
  - Los créditos no se reembolsan y vencen al año.
  - Saldo de prepago cargado el 11 dic 2026 (verificado; recarga automática desactivada).
  - **Recarga automática: APAGADA siempre.** Con prepago sin recarga, lo máximo que se puede gastar es el saldo cargado: es el tope más duro posible. El límite de inversión de 17.000 COP queda como segunda barrera.
- **Peor caso, aunque roben las claves:** Gemini ≈ 17.000 COP + un pequeño excedente al mes; Places ≈ $0, porque las cuotas diarias de Google (30/día por tipo) dan 930/mes, por debajo de las 1.000 gratis de cada SKU.
- **Proyecto `<id-proyecto-places>`** (Google Cloud): Places API (New) habilitada; cuenta de facturación **«km0»** (<cuenta-facturacion>, tarjeta del usuario).
  - Clave **«km0 Places iOS»**: restringida a **Places API (New)** y a **apps iOS `co.km0.app`** (la app manda el encabezado `X-Ios-Bundle-Identifier`). Desde un navegador da 403: es lo esperado.
  - **Cuotas diarias en Google** (IAM → Cuotas): `SearchTextRequest` 30, `GetPlaceRequest` 30, `GetPhotoMediaRequest` 30; `AutocompletePlacesRequest`, `SearchNearbyRequest`, `LookupMediaRequest`, `LookupReviewPostsRequest`, `LookupUserContentSummaryRequest` en 0. Google da 1.000 gratis al mes por SKU Enterprise (5.000 Pro, 10.000 Essentials): 30×31 = 930 nunca pasa del cupo gratis.
  - **Presupuesto «km0 tope gasto»**: 4.000 COP/mes, alertas por correo al 50/90/100 %. El "límite de inversión" que pausa servicios **no está disponible para Places** (solo Gemini, Vertex, Cloud Run, Functions).
- Las claves **no** están en el brain ni en el código: se copian de AI Studio / Credenciales y se pegan en Ajustes (llavero del iPhone).
- La app **nunca** llama a Google en segundo plano: solo cuando el usuario toca algo.

## Capa 1 · Dónde vive la clave
- Se pega en **km0 → Ajustes → API keys**. Nunca en el código, nunca en git, nunca en el chat.
- En el iPhone se guarda en el **llavero de iOS (Keychain)**, cifrada por el sistema, con el plugin `@aparajita/capacitor-secure-storage`.
- En el navegador (modo desarrollo) cae a `localStorage`, que no es seguro. La app lo advierte en pantalla.

## Capa 2 · Restringir la clave en Google (la más importante)
Aunque alguien sacara la clave, no le serviría.

### Google Places (Google Cloud Console → APIs y servicios → Credenciales)
1. Crear un proyecto, por ejemplo "km0", y activar **Places API (New)**.
2. Crear una API key y editarla:
   - **Restricción de aplicación:** *Apps de iOS* → bundle ID **`co.km0.app`**. La app envía el encabezado `X-Ios-Bundle-Identifier`.
   - **Restricción de API:** solo **Places API (New)**.
3. **Cuotas** (APIs y servicios → Places API (New) → Cuotas): bajar "solicitudes por día" a un número pequeño, por ejemplo **200 al día**. Este es el **tope duro**: Google deja de responder al pasarlo.
4. **Presupuesto y alertas** (Facturación → Presupuestos): crear un presupuesto de, por ejemplo, **USD 5 al mes**, con alertas al 50 %, 90 % y 100 %.
   - Ojo: el presupuesto **solo avisa, no corta**. El corte real son las cuotas del paso 3.

### Gemini (Google AI Studio → Get API key)
1. Crear la clave en un proyecto propio. Si se usa el nivel gratis, no hay cobro: al pasar el límite responde error 429.
2. Si se activa la facturación: en Google Cloud, **Generative Language API → Cuotas**, poner un límite diario de solicitudes y tokens, y un presupuesto con alertas.
3. Restricción de API: solo **Generative Language API**.

## Capa 3 · Topes dentro de km0
- Actualizado 11 dic: Places **30/día** (máx. editable 60) y **techo fijo de 900/mes** (no editable); Gemini 40/día (máx. 200), 1.000/mes. Fotos: 4 por lugar. Código: `app/src/lib/topes.ts`.
- **Probar conexión (gratis)** en Ajustes: Gemini lista modelos (no gasta cuota); Places hace Text Search pidiendo solo `places.id` (SKU "IDs Only", sin costo). Código: `app/src/lib/probar.ts`.

- **Ajustes → Topes diarios**: por defecto **100 llamadas/día a Places** y **40 a Gemini**.
- Antes de cada llamada paga, `lib/topes.ts` cuenta y **bloquea** si se pasó el tope. Muestra "Llegaste al tope diario… se reinicia mañana".
- Los filtros, el radar y los botones de Maps **no gastan nada**.

## Lo que NO se hace
- No hay servidor propio con claves.
- No se registra ni se envía la clave a ningún lugar distinto de Google.
- No se piden ni se escriben claves en el chat con la IA.
