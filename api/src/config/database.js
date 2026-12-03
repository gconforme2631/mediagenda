// Conexión a PostgreSQL: pool de conexiones y aplicación de db/schema.sql.
import pg from 'pg';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';

const SCHEMA_PATH = fileURLToPath(new URL('../../../db/schema.sql', import.meta.url));

let db = null;

// Interfaz común: query(texto, parametros) → { rows, rowCount }
function adaptarPool(pool) {
  // Neon cierra conexiones inactivas; evita que un cierre remoto detenga el proceso
  pool.on('error', (err) => console.error('Conexión de PostgreSQL cerrada:', err.message));

  return {
    query: (texto, parametros) => pool.query(texto, parametros),
    exec: (sql) => pool.query(sql),
    close: () => pool.end(),
  };
}

// ':memory:' usa PGlite (PostgreSQL en proceso) para las pruebas
async function adaptarMemoria() {
  const { PGlite } = await import('@electric-sql/pglite');
  const pglite = new PGlite();

  return {
    query: async (texto, parametros) => {
      const { rows, affectedRows } = await pglite.query(texto, parametros);
      return { rows, rowCount: affectedRows ?? rows.length };
    },
    exec: (sql) => pglite.exec(sql),
    close: () => pglite.close(),
  };
}

export async function openDatabase(conexion = env.databaseUrl) {
  if (db) return db;
  if (!conexion) throw new Error('Falta la variable de entorno DATABASE_URL');

  const nueva = conexion === ':memory:'
    ? await adaptarMemoria()
    : adaptarPool(new pg.Pool({ connectionString: conexion, max: 5 }));

  await nueva.exec(readFileSync(SCHEMA_PATH, 'utf8'));
  db = nueva;
  return db;
}

export function getDb() {
  if (!db) throw new Error('La base de datos no está abierta');
  return db;
}

export async function closeDatabase() {
  await db?.close();
  db = null;
}