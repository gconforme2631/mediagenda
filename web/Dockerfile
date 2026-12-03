# Imagen de producción del frontend de MediAgenda: build de Angular servido con nginx.
# Contexto de build: carpeta web.

# ===== Etapa 1: compilación =====
FROM node:24-alpine AS build
WORKDIR /app

# Dependencias primero: la capa se reutiliza mientras package*.json no cambie
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx ng build --configuration production

# ===== Etapa 2: servidor estático =====
FROM nginx:stable-alpine

# Un solo proceso de trabajo: suficiente para el plan gratuito (512 MB)
RUN sed -i 's/^worker_processes.*/worker_processes 1;/' /etc/nginx/nginx.conf

ENV PORT=8080 \
    API_URL=http://localhost:3000/api

COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY nginx/40-env-js.sh /docker-entrypoint.d/40-env-js.sh

# Quita finales de línea de Windows (CRLF) y da permiso de ejecución
RUN sed -i 's/\r$//' /docker-entrypoint.d/40-env-js.sh \
 && chmod +x /docker-entrypoint.d/40-env-js.sh

COPY --from=build /app/dist/web/browser /usr/share/nginx/html

EXPOSE 8080