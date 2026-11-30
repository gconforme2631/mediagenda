// Repositorio de pacientes: consultas SQL sobre la tabla pacientes.
import { consultar } from '../config/database.js';

const COLUMNAS = 'id, cedula, nombres, apellidos, fecha_nacimiento, telefono, correo';

// Orden alfabético en español ('Álava' antes que 'Muñoz') sin depender de la configuración del servidor
const ORDEN_ES = new Intl.Collator('es', { sensitivity: 'base' });

export async function listar() {
  const filas = await consultar(`SELECT ${COLUMNAS} FROM pacientes`);
  return filas.sort(
    (a, b) => ORDEN_ES.compare(a.apellidos, b.apellidos) || ORDEN_ES.compare(a.nombres, b.nombres),
  );
}

export async function buscarPorId(id) {
  const [paciente] = await consultar(`SELECT ${COLUMNAS} FROM pacientes WHERE id = $1`, [id]);
  return paciente;
}

export async function buscarPorCedula(cedula) {
  const [paciente] = await consultar(`SELECT ${COLUMNAS} FROM pacientes WHERE cedula = $1`, [cedula]);
  return paciente;
}

export async function crear(p) {
  const [paciente] = await consultar(
    `INSERT INTO pacientes (cedula, nombres, apellidos, fecha_nacimiento, telefono, correo)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${COLUMNAS}`,
    [p.cedula, p.nombres, p.apellidos, p.fecha_nacimiento, p.telefono, p.correo],
  );
  return paciente;
}

export async function actualizar(id, p) {
  const [paciente] = await consultar(
    `UPDATE pacientes
     SET cedula = $1, nombres = $2, apellidos = $3,
         fecha_nacimiento = $4, telefono = $5, correo = $6
     WHERE id = $7
     RETURNING ${COLUMNAS}`,
    [p.cedula, p.nombres, p.apellidos, p.fecha_nacimiento, p.telefono, p.correo, id],
  );
  return paciente;
}

export async function eliminar(id) {
  const filas = await consultar('DELETE FROM pacientes WHERE id = $1 RETURNING id', [id]);
  return filas.length > 0;
}

export async function tieneCitas(id) {
  const [{ tiene }] = await consultar(
    'SELECT EXISTS (SELECT 1 FROM citas WHERE paciente_id = $1) AS tiene',
    [id],
  );
  return tiene;
}
