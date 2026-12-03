// Punto de entrada: conecta con PostgreSQL e inicia el servidor HTTP.
import { createApp } from './app.js';
import { env } from './config/env.js';
import { openDatabase } from './config/database.js';

try {
  await openDatabase();
} catch (error) {
  console.error('No se pudo conectar con la base de datos:', error.message);
  process.exit(1);
}

createApp().listen(env.port, () => {
  console.log(`MediAgenda API en http://localhost:${env.port}`);
});