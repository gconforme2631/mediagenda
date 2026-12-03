# Imagen de producción de la API de MediAgenda.
# Contexto de build: raíz del repositorio (necesita api/ y db/).
FROM node:24-alpine

# Zona horaria de Ecuador para fechas y horarios de las citas
RUN apk add --no-cache tzdata
ENV TZ=America/Guayaquil \
    NODE_ENV=production

WORKDIR /app/api

# Dependencias primero: la capa se reutiliza mientras package*.json no cambie
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Código de la API y esquema SQL (database.js lo busca en ../db/schema.sql)
COPY api/src ./src
COPY api/scripts ./scripts
COPY db /app/db

# Sin privilegios de root
USER node

EXPOSE 3000

# Verificación periódica del endpoint de salud
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- "http://localhost:${PORT:-3000}/api/salud" || exit 1

CMD ["node", "src/server.js"]