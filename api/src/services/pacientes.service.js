// Servicio de pacientes: reglas de negocio sobre el repositorio.
import * as pacientesRepository from '../repositories/pacientes.repository.js';
import { validarPaciente } from '../validations/pacientes.validation.js';
import { ErrorConflicto, ErrorNoEncontrado } from '../utils/errores.js';

const NO_ENCONTRADO = 'Paciente no encontrado';

export function listar() {
  return pacientesRepository.listar();
}

export async function obtener(id) {
  const paciente = await pacientesRepository.buscarPorId(id);
  if (!paciente) throw new ErrorNoEncontrado(NO_ENCONTRADO);
  return paciente;
}

export async function crear(datos) {
  const paciente = validarPaciente(datos);
  await verificarCedulaDisponible(paciente.cedula);
  return pacientesRepository.crear(paciente);
}

export async function actualizar(id, datos) {
  await obtener(id);
  const paciente = validarPaciente(datos);
  await verificarCedulaDisponible(paciente.cedula, id);
  return pacientesRepository.actualizar(id, paciente);
}

export async function eliminar(id) {
  if (await pacientesRepository.tieneCitas(id)) {
    throw new ErrorConflicto('No se puede eliminar un paciente con citas registradas');
  }
  if (!(await pacientesRepository.eliminar(id))) throw new ErrorNoEncontrado(NO_ENCONTRADO);
}

// idActual permite conservar la propia cédula al editar
async function verificarCedulaDisponible(cedula, idActual) {
  const existente = await pacientesRepository.buscarPorCedula(cedula);
  if (existente && existente.id !== idActual) {
    throw new ErrorConflicto('Ya existe un paciente con esa cédula');
  }
}
