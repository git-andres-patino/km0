# 11 · Instalar km0 en el iPhone (por cable)

Se usa una **cuenta de Apple gratis**: no hace falta el programa de desarrollador de 99 USD.
Limitación: con la cuenta gratis, la app **caduca a los 7 días**. Para renovarla, se conecta el iPhone y se vuelve a darle ▶ en Xcode; los datos se conservan.

## Pasos (unos 10 minutos la primera vez)
1. **Preparar la app** en el Mac:
   ```bash
   cd ~/Documents/claude/mapa/app
   npm run ios
   npm run abrir-xcode
   ```
2. **Conectar el iPhone** por cable. En el iPhone, tocar **"Confiar en este ordenador"** y poner el código.
3. **Activar el Modo de desarrollador** en el iPhone:
   - Ajustes → Privacidad y seguridad → **Modo de desarrollador** → activar.
   - El iPhone se reinicia; al volver, confirmar.
   - Si la opción no aparece, aparece después del paso 5.
4. **En Xcode** (se abrió con el paso 1):
   - Clic en el proyecto **App** (columna izquierda) → target **App** → pestaña **Signing & Capabilities**.
   - Marcar **Automatically manage signing**.
   - En **Team** elegir tu Apple ID: *Add an Account…* si no aparece. Eso crea un "Personal Team".
   - Si Xcode dice que el **Bundle Identifier `co.km0.app` no está disponible**, cambiarlo a algo único, por ejemplo `co.km0.app.tunombre`. **Importante:** usar ese mismo ID en la restricción de la API key de Places (ver 09) y en `BUNDLE_ID` de `app/src/lib/places.ts`.
5. Arriba en Xcode, elegir **tu iPhone** como destino y darle **▶ (Run)**.
6. La primera vez el iPhone dice **"Desarrollador no confiable"**:
   - Ajustes → General → **VPN y gestión de dispositivos** → tu Apple ID → **Confiar**.
   - Volver a darle ▶ en Xcode.
7. Abrir **km0**:
   - Permitir la **ubicación** ("Al usar la app").
   - Ir a ⚙️ **Ajustes** → pegar las API keys cuando las tengas (ver 09 para crearlas con restricciones y topes).

## Si algo falla
- *"Untrusted Developer"* → paso 6.
- *"Developer Mode disabled"* → paso 3.
- *"Failed to register bundle identifier"* → cambiar el Bundle ID (paso 4).
- Cambié código y quiero verlo en el iPhone → `npm run ios` y ▶ en Xcode.

## Probar en el simulador (sin iPhone)
```bash
cd app && npm run ios
cd ios/App && xcodebuild -project App.xcodeproj -scheme App -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath /tmp/km0-dd \
  CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= build
xcrun simctl install booted /tmp/km0-dd/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl launch booted co.km0.app
```
Ojo: hay que compilar **con firma ad-hoc** (`CODE_SIGN_IDENTITY=-`). Si se compila con `CODE_SIGNING_ALLOWED=NO`, el **llavero falla** ("No se pudo guardar"). Esto ya se comprobó.

## Reinstalar rápido desde la terminal (ya probado el 2026-12-11)
Con el iPhone conectado y desbloqueado:
```bash
cd ~/Documents/claude/mapa/app && npm run ios
cd ios/App && xcodebuild -project App.xcodeproj -scheme App -configuration Debug \
  -destination 'id=<UDID_DEL_IPHONE>' -derivedDataPath /tmp/km0-dev \
  DEVELOPMENT_TEAM=<TEAM_ID> CODE_SIGN_STYLE=Automatic -allowProvisioningUpdates build
xcrun devicectl device install app --device <UDID_DEL_IPHONE> /tmp/km0-dev/Build/Products/Debug-iphoneos/App.app
xcrun devicectl device process launch --device <UDID_DEL_IPHONE> co.km0.app
```
(`<UDID_DEL_IPHONE>` es el iPhone del usuario y `<TEAM_ID>` su Personal Team. Para listarlos: `xcrun devicectl list devices`. Los valores reales del dueño están en `brain/privado/datos-personales.md`, que no se sube al repo.)
