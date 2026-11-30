// Conexión a PostgreSQL con un pool de conexiones; aplica db/schema.sql al iniciar.
import pg from 'pg';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';

const SCHEMA_PATH = fileURLToPath(new URL('../../db/schema.sql', import.meta.url));

// Las columnas DATE se devuelven como texto 'AAAA-MM-DD' (sin conversión a zona horaria)
const TIPO_DATE = 1082;
pg.types.setTypeParser(TIPO_DATE, (valor) => valor);

let db = null;

// ':memory:' usa PGlite, un PostgreSQL embebido, solo para las pruebas
export async function openDatabase(url = env.databaseUrl) {
  if (db) return db;

  if (url === ':memory:') {
    const { PGlite } = await import('@electric-sql/pglite');
    db = new PGlite({ parsers: { [TIPO_DATE]: (valor) => valor } });
  } else {
    if (!url) throw new Error('Falta la variable de entorno DATABASE_URL');
    db = new pg.Pool({ connectionString: url });
  }

  await ejecutarScript(readFileSync(SCHEMA_PATH, 'utf8'));
  return db;
}

export function getDb() {
  if (!db) throw new Error('La base de datos no está abierta');
  return db;
}

// Ejecuta una consulta parametrizada ($1, $2...) y devuelve las filas
export async function consultar(texto, parametros = []) {
  const { rows } = await getDb().query(texto, parametros);
  return rows;
}

// Ejecuta un script con varias sentencias SQL (esquema, datos de prueba)
export async function ejecutarScript(sql) {
  const actual = getDb();
  if (typeof actual.exec === 'function') await actual.exec(sql);
  else await actual.query(sql);
}

export async function closeDatabase() {
  if (!db) return;
  const actual = db;
  db = null;
  if (typeof actual.end === 'function') await actual.end();
  else await actual.close();
}
