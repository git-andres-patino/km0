# 07 · Pendientes

- **Respaldo de los datos** (hoy todo vive solo en el iPhone). Opción 1: copia diaria automática en Archivos (últimas 7) + botones Exportar/Restaurar; se puede enviar a Google Drive desde el menú de compartir. Opción 2: subida automática a Google Drive con inicio de sesión de Google (OAuth). El usuario decide cuál.
- ⚠️ **(15 dic 2026) Bajar otra vez la cuota de Google Places `SearchTextRequest per day` de 100 a 30, y `MAX_DIA.places` de 100 a 60 en `app/src/lib/topes.ts`.** Se subió temporalmente para completar calificaciones (bitácora, sesión 15).

## Preguntas abiertas
- [ ] **Sellos:** ¿solo la iglesia, o también el parque principal o cualquier sitio emblemático?
- [ ] **Sellos:** ¿generar 2 o 3 de muestra antes de construir, para aprobar el estilo?
- [ ] **Sellos de pueblo:** ¿empezar solo con Antioquia o con toda Colombia?
- [ ] ¿Qué servicio usar para la base de datos y las imágenes? (Supabase, Firebase u otro con plan gratis)
- [ ] ¿Importar todas las listas de Google con Takeout o solo la lista "Café"?
- [ ] Hoteles (fase 2) y turismo (fase 3): definir qué datos mostrar (precios, actividades, charcos…).
- [ ] Revisar disponibilidad del nombre **km0 / Kilómetro Cero** solo si algún día se publica. Hoy existen "KmCero" (turismo local, Product Hunt), "Kilometro Cero" (deportes, Chile) y "Mi Viaje KmCero" (aseguradora).

## Antes de construir
1. El usuario crea las cuentas de Google Cloud (Places) y Google AI Studio (Gemini), con tope de gasto.
2. Exportar las listas de Google Maps (Takeout → Guardado).
3. Revisar los precios actuales de Gemini (Flash y el modelo de imagen) y de Places.

## Orden sugerido de construcción
1. Base: importar listas, radar y lista, filtros, estados, modo claro y oscuro.
2. Agregar por texto o link, más Places y el filtro.
3. Agregar por voz, foto y video (Gemini) y la pantalla Revisar.
4. Asistente.
5. Pasaporte: sellos de lugar.
6. Sellos de pueblo, con verificación por foto y GPS.
7. Países y viajes.
