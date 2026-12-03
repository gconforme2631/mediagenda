// Repositorio de pacientes: consultas SQL sobre la tabla pacientes (PostgreSQL).
import { getDb } from '../config/database.js';

const COLUMNAS = 'id, cedula, nombres, apellidos, fecha_nacimiento, telefono, correo';

// Orden alfabético en español, independiente de la configuración regional del servidor
const ORDEN_ES = new Intl.Collator('es', { sensitivity: 'base' });

export async function listar() {
  const { rows } = await getDb().query(`SELECT ${COLUMNAS} FROM pacientes`);
  return rows.sort(
    (a, b) => ORDEN_ES.compare(a.apellidos, b.apellidos) || ORDEN_ES.compare(a.nombres, b.nombres),
  );
}

export async function buscarPorId(id) {
  const { rows } = await getDb().query(`SELECT ${COLUMNAS} FROM pacientes WHERE id = $1`, [id]);
  return rows[0];
}

export async function buscarPorCedula(cedula) {
  const { rows } = await getDb().query(`SELECT ${COLUMNAS} FROM pacientes WHERE cedula = $1`, [cedula]);
  return rows[0];
}

export async function crear(p) {
  const { rows } = await getDb().query(
    `INSERT INTO pacientes (cedula, nombres, apellidos, fecha_nacimiento, telefono, correo)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${COLUMNAS}`,
    [p.cedula, p.nombres, p.apellidos, p.fecha_nacimiento, p.telefono, p.correo],
  );
  return rows[0];
}

export async function actualizar(id, p) {
  const { rows } = await getDb().query(
    `UPDATE pacientes
     SET cedula = $1, nombres = $2, apellidos = $3,
         fecha_nacimiento = $4, telefono = $5, correo = $6
     WHERE id = $7
     RETURNING ${COLUMNAS}`,
    [p.cedula, p.nombres, p.apellidos, p.fecha_nacimiento, p.telefono, p.correo, id],
  );
  return rows[0];
}

export async function eliminar(id) {
  const { rowCount } = await getDb().query('DELETE FROM pacientes WHERE id = $1', [id]);
  return rowCount > 0;
}

export async function tieneCitas(id) {
  const { rows } = await getDb().query(
    'SELECT EXISTS (SELECT 1 FROM citas WHERE paciente_id = $1) AS tiene',
    [id],
  );
  return rows[0].tiene;
}