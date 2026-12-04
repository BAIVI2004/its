# gits-mobile

App móvil de asistencia para el profesor, construida con **React Native + Expo (SDK 57)**,
**Expo Router** y **TypeScript**. Consume el backend NestJS de GITS (login, dictados,
estudiantes, clases y asistencia) y suma las capacidades del dispositivo trabajadas en la
cursada: **cámara, galería, procesamiento de imágenes y lectura de QR**.

## Funcionalidades

- Login de profesor con sesión persistida en `expo-secure-store`.
- Listado de materias (dictados) del profesor autenticado.
- Detalle de materia como centro de navegación.
- Estudiantes inscriptos por dictado.
- Toma de asistencia: crear clase, marcar estados y guardado masivo + cierre.
- Historial de clases.
- **Cámara y galería** (`expo-image-picker`): capturar o elegir una imagen, ver metadatos y
  descartarla.
- **Cámara embebida** (`expo-camera`): `CameraView` con permiso, `onCameraReady`, captura por
  `ref` y vista previa con repetición.
- **Optimización** (`expo-image-manipulator` + `expo-file-system`): copia JPEG de 1024 px de
  ancho con comparación de bytes antes/después.
- **Escaneo de QR** (`expo-camera`): lectura única con bloqueo de lecturas repetidas y
  verificación contra la ventana de check-in vigente.
- **Check-in con QR rotativo**: el docente abre la ventana de autoregistro de la clase y muestra
  el QR que los estudiantes escanean desde su propia app.

## Requisitos

- Node.js 20+
- App **Expo Go** (para probar cámara y galería) o un *development build* si se agregan
  dependencias nativas propias.
- Backend GITS levantado y accesible desde el dispositivo.

## Puesta en marcha

```bash
npm install
cp .env.example .env        # y ajustar EXPO_PUBLIC_API_URL
npx expo start
```

En Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

`EXPO_PUBLIC_API_URL` es la URL base del backend **sin barra final**. El `.env` del proyecto ya
apunta a la API de la cursada:

| Entorno | Valor |
| --- | --- |
| API de la cursada | `https://api-gits.innovaweb.com.ar` |
| Emulador Android (backend local) | `http://10.0.2.2:3000` |
| Simulador iOS / web (backend local) | `http://localhost:3000` |
| Dispositivo físico (backend local) | `http://<IP-LAN-de-la-PC>:3000` |

Documentación interactiva de la API: <https://api-gits.innovaweb.com.ar/docs>.

## Estructura

```
src/
  app/                      rutas de Expo Router
    (public)/login.tsx
    (teacher)/index.tsx                    home: materias + prácticas
    (teacher)/media-demo.tsx               galería / cámara del sistema + optimización
    (teacher)/camera-preview.tsx           CameraView
    (teacher)/course-offerings/[id].tsx     hub del dictado
    (teacher)/course-offerings/[id]/*.tsx  asistencia, clases, estudiantes, check-in QR, escáner
  components/               UI base y componentes de dominio
    AppButton, Card, Screen, SectionHeader, FeedbackState
    media/PhotoPreview, media/MediaActionBar
  features/                 lógica por dominio
    media/                  types, services, hook
    attendance/             useQrScanner, utilidades de check-in
  hooks/                    hooks de datos (materias, estudiantes, clases, check-in, sesión)
  providers/                SessionProvider
  services/                 api.client, auth, courses, attendance, checkin, storage
  types/                    contratos TypeScript del backend
  constants/theme.ts        tokens visuales
docs/
  CODIGO.md                 cómo funciona el código principal
  PROYECTO.md               cómo funciona cada parte del proyecto
```

## Permisos

| Capacidad | Permiso | Cuándo se pide |
| --- | --- | --- |
| Cámara del sistema (`ImagePicker`) | Cámara | Al tocar "Tomar fotografía" |
| Galería (`ImagePicker`) | No requiere acceso general | El selector del sistema limita la elección |
| `CameraView` | Cámara | Al abrir la pantalla de cámara propia |
| Verificación de QR | Cámara | Al abrir el escáner |

La denegación no rompe la app: cada pantalla muestra un estado explicativo y una alternativa.
Los textos de justificación se declaran en `app.json` mediante los config plugins de
`expo-camera` y `expo-image-picker`; cambiarlos requiere **recompilar** la app nativa.

## Cómo probar las prácticas

1. **Galería / cámara del sistema** — `Mis materias → Cámara y galería`.
   Tomar o elegir una imagen, verificar origen, dimensiones y tamaño, y descartarla. Cancelar
   no debe mostrar error.
2. **Optimización** — sobre la misma imagen, tocar "Optimizar copia (1024 px)" y comparar bytes,
   dimensiones y porcentaje de reducción.
3. **Cámara propia** — `Mis materias → Cámara propia (CameraView)`.
   Aceptar el permiso, esperar `onCameraReady`, capturar, revisar, repetir y cambiar entre
   cámara trasera y frontal. La preview queda desmontada mientras se muestra la foto.
4. **Check-in QR** — `Mis materias → (materia) → Tomar asistencia → Iniciar clase` y luego
   "Mostrar QR de check-in" (también se llega desde una clase abierta del historial).
   Abrir la ventana, ver el QR rotativo, comprobar la cuenta regresiva y los contadores, y
   cerrarla. El registro real lo hace cada estudiante desde su app con `POST /students/me/check-in`.
5. **Verificación de QR** — desde el check-in o desde el detalle de la materia, "Verificar QR".
   Escanear el QR mostrado y comprobar el veredicto (vigente / rotó / otra ventana / formato
   desconocido). La lectura se bloquea después del primer resultado.

## Backend

API: <https://api-gits.innovaweb.com.ar> · Swagger: <https://api-gits.innovaweb.com.ar/docs>

Endpoints usados por la app:

```
POST   /auth/login
GET    /auth/me
GET    /teachers/me/course-offerings
GET    /course-offerings/:id/students
GET    /course-offerings/:id/class-sessions
POST   /course-offerings/:id/class-sessions
POST   /class-sessions/:id/attendance/bulk
PATCH  /class-sessions/:id/close
GET    /class-sessions/:id/check-in-window
POST   /class-sessions/:id/check-in-window
GET    /class-sessions/:id/check-in-window/qr
GET    /class-sessions/:id/check-in-window/check-ins
PATCH  /class-sessions/:id/check-in-window/close
```

Todas las respuestas exitosas vienen envueltas en `{ success, data, timestamp }` y los errores en
`{ success, statusCode, error, message, timestamp }`; el cliente HTTP de la app normaliza ambos.

El check-in lo completa el estudiante (`POST /students/me/check-in`), que no forma parte de esta
app de profesor. La subida de imágenes al backend tampoco está implementada: el contrato
`POST /attachments` (multipart) queda documentado en `docs/PROYECTO.md` como diseño futuro. Una
URI `file://` no es una URL pública y no debe enviarse como si lo fuera.

## Documentación

- [docs/CODIGO.md](docs/CODIGO.md): recorrido por los archivos y decisiones de implementación.
- [docs/PROYECTO.md](docs/PROYECTO.md): arquitectura, flujos, permisos, matriz de pruebas y
  pendientes.
- Versiones para entregar: `docs/CODIGO.docx` y `docs/PROYECTO.docx` (mismo contenido).

## Privacidad

Las prácticas usan objetos, afiches sin datos personales o material de prueba. La asistencia no
requiere fotografías de estudiantes, legajos ni documentación real.
