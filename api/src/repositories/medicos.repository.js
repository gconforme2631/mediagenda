// Repositorio de médicos: consultas SQL sobre la tabla medicos (PostgreSQL).
import { getDb } from '../config/database.js';

const COLUMNAS = 'id, nombres, apellidos, especialidad, telefono, correo';

// Orden alfabético en español, independiente de la configuración regional del servidor
const ORDEN_ES = new Intl.Collator('es', { sensitivity: 'base' });

export async function listar() {
  const { rows } = await getDb().query(`SELECT ${COLUMNAS} FROM medicos`);
  return rows.sort(
    (a, b) => ORDEN_ES.compare(a.apellidos, b.apellidos) || ORDEN_ES.compare(a.nombres, b.nombres),
  );
}

export async function buscarPorId(id) {
  const { rows } = await getDb().query(`SELECT ${COLUMNAS} FROM medicos WHERE id = $1`, [id]);
  return rows[0];
}

// lower() aprovecha el índice único ux_medicos_correo
export async function buscarPorCorreo(correo) {
  const { rows } = await getDb().query(
    `SELECT ${COLUMNAS} FROM medicos WHERE lower(correo) = lower($1)`,
    [correo],
  );
  return rows[0];
}

export async function crear(m) {
  const { rows } = await getDb().query(
    `INSERT INTO medicos (nombres, apellidos, especialidad, telefono, correo)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNAS}`,
    [m.nombres, m.apellidos, m.especialidad, m.telefono, m.correo],
  );
  return rows[0];
}

export async function actualizar(id, m) {
  const { rows } = await getDb().query(
    `UPDATE medicos
     SET nombres = $1, apellidos = $2, especialidad = $3, telefono = $4, correo = $5
     WHERE id = $6
     RETURNING ${COLUMNAS}`,
    [m.nombres, m.apellidos, m.especialidad, m.telefono, m.correo, id],
  );
  return rows[0];
}

export async function eliminar(id) {
  const { rowCount } = await getDb().query('DELETE FROM medicos WHERE id = $1', [id]);
  return rowCount > 0;
}

export async function tieneCitas(id) {
  const { rows } = await getDb().query(
    'SELECT EXISTS (SELECT 1 FROM citas WHERE medico_id = $1) AS tiene',
    [id],
  );
  return rows[0].tiene;
}