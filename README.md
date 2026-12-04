# ITS

App móvil de asistencia para **docentes y estudiantes**, construida con **React Native + Expo
(SDK 58)**, **Expo Router** y **TypeScript**. Consume el backend NestJS de GITS (login, dictados,
estudiantes, clases, asistencia y portal del alumno) y suma las capacidades del dispositivo
trabajadas en la cursada: **cámara, galería, procesamiento de imágenes y lectura de QR**.

## Funcionalidades

### Docente
- Login con sesión persistida en `expo-secure-store`.
- Pestañas **Materias**, **Prácticas** y **Perfil**.
- Detalle de materia como centro de navegación y listado de estudiantes inscriptos.
- **Toma de asistencia**: crear la clase con su tema, marcar Presente / Ausente / Tarde /
  Justificado, observaciones, atajos "todos presentes / ausentes", guardado masivo y cierre.
- Historial de clases y detalle de cada clase.
- **Check-in con QR rotativo**: el docente abre la ventana de autoregistro y muestra el QR que
  los estudiantes escanean desde su app.
- **Verificación de QR** con la cámara contra la ventana vigente.
- Prácticas de la cursada: **cámara y galería** (`expo-image-picker`), **cámara embebida**
  (`expo-camera`) y **optimización de imágenes** (`expo-image-manipulator` + `expo-file-system`).

### Estudiante
- Login con el mismo flujo; la app lo lleva a su zona según el rol.
- Pestañas **Inicio**, **Registrar**, **Mi asistencia** y **Perfil**.
- Inicio: sus materias y aviso de clases con check-in abierto.
- **Registrar asistencia** escaneando el QR del docente (o pegando el código).
- **Mi asistencia**: totales por estado y registros.
- **Mis notas**: condición, nota final y evaluaciones por cursada.

## Requisitos

- Node.js 20+
- App **Expo Go** compatible con SDK 58 (para probar cámara y galería).
- Backend GITS accesible desde el dispositivo.
- Recomendado: guardar el proyecto **fuera de OneDrive** (rompe la lectura de `node_modules`).

## Puesta en marcha

```bash
npm install
cp .env.example .env        # y ajustar EXPO_PUBLIC_API_URL
npx expo start --go
```

En Windows (PowerShell):

```powershell
Copy-Item .env.example .env
npx expo start --go
```

Si el celular y la PC no se ven en la red, usar `npx expo start --go --tunnel`.

`EXPO_PUBLIC_API_URL` es la URL base del backend **sin barra final**:

| Entorno | Valor |
| --- | --- |
| API de la cursada | `https://api-gits.innovaweb.com.ar` |
| Emulador Android (backend local) | `http://10.0.2.2:3000` |
| Simulador iOS / web (backend local) | `http://localhost:3000` |
| Dispositivo físico (backend local) | `http://<IP-LAN-de-la-PC>:3000` |

Documentación interactiva de la API: <https://api-gits.innovaweb.com.ar/docs>.

## Estructura

La regla del proyecto: la **pantalla** pide, el **hook** trae los datos y el **servicio** habla
con la API.

```
src/
  app/                          rutas de Expo Router
    index.tsx                   redirige al login o a la zona del rol
    (public)/login.tsx
    (teacher)/                  zona del docente (guarda de rol + Stack con "volver")
      (tabs)/                   courses, practices, profile
      media-demo.tsx            galería / cámara del sistema + optimización
      camera-preview.tsx        CameraView
      course-offerings/[id].tsx           menú de la materia
      course-offerings/[id]/*.tsx         asistencia, clases, estudiantes, check-in QR, escáner
      course-offerings/[id]/class/[sessionId].tsx   detalle de clase
    student/                    zona del alumno (guarda de rol + Stack con "volver")
      (tabs)/                   index, scan, history, profile
      grades.tsx                notas
  components/                   UI base y de dominio (AppButton, Card, Screen, StatusBadge...)
  features/                     media/ y attendance/ (QR, check-in)
  hooks/                        datos (materias, estudiantes, clases, check-in, alumno)
  providers/                    SessionProvider
  services/                     api.client, auth, courses, attendance, checkin, student, storage
  types/                        contratos TypeScript del backend
  constants/theme.ts            tokens visuales
```

## Permisos

| Capacidad | Permiso | Cuándo se pide |
| --- | --- | --- |
| Cámara del sistema (`ImagePicker`) | Cámara | Al tocar "Tomar fotografía" |
| Galería (`ImagePicker`) | No requiere acceso general | El selector del sistema limita la elección |
| `CameraView` | Cámara | Al abrir la cámara propia |
| Lectura de QR (docente y alumno) | Cámara | Al abrir el escáner |

La denegación no rompe la app: cada pantalla muestra un estado explicativo y una alternativa.

## Backend

API: <https://api-gits.innovaweb.com.ar> · Swagger: <https://api-gits.innovaweb.com.ar/docs>

Endpoints usados por la app:

```
POST   /auth/login
GET    /auth/me

# Docente
GET    /teachers/me/course-offerings
GET    /course-offerings/:id/students
GET    /course-offerings/:id/class-sessions
POST   /course-offerings/:id/class-sessions
POST   /class-sessions/:id/attendance/bulk
PATCH  /class-sessions/:id/close
GET    /class-sessions/:id/attendance            (detalle de clase; puede no existir en el servidor)
GET    /class-sessions/:id/check-in-window
POST   /class-sessions/:id/check-in-window
GET    /class-sessions/:id/check-in-window/qr
GET    /class-sessions/:id/check-in-window/check-ins
PATCH  /class-sessions/:id/check-in-window/close

# Estudiante
GET    /students/me/enrollments
GET    /students/me/attendance
GET    /students/me/academic-history
GET    /students/me/check-in/open
POST   /students/me/check-in
```

Todas las respuestas exitosas vienen envueltas en `{ success, data, timestamp }` y los errores en
`{ success, statusCode, error, message, timestamp }`; el cliente HTTP de la app normaliza ambos.

Pendiente: el check-in también admite ubicación (`latitude`, `longitude`, `accuracyMeters`) para
los modos con GPS; hoy la app envía solo el token del QR. La subida de imágenes al backend no está
implementada.

## Privacidad

Las prácticas usan objetos, afiches sin datos personales o material de prueba. La asistencia no
requiere fotografías de estudiantes, legajos ni documentación real.