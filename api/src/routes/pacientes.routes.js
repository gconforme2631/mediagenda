// Rutas del módulo Pacientes: /api/pacientes.
import { Router } from 'express';
import { validarId } from '../middlewares/validar-id.middleware.js';
import * as pacientesService from '../services/pacientes.service.js';

const router = Router();

router.get('/', async (req, res) => {
  res.json(await pacientesService.listar());
});

router.post('/', async (req, res) => {
  res.status(201).json(await pacientesService.crear(req.body));
});

router.get('/:id', validarId, async (req, res) => {
  res.json(await pacientesService.obtener(Number(req.params.id)));
});

router.put('/:id', validarId, async (req, res) => {
  res.json(await pacientesService.actualizar(Number(req.params.id), req.body));
});

router.delete('/:id', validarId, async (req, res) => {
  await pacientesService.eliminar(Number(req.params.id));
  res.status(204).end();
});

export default router;