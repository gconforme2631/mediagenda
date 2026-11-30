// Configuración de la API leída de variables de entorno (.env en local, panel de la nube en producción).
export const env = Object.freeze({
  port: Number(process.env.PORT ?? 3000),
  // postgres://usuario:clave@servidor:5432/base
  databaseUrl: process.env.DATABASE_URL ?? '',
  // Uno o varios orígenes separados por comas
  corsOrigin: (process.env.CORS_ORIGIN ?? 'http://localhost:4200')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean),
});
