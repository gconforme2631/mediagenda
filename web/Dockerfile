# Etapa 1: compilar Angular para producción
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa 2: servir los archivos estáticos con nginx (la imagen final no incluye Node ni el código fuente)
FROM nginx:stable-alpine
# Valores por defecto; se reemplazan con variables de entorno en docker-compose o en la nube
ENV PORT=80 \
    API_URL=http://localhost:3000/api
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/web/browser /usr/share/nginx/html
EXPOSE 80
