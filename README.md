# ClimaPro – Sistema para técnicos de aire acondicionado

Aplicación web profesional para técnicos de climatización: dashboard privado, gestión de clientes, instalaciones, servicios, inventario, generador de mensajes WhatsApp y sitio público.

## Stack

- **React 18** + **Vite** + TypeScript
- **Firebase**: Authentication, Firestore, Storage, Hosting
- **React Router**, **Lucide React**, **date-fns**, **Tailwind CSS**

## Estructura del proyecto

```
src/
  components/     # Componentes reutilizables (dashboard, público, formularios)
  pages/         # Páginas (públicas y dashboard)
  services/      # Llamadas a Firebase (auth, clientes, instalaciones, etc.)
  hooks/         # useAuth
  firebase/      # Configuración Firebase
  utils/         # WhatsApp, seedData
  types/         # Tipos TypeScript
```

## Requisitos previos

- Node.js 18+
- Cuenta en [Firebase](https://console.firebase.google.com)

## Paso 1: Crear proyecto Firebase

1. Entra en [Firebase Console](https://console.firebase.google.com) y crea un proyecto (o usa uno existente).
2. Activa **Authentication** > método **Email/Password**.
3. Crea una base de datos **Firestore** en modo producción.
4. Activa **Storage**.
5. En **Project settings** > **General** > **Your apps**, añade una app web y copia el objeto `firebaseConfig`.

## Paso 2: Configurar variables de entorno

1. Copia el archivo de ejemplo:
   ```bash
   cp .env.example .env
   ```
2. Edita `.env` y rellena las variables de Firebase:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
3. Opcional para el sitio público:
   - `VITE_TECNICO_ID`: después del primer registro, usa el UID del usuario (Firebase Console > Authentication).
   - `VITE_WHATSAPP_NUMERO`: número con código país (ej: 56987654321).
   - `VITE_EMAIL_CONTACTO`: correo en la página de contacto.

## Paso 3: Instalar dependencias y ejecutar

```bash
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173).

## Paso 4: Primera vez en la app

1. Ve a **Panel técnico** (o `/login`).
2. Haz clic en **¿Primera vez? Crear cuenta** y regístrate con email y contraseña.
3. Entra al **Dashboard**.
4. Si no hay datos, usa el botón **Cargar datos de ejemplo** (1 cliente, 1 instalación, 3 ítems de inventario).
5. Para **Cotizaciones y Operación del mes**: en el Dashboard (solo en desarrollo) aparece **Herramientas de desarrollo** con el botón **Cargar datos demo** (base de precios, 2 clientes, 2 cotizaciones).
6. Para **Productos y Ofertas** en el Home público: en Herramientas de desarrollo usa **Cargar productos y ofertas demo**. Eso crea `config_publica` (WhatsApp y nombre comercial), 2 productos visibles (12.000 y 18.000 BTU), 1 destacado, 1 oferta activa y 1 expirada. El número WhatsApp del sitio público se lee de `config_publica` (o de `VITE_WHATSAPP_NUMERO` si no existe).
7. Para que el sitio público muestre datos, copia tu **UID** desde Firebase Console > Authentication y ponlo en `.env` como `VITE_TECNICO_ID`. Reinicia `npm run dev`.

## Desplegar en Firebase Hosting

1. Instala Firebase CLI (si no la tienes):
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. Inicializa Firebase en el proyecto (si no está hecho):
   ```bash
   firebase init
   ```
   - Elige **Hosting**, **Firestore**, **Storage**.
   - Usa los archivos `firestore.rules`, `firestore.indexes.json`, `storage.rules` y `firebase.json` ya incluidos en el repo.
3. Build y deploy:
   ```bash
   npm run build
   firebase deploy
   ```
   O en un solo paso:
   ```bash
   npm run deploy
   ```

La URL de hosting será del tipo `https://TU-PROYECTO.web.app`.

## Reglas de Firestore y Storage

- **Firestore**: en `firestore.rules`. Solo usuarios autenticados pueden leer/escribir documentos donde `tecnicoId == request.auth.uid`. Productos y ofertas son de lectura pública.
- **Storage**: en `storage.rules`. Solo el técnico dueño puede subir/borrar en `instalaciones/{tecnicoId}/...` y `productos/{tecnicoId}/...` (imágenes de productos).

Después de cambiar reglas:
```bash
firebase deploy --only firestore:rules
firebase deploy --only storage
```

## Índices de Firestore

El proyecto incluye `firestore.indexes.json`. Si Firestore pide un índice al hacer una consulta, créalo desde el enlace del error o despliega los índices:

```bash
firebase deploy --only firestore:indexes
```

## Personalización (multi-tenant preparado)

- **Nombre comercial**: al registrarse se guarda en `users`. El sidebar del dashboard lo muestra.
- **Logo / ciudad**: se pueden extender los campos en `users` y mostrarlos en el layout.
- Todas las colecciones llevan `tecnicoId` para poder escalar a varios técnicos en el futuro (un técnico = un tenant).

## Rutas

| Ruta | Descripción |
|------|-------------|
| `/` | Home público |
| `/servicios` | Servicios (público) |
| `/productos` | Productos desde Firestore (público) |
| `/ofertas` | Ofertas vigentes (público) |
| `/contacto` | Contacto WhatsApp / correo |
| `/login` | Login / registro técnico |
| `/dashboard` | Dashboard (protegido) |
| `/dashboard/clientes` | CRUD clientes |
| `/dashboard/instalaciones` | Registro instalaciones |
| `/dashboard/servicios` | Mantenciones y reparaciones |
| `/dashboard/pricebook` | Base de precios (equipos BTU, servicios, insumos) |
| `/dashboard/cotizaciones` | Lista de cotizaciones |
| `/dashboard/cotizaciones/nueva` | Nueva cotización (wizard 3 pasos) |
| `/dashboard/cotizaciones/:id` | Detalle, edición y envío por WhatsApp |
| `/dashboard/operacion` | Trabajos del mes, KPIs e ingresos |
| `/dashboard/productos` | CRUD productos (catálogo para el sitio público) |
| `/dashboard/productos/nuevo` | Nuevo producto (con imagen en Storage) |
| `/dashboard/productos/:id` | Editar producto |
| `/dashboard/ofertas` | CRUD ofertas (vigencia, descuento, producto asociado) |
| `/dashboard/ofertas/nueva` | Nueva oferta |
| `/dashboard/ofertas/:id` | Editar oferta |
| `/dashboard/inventario` | Inventario |
| `/dashboard/whatsapp` | Generador enlaces WhatsApp |

## Licencia

Uso del proyecto según tu criterio (comercial / interno).
