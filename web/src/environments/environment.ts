// Configuración del frontend en compilación de producción (ng build).
// La URL de la API se lee al cargar la página desde env.js, que nginx genera
// con la variable de entorno API_URL del contenedor (ver nginx/default.conf.template).
const config = (globalThis as { __env?: { apiUrl?: string } }).__env;

export const environment = {
  production: true,
  apiUrl: config?.apiUrl ?? 'http://localhost:3000/api',
};
