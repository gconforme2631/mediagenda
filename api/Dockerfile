FROM node:24-alpine
WORKDIR /app

# Zona horaria de Ecuador: las validaciones de fecha y hora de las citas usan la hora local
RUN apk add --no-cache tzdata
ENV TZ=America/Guayaquil

# Primero las dependencias (capa en caché mientras package*.json no cambie)
COPY package*.json ./
RUN npm ci --omit=dev

# Código de la API, esquema SQL y script de datos de prueba
COPY src ./src
COPY db ./db
COPY scripts ./scripts

ENV NODE_ENV=production
EXPOSE 3000
# Ejecutar sin privilegios de administrador
USER node
CMD ["node", "src/server.js"]
