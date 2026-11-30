// Punto de entrada: abre la base de datos e inicia el servidor HTTP.
import { createApp } from './app.js';
import { env } from './config/env.js';
import { openDatabase, closeDatabase } from './config/database.js';

await openDatabase();

const servidor = createApp().listen(env.port, () => {
  console.log(`MediAgenda API escuchando en el puerto ${env.port}`);
});

// Cierre ordenado cuando Docker o la plataforma detienen el contenedor
for (const senal of ['SIGTERM', 'SIGINT']) {
  process.on(senal, () => {
    servidor.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  });
}
