// Configuración del frontend en compilación de producción (ng build).
// apiUrl se lee de /env.js, generado al iniciar el contenedor a partir de API_URL.
declare global {
  interface Window {
    __env?: { apiUrl?: string };
  }
}

export const environment = {
  production: true,
  apiUrl: window.__env?.apiUrl ?? 'http://localhost:3000/api',
};