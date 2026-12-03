// Repositorio de citas: consultas SQL sobre la tabla citas (PostgreSQL).
import { getDb } from '../config/database.js';

const COLUMNAS = 'id, paciente_id, medico_id, fecha, hora, motivo, estado';

const CONSULTA_DETALLE = `
  SELECT
    c.id, c.paciente_id, c.medico_id, c.fecha, c.hora, c.motivo, c.estado,
    p.nombres AS paciente_nombres,
    p.apellidos AS paciente_apellidos,
    p.cedula AS paciente_cedula,
    m.nombres AS medico_nombres,
    m.apellidos AS medico_apellidos,
    m.especialidad AS medico_especialidad
  FROM citas c
  INNER JOIN pacientes p ON p.id = c.paciente_id
  INNER JOIN medicos m ON m.id = c.medico_id
`;

// Filtro admitido → columna de la consulta
const FILTROS = {
  paciente_id: 'c.paciente_id',
  medico_id: 'c.medico_id',
  fecha: 'c.fecha',
  estado: 'c.estado',
};

//#region CONSULTAS

export async function listar(filtros = {}) {
  const condiciones = [];
  const parametros = [];

  for (const [campo, columna] of Object.entries(FILTROS)) {
    if (filtros[campo] === undefined) continue;
    parametros.push(filtros[campo]);
    condiciones.push(`${columna} = $${parametros.length}`); // $1, $2... según el orden de llegada
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

  const { rows } = await getDb().query(
    `${CONSULTA_DETALLE} ${where} ORDER BY c.fecha, c.hora, c.id`,
    parametros,
  );
  return rows;
}

export async function buscarPorId(id) {
  const { rows } = await getDb().query(`${CONSULTA_DETALLE} WHERE c.id = $1`, [id]);
  return rows[0];
}

export async function obtenerHorariosOcupados(medicoId, pacienteId, fecha) {
  const { rows } = await getDb().query(
    `SELECT DISTINCT hora
     FROM citas
     WHERE fecha = $1
       AND estado <> 'cancelada'
       AND (medico_id = $2 OR paciente_id = $3)
     ORDER BY hora`,
    [fecha, medicoId, pacienteId],
  );
  return rows.map((cita) => cita.hora);
}

//#endregion

//#region ESCRITURA

export async function crear(c) {
  const { rows } = await getDb().query(
    `INSERT INTO citas (paciente_id, medico_id, fecha, hora, motivo, estado)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${COLUMNAS}`,
    [c.paciente_id, c.medico_id, c.fecha, c.hora, c.motivo, c.estado],
  );
  return rows[0];
}

export async function actualizar(id, c) {
  const { rows } = await getDb().query(
    `UPDATE citas
     SET paciente_id = $1, medico_id = $2, fecha = $3, hora = $4, motivo = $5, estado = $6
     WHERE id = $7
     RETURNING ${COLUMNAS}`,
    [c.paciente_id, c.medico_id, c.fecha, c.hora, c.motivo, c.estado, id],
  );
  return rows[0];
}

export async function cambiarEstado(id, estado) {
  const { rows } = await getDb().query(
    `UPDATE citas SET estado = $1 WHERE id = $2 RETURNING ${COLUMNAS}`,
    [estado, id],
  );
  return rows[0];
}

//#endregion

//#region VERIFICACIONES

async function existe(subconsulta, parametros) {
  const { rows } = await getDb().query(`SELECT EXISTS (${subconsulta}) AS existe`, parametros);
  return rows[0].existe;
}

export function existePaciente(id) {
  return existe('SELECT 1 FROM pacientes WHERE id = $1', [id]);
}

export function existeMedico(id) {
  return existe('SELECT 1 FROM medicos WHERE id = $1', [id]);
}

// idActual excluye la propia cita al editar; ::integer tipa el NULL para PostgreSQL
export function medicoTieneCita(medicoId, fecha, hora, idActual = null) {
  return existe(
    `SELECT 1 FROM citas
     WHERE medico_id = $1 AND fecha = $2 AND hora = $3
       AND estado <> 'cancelada'
       AND ($4::integer IS NULL OR id <> $4)`,
    [medicoId, fecha, hora, idActual],
  );
}

export function pacienteTieneCita(pacienteId, fecha, hora, idActual = null) {
  return existe(
    `SELECT 1 FROM citas
     WHERE paciente_id = $1 AND fecha = $2 AND hora = $3
       AND estado <> 'cancelada'
       AND ($4::integer IS NULL OR id <> $4)`,
    [pacienteId, fecha, hora, idActual],
  );
}

//#endregion