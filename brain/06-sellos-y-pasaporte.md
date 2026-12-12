# 06 · Sellos y pasaporte

> Es una propuesta: falta que el usuario confirme los detalles marcados en 07-pendientes.

## Idea
Cada visita deja un **sello** en tu pasaporte. Los sellos son la parte emocional de la app: dan ganas de ir a lo que tienes guardado y de conocer pueblos nuevos.

## Dos tipos de sello

### A. Sello de lugar (restaurante, café y más adelante hotel)
- Aparece cuando marcas un lugar como **Ya fui**.
- **No se muestran en gris todos los restaurantes del mundo** (no tiene sentido).
- Solo se ven en gris los lugares **de tus listas** que siguen en *Quiero ir*. Es una lista finita y tuya, y sirve como motivación.

### B. Sello de pueblo (municipio) ⭐
- Es una **colección finita** que sí tiene sentido mostrar completa, en gris lo que falta.
  - Colombia: unos 1.100 municipios, agrupados por departamento (Antioquia tiene 125).
  - Más adelante, otros países con su propia división.
- Mostrar el progreso: "Antioquia 12 / 125".
- Se desbloquea **demostrando que llegaste**: una foto de la **iglesia** (o del parque principal o un sitio emblemático).

## Cómo se confirma que llegaste a un pueblo

| Caso | Cómo se verifica | Resultado |
|---|---|---|
| Foto tomada **desde la app** | La app toma la **ubicación GPS** en el momento de la foto y revisa que esté dentro del municipio | Sello **verificado ✓** |
| Foto subida desde la **galería** con datos de ubicación (EXIF) | Se leen la ubicación y la fecha guardadas en la foto | Sello **verificado ✓** |
| Foto **sin ubicación** (WhatsApp e Instagram la borran) | Gemini mira la foto y **sugiere** qué iglesia o pueblo es, y la app **pregunta**: "¿Esta iglesia es de San Rafael?" | Sello **manual**, con un acabado distinto (sin el aro de verificado) |

Es una app personal, así que el sistema confía en el usuario. La marca ✓ solo distingue lo comprobado con GPS.

## Imágenes de los sellos con Gemini
- **Se generan en el momento de desbloquear** el sello, no antes. Así no hay que crear miles por adelantado.
- **Diseño mitad código, mitad IA**, para que todos se vean de la misma familia:
  - **El marco lo dibuja el código** (SVG): círculo doble, nombre del lugar, fecha, código del país y ✓ si está verificado.
  - **Gemini solo dibuja la ilustración del centro**, con un estilo fijo, usando tu foto de referencia.
- Cada sello se genera **una sola vez** y se guarda para siempre. Cuesta pocos centavos por sello (verificar el precio del modelo de imagen).

### Borrador del prompt para la ilustración
```
Ilustración para el centro de un sello de pasaporte, estilo grabado a una tinta,
líneas limpias, sin texto, fondo transparente, composición circular centrada.
Color único: coral #E8573A sobre fondo claro (variante oscura: #F07155).
Motivo: {iglesia de San Rafael, Antioquia | fachada del restaurante X}.
Usa la foto adjunta como referencia de la forma, simplificada y estilizada.
```

### Qué se guarda por sello
`tipo (lugar|pueblo) · id del lugar o código del municipio (DIVIPOLA en Colombia) · fecha · método (gps|exif|manual) · lat/lng · url de la imagen`

## Datos que se necesitan para los pueblos
- Lista oficial de municipios de Colombia: **DIVIPOLA (DANE)**, que es pública.
- Límites geográficos de cada municipio (GeoJSON abierto), para validar el GPS.
- Más adelante: los equivalentes de México (INEGI), Guatemala, etc.

## ¿Se crean ya?
**No.** La recomendación es dejar **definido el estilo** (este documento) y generar los sellos cuando la app exista, en el momento de cada visita. Si se quiere ver un ejemplo antes, se pueden generar 2 o 3 de muestra (por ejemplo Medellín, Guatapé y San Rafael) para aprobar el estilo.
