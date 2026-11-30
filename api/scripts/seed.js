// Carga los datos de prueba de db/seed.sql en la base indicada por DATABASE_URL.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openDatabase, closeDatabase, consultar, ejecutarScript } from '../src/config/database.js';

const SEED_PATH = fileURLToPath(new URL('../db/seed.sql', import.meta.url));

await openDatabase();
await ejecutarScript(readFileSync(SEED_PATH, 'utf8'));

const total = async (tabla) => (await consultar(`SELECT COUNT(*)::int AS total FROM ${tabla}`))[0].total;
console.log(
  `Datos de prueba cargados: ${await total('pacientes')} pacientes, ${await total('medicos')} médicos, ${await total('citas')} citas`,
);

await closeDatabase();
