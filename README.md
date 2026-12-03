## Despliegue en la nube (rama `gustavo-examen`)

Versión de MediAgenda migrada a PostgreSQL y desplegada con contenedores Docker.
La rama `main` conserva la versión con SQLite entregada en la AA-1.

### URLs de producción

| Servicio | URL |
|---|---|
| Aplicación web | https://mediagenda-web-gustavo.onrender.com |
| API REST | https://mediagenda-api-gustavo.onrender.com/api |
| Estado de la API | https://mediagenda-api-gustavo.onrender.com/api/salud |

> Plan gratuito: los servicios se suspenden tras 15 minutos sin uso; la primera petición puede tardar hasta un minuto.

### Arquitectura

```
Navegador ──► Render: web (nginx + Angular) ──► Render: api (Node + Express) ──► Neon: PostgreSQL 17
```

| Componente | Tecnología | Imagen / servicio |
|---|---|---|
| Frontend | Angular 22 servido por nginx | `web/Dockerfile` (multi-etapa) |
| API | Node 24 + Express 5 + `pg` | `api/Dockerfile` |
| Base de datos | PostgreSQL 17 | Neon (AWS US East 2, Ohio) |
| Orquestación local | Docker Compose | `docker-compose.yml` |

### Variables de entorno

| Servicio | Variable | Descripción |
|---|---|---|
| API | `DATABASE_URL` | Cadena de conexión de PostgreSQL (secreto, solo en Render) |
| API | `CORS_ORIGIN` | Orígenes permitidos, separados por coma |
| API | `PORT` | Puerto HTTP (Render lo asigna) |
| Web | `API_URL` | URL de la API; se escribe en `env.js` al iniciar el contenedor |
| Web | `PORT` | Puerto de nginx (Render lo asigna) |

### Ejecución local con Docker

```bash
docker compose up -d --build     # base de datos, API y frontend
docker compose exec api node scripts/seed.js   # datos de prueba
```

- Aplicación: http://localhost:8080
- API: http://localhost:3000/api/salud
- PostgreSQL: `localhost:5433` (usuario y clave `mediagenda`, solo local)

### Desarrollo sin contenedores para la API

```bash
docker compose up -d db
cd api && npm install && npm run seed && npm run dev
cd web && npm install && ng serve
```

### Pruebas

```bash
cd api && npm test   # 88 pruebas sobre PostgreSQL en memoria (PGlite)
```

### Despliegue en Render

| Servicio | Root Directory | Dockerfile | Variables |
|---|---|---|---|
| `mediagenda-api-gustavo` | (raíz) | `api/Dockerfile` | `DATABASE_URL`, `CORS_ORIGIN` |
| `mediagenda-web-gustavo` | `web` | `./Dockerfile` | `API_URL` |

Ambos servicios despliegan automáticamente con cada `push` a `gustavo-examen`.
El esquema (`db/schema.sql`) se aplica al iniciar la API y es idempotente;
los datos de prueba (`db/seed.sql`) se cargaron una vez en Neon.

### Seguridad

- Credenciales solo como variables de entorno; `.env` excluido de Git y de las imágenes (`.dockerignore`).
- Contenedor de la API ejecutado con usuario sin privilegios (`USER node`).
- CORS con lista de orígenes validada en el servidor.
- Cabecera `x-powered-by` deshabilitada.
- Conexión cifrada a la base de datos (`sslmode=require`) y HTTPS en Render.

### Lighthouse (producción)

| Categoría | Móvil | Escritorio |
|---|---|---|
| Performance | 97 | 99 |
| Accessibility | 95 | 95 |
| Best Practices | 100 | 100 |
| SEO | 100 (antes 82) | 100 (antes 82) |