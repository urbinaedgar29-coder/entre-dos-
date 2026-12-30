# Guía paso a paso: Convertir Entre Dos en APK nativo con Capacitor + FCM

Este repositorio ya incluye `capacitor.config.json` y un ejemplo de Cloud Functions (`functions-example/index.js`) para notificaciones push reales en segundo plano.

## 1. Requisitos en tu computadora
- **Node.js 20+**
- **Git**
- **Android Studio** (con Android SDK instalado)

## 2. Clonar y preparar Capacitor
Después de conectar y subir el proyecto con el botón **GitHub** de AI Studio:

```bash
git clone <TU_URL_DEL_REPOSITORIO_GITHUB>
cd <CARPETA_DEL_REPOSITORIO>
npm install
npm install @capacitor/core @capacitor/android @capacitor/push-notifications
npm install -D @capacitor/cli
npm run build
npx cap add android
npx cap sync android
```

## 3. Conectar tu proyecto Firebase (`decent-mapper-h3zd3`)
1. Ve a **Firebase Console** → tu proyecto `decent-mapper-h3zd3` → **Configuración del proyecto**.
2. Agrega una **app Android** con el nombre de paquete:
   `com.entredos.app`
3. Agrega las huellas **SHA-1** y **SHA-256** de tu keystore de depuración/firma (necesarias para Google Login):
   ```bash
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
   ```
4. Descarga `google-services.json` y colócalo en:
   `android/app/google-services.json`
5. Para notificaciones push nativas en el celular:
   - En `android/app/build.gradle`, asegúrate de aplicar `com.google.gms.google-services`.
   - Inicializa `PushNotifications` de `@capacitor/push-notifications` en la app para pedir permiso, obtener el token FCM y guardarlo en `users/{uid}/devices/{tokenId}`.
   - Despliega `functions-example/index.js` con `firebase init functions` y `firebase deploy --only functions` (requiere plan Blaze en Firebase).

## 4. Generar el APK en Android Studio
```bash
npx cap open android
```
Dentro de Android Studio:
1. Espera a que termine de sincronizar Gradle.
2. Ve al menú **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
3. Cuando termine, pulsa **Locate** para obtener `app-debug.apk` e instalarlo en tu teléfono y el de tu pareja.

## 5. Cada vez que actualices el código web
```bash
git pull
npm run build
npx cap sync android
```
