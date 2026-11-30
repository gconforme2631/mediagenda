// Rutas del módulo Médicos: /api/medicos.
import { Router } from 'express';
import { validarId } from '../middlewares/validar-id.middleware.js';
import * as medicosService from '../services/medicos.service.js';

const router = Router();

router.get('/', async (req, res) => {
  res.json(await medicosService.listar());
});

router.post('/', async (req, res) => {
  res.status(201).json(await medicosService.crear(req.body));
});

router.get('/:id', validarId, async (req, res) => {
  res.json(await medicosService.obtener(Number(req.params.id)));
});

router.put('/:id', validarId, async (req, res) => {
  res.json(await medicosService.actualizar(Number(req.params.id), req.body));
});

router.delete('/:id', validarId, async (req, res) => {
  await medicosService.eliminar(Number(req.params.id));
  res.status(204).end();
});

export default router;
