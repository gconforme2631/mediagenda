// Configuración en tiempo de ejecución. En el contenedor, nginx responde esta ruta
// con el valor de la variable de entorno API_URL; este archivo es el valor local por defecto.
window.__env = { apiUrl: 'http://localhost:3000/api' };
