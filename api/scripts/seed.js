// Carga los datos de prueba de db/seed.sql en la base indicada por DATABASE_URL.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openDatabase, closeDatabase } from '../src/config/database.js';

const SEED_PATH = fileURLToPath(new URL('../../db/seed.sql', import.meta.url));

const db = await openDatabase();

try {
  await db.exec(readFileSync(SEED_PATH, 'utf8'));

  // COUNT devuelve bigint; ::int lo entrega como número
  const { rows } = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM pacientes)::int AS pacientes,
      (SELECT COUNT(*) FROM medicos)::int   AS medicos,
      (SELECT COUNT(*) FROM citas)::int     AS citas
  `);
  const { pacientes, medicos, citas } = rows[0];
  console.log(`Datos de prueba cargados: ${pacientes} pacientes, ${medicos} médicos, ${citas} citas`);
} finally {
  await closeDatabase();
}