// Repositorio de citas: consultas SQL sobre la tabla citas.

import { consultar } from '../config/database.js';

const COLUMNAS = `
  id,
  paciente_id,
  medico_id,
  fecha,
  hora,
  motivo,
  estado
`;

const CONSULTA_DETALLE = `
  SELECT
    c.id,
    c.paciente_id,
    c.medico_id,
    c.fecha,
    c.hora,
    c.motivo,
    c.estado,

    p.nombres AS paciente_nombres,
    p.apellidos AS paciente_apellidos,
    p.cedula AS paciente_cedula,

    m.nombres AS medico_nombres,
    m.apellidos AS medico_apellidos,
    m.especialidad AS medico_especialidad

  FROM citas c

  INNER JOIN pacientes p
    ON p.id = c.paciente_id

  INNER JOIN medicos m
    ON m.id = c.medico_id
`;

// Listar citas con filtros opcionales.
export function listar(filtros = {}) {

  const condiciones = [];
  const parametros = [];

  // Cada filtro agrega su parámetro y usa su posición ($1, $2...).
  const agregar = (columna, valor) => {
    parametros.push(valor);
    condiciones.push(`${columna} = $${parametros.length}`);
  };

  if (filtros.paciente_id !== undefined) {
    agregar('c.paciente_id', filtros.paciente_id);
  }

  if (filtros.medico_id !== undefined) {
    agregar('c.medico_id', filtros.medico_id);
  }

  if (filtros.fecha !== undefined) {
    agregar('c.fecha', filtros.fecha);
  }

  if (filtros.estado !== undefined) {
    agregar('c.estado', filtros.estado);
  }

  const where = condiciones.length > 0
    ? `WHERE ${condiciones.join(' AND ')}`
    : '';

  return consultar(
    `
      ${CONSULTA_DETALLE}
      ${where}
      ORDER BY c.fecha, c.hora, c.id
    `,
    parametros
  );

}

// Buscar una cita por su identificador.
export async function buscarPorId(id) {

  const [cita] = await consultar(
    `
      ${CONSULTA_DETALLE}
      WHERE c.id = $1
    `,
    [id]
  );

  return cita;

}

// Registrar una nueva cita.
export async function crear(cita) {

  const [creada] = await consultar(
    `
      INSERT INTO citas (
        paciente_id,
        medico_id,
        fecha,
        hora,
        motivo,
        estado
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING ${COLUMNAS}
    `,
    [
      cita.paciente_id,
      cita.medico_id,
      cita.fecha,
      cita.hora,
      cita.motivo,
      cita.estado
    ]
  );

  return creada;

}

// Actualizar una cita existente.
export async function actualizar(id, cita) {

  const [actualizada] = await consultar(
    `
      UPDATE citas
      SET
        paciente_id = $1,
        medico_id = $2,
        fecha = $3,
        hora = $4,
        motivo = $5,
        estado = $6
      WHERE id = $7
      RETURNING ${COLUMNAS}
    `,
    [
      cita.paciente_id,
      cita.medico_id,
      cita.fecha,
      cita.hora,
      cita.motivo,
      cita.estado,
      id
    ]
  );

  return actualizada;

}

// Actualizar únicamente el estado.
export async function cambiarEstado(id, estado) {

  const [cita] = await consultar(
    `
      UPDATE citas
      SET estado = $1
      WHERE id = $2
      RETURNING ${COLUMNAS}
    `,
    [estado, id]
  );

  return cita;

}

// Verificar si existe el paciente.
export async function existePaciente(id) {

  const [{ existe }] = await consultar(
    'SELECT EXISTS (SELECT 1 FROM pacientes WHERE id = $1) AS existe',
    [id]
  );

  return existe;

}

// Verificar si existe el médico.
export async function existeMedico(id) {

  const [{ existe }] = await consultar(
    'SELECT EXISTS (SELECT 1 FROM medicos WHERE id = $1) AS existe',
    [id]
  );

  return existe;

}

// Verificar si el médico tiene ocupado el horario.
// $4 es el id de la cita que se edita (NULL al crear) para no compararla consigo misma.
export async function medicoTieneCita(
  medicoId,
  fecha,
  hora,
  idActual = null
) {

  const [{ existe }] = await consultar(
    `
      SELECT EXISTS (
        SELECT 1
        FROM citas
        WHERE medico_id = $1
          AND fecha = $2
          AND hora = $3
          AND estado <> 'cancelada'
          AND ($4::integer IS NULL OR id <> $4::integer)
      ) AS existe
    `,
    [medicoId, fecha, hora, idActual]
  );

  return existe;

}

// Verificar si el paciente tiene ocupado el horario.
export async function pacienteTieneCita(
  pacienteId,
  fecha,
  hora,
  idActual = null
) {

  const [{ existe }] = await consultar(
    `
      SELECT EXISTS (
        SELECT 1
        FROM citas
        WHERE paciente_id = $1
          AND fecha = $2
          AND hora = $3
          AND estado <> 'cancelada'
          AND ($4::integer IS NULL OR id <> $4::integer)
      ) AS existe
    `,
    [pacienteId, fecha, hora, idActual]
  );

  return existe;

}

// Obtener horarios ocupados por el médico o paciente.
export async function obtenerHorariosOcupados(
  medicoId,
  pacienteId,
  fecha
) {

  const filas = await consultar(
    `
      SELECT DISTINCT hora
      FROM citas
      WHERE fecha = $1
        AND estado <> 'cancelada'
        AND (
          medico_id = $2
          OR paciente_id = $3
        )
      ORDER BY hora
    `,
    [fecha, medicoId, pacienteId]
  );

  return filas.map(cita => cita.hora);

}
