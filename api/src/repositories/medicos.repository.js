// Repositorio de médicos: consultas SQL sobre la tabla medicos.
import { consultar } from '../config/database.js';

const COLUMNAS = 'id, nombres, apellidos, especialidad, telefono, correo';

export function listar() {
  return consultar(`SELECT ${COLUMNAS} FROM medicos ORDER BY apellidos, nombres`);
}

export async function buscarPorId(id) {
  const [medico] = await consultar(`SELECT ${COLUMNAS} FROM medicos WHERE id = $1`, [id]);
  return medico;
}

export async function buscarPorCorreo(correo) {
  const [medico] = await consultar(
    `SELECT ${COLUMNAS} FROM medicos WHERE lower(correo) = lower($1)`,
    [correo],
  );
  return medico;
}

export async function crear(m) {
  const [medico] = await consultar(
    `INSERT INTO medicos (nombres, apellidos, especialidad, telefono, correo)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNAS}`,
    [m.nombres, m.apellidos, m.especialidad, m.telefono, m.correo],
  );
  return medico;
}

export async function actualizar(id, m) {
  const [medico] = await consultar(
    `UPDATE medicos
     SET nombres = $1, apellidos = $2, especialidad = $3, telefono = $4, correo = $5
     WHERE id = $6
     RETURNING ${COLUMNAS}`,
    [m.nombres, m.apellidos, m.especialidad, m.telefono, m.correo, id],
  );
  return medico;
}

export async function eliminar(id) {
  const filas = await consultar('DELETE FROM medicos WHERE id = $1 RETURNING id', [id]);
  return filas.length > 0;
}

export async function tieneCitas(id) {
  const [{ tiene }] = await consultar(
    'SELECT EXISTS (SELECT 1 FROM citas WHERE medico_id = $1) AS tiene',
    [id],
  );
  return tiene;
}
