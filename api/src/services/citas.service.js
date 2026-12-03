// Servicio de citas: reglas de negocio sobre el repositorio.
import * as citasRepository from '../repositories/citas.repository.js';
import {
  validarCita,
  validarDisponibilidad,
  validarFiltros,
  validarEstado,
} from '../validations/citas.validation.js';
import { ErrorConflicto, ErrorNoEncontrado, ErrorValidacion } from '../utils/errores.js';

const NO_ENCONTRADO = 'Cita médica no encontrada';

// unique_violation de PostgreSQL
const PG_UNICO = '23505';

//#region CONSULTAS

export function listar(datos = {}) {
  const filtros = validarFiltros(datos);
  return citasRepository.listar(filtros);
}

export async function obtener(id) {
  const cita = await citasRepository.buscarPorId(id);
  if (!cita) throw new ErrorNoEncontrado(NO_ENCONTRADO);
  return cita;
}

//#endregion

//#region REGISTRO

export async function crear(datos) {
  const cita = validarCita(datos);

  // Toda nueva cita inicia como programada
  cita.estado = 'programada';

  await verificarPaciente(cita.paciente_id);
  await verificarMedico(cita.medico_id);
  verificarFecha(cita.fecha);
  verificarHorario(cita.fecha, cita.hora);
  await verificarDisponibilidad(cita);

  return guardarConControlConflicto(() => citasRepository.crear(cita));
}

//#endregion

//#region ACTUALIZACION

export async function actualizar(id, datos) {
  const existente = await obtener(id);

  if (existente.estado !== 'programada') {
    throw new ErrorConflicto('Solo se pueden modificar citas programadas');
  }

  const cita = validarCita(datos);
  cita.estado = existente.estado;

  await verificarPaciente(cita.paciente_id);
  await verificarMedico(cita.medico_id);
  verificarFecha(cita.fecha);
  verificarHorario(cita.fecha, cita.hora);
  await verificarDisponibilidad(cita, id);

  const resultado = await guardarConControlConflicto(() => citasRepository.actualizar(id, cita));
  if (!resultado) throw new ErrorNoEncontrado(NO_ENCONTRADO);
  return resultado;
}

//#endregion

//#region ESTADOS

export async function cambiarEstado(id, datos) {
  const cita = await obtener(id);
  const estado = validarEstado(datos);

  // Solicitud repetida: no modifica el registro
  if (cita.estado === estado) return cita;

  if (cita.estado === 'atendida') {
    throw new ErrorConflicto('No se puede cambiar el estado de una cita atendida');
  }
  if (cita.estado === 'cancelada') {
    throw new ErrorConflicto('No se puede cambiar el estado de una cita cancelada');
  }

  const resultado = await citasRepository.cambiarEstado(id, estado);
  if (!resultado) throw new ErrorNoEncontrado(NO_ENCONTRADO);
  return resultado;
}

//#endregion

//#region DISPONIBILIDAD

export async function obtenerDisponibilidad(datos) {
  const { medico_id, paciente_id, fecha } = validarDisponibilidad(datos);

  await verificarPaciente(paciente_id);
  await verificarMedico(medico_id);
  verificarFecha(fecha);

  const horariosOcupados = new Set(
    await citasRepository.obtenerHorariosOcupados(medico_id, paciente_id, fecha),
  );

  return generarHorarios().map((hora) => {
    const transcurrido = horarioTranscurrido(fecha, hora);
    const ocupado = horariosOcupados.has(hora);
    return { hora, disponible: !ocupado && !transcurrido, transcurrido, ocupado };
  });
}

// Bloques de 30 minutos entre 08:00 y 16:30
function generarHorarios() {
  const horarios = [];
  for (let hora = 8; hora <= 16; hora++) {
    for (const minuto of ['00', '30']) {
      horarios.push(`${String(hora).padStart(2, '0')}:${minuto}`);
    }
  }
  return horarios;
}

async function verificarDisponibilidad(cita, idActual = null) {
  if (await citasRepository.medicoTieneCita(cita.medico_id, cita.fecha, cita.hora, idActual)) {
    throw new ErrorConflicto('El médico ya tiene una cita registrada en el horario seleccionado');
  }
  if (await citasRepository.pacienteTieneCita(cita.paciente_id, cita.fecha, cita.hora, idActual)) {
    throw new ErrorConflicto('El paciente ya tiene una cita registrada en el horario seleccionado');
  }
}

//#endregion

//#region VALIDACIONES DE NEGOCIO

async function verificarPaciente(id) {
  if (!(await citasRepository.existePaciente(id))) {
    throw new ErrorNoEncontrado('Paciente no encontrado');
  }
}

async function verificarMedico(id) {
  if (!(await citasRepository.existeMedico(id))) {
    throw new ErrorNoEncontrado('Médico no encontrado');
  }
}

function verificarFecha(fecha) {
  if (fecha < obtenerFechaActual()) {
    throw new ErrorValidacion({ fecha: 'La fecha de la cita no puede ser anterior a la actual' });
  }
}

function verificarHorario(fecha, hora) {
  if (horarioTranscurrido(fecha, hora)) {
    throw new ErrorValidacion({ hora: 'El horario seleccionado ya ha transcurrido' });
  }
}

function horarioTranscurrido(fecha, hora) {
  const fechaActual = obtenerFechaActual();
  if (fecha < fechaActual) return true;
  if (fecha === fechaActual) return hora <= obtenerHoraActual();
  return false;
}

// Fecha y hora locales del servidor (TZ=America/Guayaquil en producción)
function obtenerFechaActual() {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function obtenerHoraActual() {
  const fecha = new Date();
  const hora = String(fecha.getHours()).padStart(2, '0');
  const minuto = String(fecha.getMinutes()).padStart(2, '0');
  return `${hora}:${minuto}`;
}

// Los índices únicos cubren el caso de dos reservas simultáneas tras la verificación
async function guardarConControlConflicto(operacion) {
  try {
    return await operacion();
  } catch (error) {
    if (error.code === PG_UNICO) {
      throw new ErrorConflicto('El horario seleccionado ya no se encuentra disponible');
    }
    throw error;
  }
}

//#endregion