# Moodle App

Aplicación móvil Android (React Native + Expo) para estudiantes de Moodle: cursos, actividades, entrega de
tareas, foros, recursos y notificaciones push. Inicia sesión con Google y funciona parcialmente sin conexión.

Necesita el backend en ejecución: [Moodle-Backend](https://github.com/AbrahamzzZ/Moodle-Backend).

**Manual de usuario y técnico:** [docs/Manual_Tecnico.docx](docs/Manual_Tecnico.docx)

Consulta el manual para conocer las funciones de estudiantes y docentes, la búsqueda y el uso de recursos sin conexión.

## Requisitos

- Node.js 18 o superior y Git
- Java JDK 17
- Android Studio con Android SDK
- Un teléfono Android con **modo desarrollador** y **depuración USB** activados

La app usa módulos nativos (Google Sign-In, notificaciones): **no funciona en Expo Go** y se recomienda un
dispositivo físico en lugar de un emulador.

## Configuración

**1. Clonar e instalar dependencias**

```bash
git clone https://github.com/Noelly33/Moodle_app.git
cd Moodle_app
npm install
```

**2. URL del backend**

Copiar `.env.example` a `.env` y poner la IP de la PC en la red local (ver con `ipconfig`), no `localhost`:

```env
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000/api
```

El celular y la PC deben estar en la misma red Wi-Fi.

**3. Firebase y Google Sign-In**

Al clonar, la app no compila ni permite iniciar sesión hasta configurar estos servicios:

- Colocar `google-services.json` en la raíz del proyecto. Se descarga de Firebase (*Configuración del proyecto →
  app Android*) o se pide al equipo. **No se sube al repositorio.**
- Registrar la huella SHA-1 con la que se firma la app (se obtiene con `cd android && gradlew signingReport`
  después de la primera compilación) en Google Cloud y en Firebase.

El paso a paso, tanto para unirse al proyecto existente como para configurar proyectos propios, está en el
[manual](docs/Manual_Tecnico.docx), sección 12, "Configurar Firebase, Google Sign-In y Expo".

## Ejecutar

Con el teléfono conectado por USB:

```bash
npx expo run:android
```

Compila la app y la instala en el teléfono. Después, para el día a día:

```bash
npx expo start
```

y abrir la app instalada. Volver a ejecutar `npx expo run:android` solo al agregar librerías nativas o cambiar
`app.json`. Si se cambia el `.env`, reiniciar con `npx expo start --clear`.

Después de actualizar el código, recarga la app desde Expo. Para cambios de librerías nativas o de `app.json`, compila e instala de nuevo con `npx expo run:android`.

## Problemas frecuentes

| Problema | Solución |
|---|---|
| "No se pudo conectar con el servidor" | Revisar que el backend esté corriendo, la IP del `.env` y permitir Node.js en el firewall de Windows |
| "Usuario no existe en Moodle" | Crear el usuario en Moodle con el mismo email de la cuenta de Google |
| Error de Java/JDK al compilar | Verificar JDK 17 y que `android/local.properties` tenga `sdk.dir=C:\\Users\\TU_USUARIO\\AppData\\Local\\Android\\Sdk` |
| Error de Google Sign-In | Registrar la SHA-1 del equipo en Google Cloud |

Más casos en el [manual](docs/Manual_Tecnico.docx), sección 13.
