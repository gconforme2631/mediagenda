// Configuración de la API leída desde variables de entorno, con valores por defecto.
export const env = Object.freeze({
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL, // postgresql://usuario:clave@host:puerto/base
  // Lista de orígenes permitidos, separados por coma
  corsOrigin: (process.env.CORS_ORIGIN ?? 'http://localhost:4200')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean),
});