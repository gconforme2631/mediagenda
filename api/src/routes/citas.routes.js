// Rutas del módulo Citas: /api/citas.
import { Router } from 'express';
import { validarId } from '../middlewares/validar-id.middleware.js';
import * as citasService from '../services/citas.service.js';

const router = Router();

// Filtros opcionales: paciente_id, medico_id, fecha, estado
router.get('/', async (req, res) => {
  res.json(await citasService.listar(req.query));
});

// Antes de /:id para que 'disponibilidad' no se tome como id
router.get('/disponibilidad', async (req, res) => {
  res.json(await citasService.obtenerDisponibilidad(req.query));
});

router.post('/', async (req, res) => {
  res.status(201).json(await citasService.crear(req.body));
});

router.get('/:id', validarId, async (req, res) => {
  res.json(await citasService.obtener(Number(req.params.id)));
});

router.put('/:id', validarId, async (req, res) => {
  res.json(await citasService.actualizar(Number(req.params.id), req.body));
});

router.patch('/:id/estado', validarId, async (req, res) => {
  res.json(await citasService.cambiarEstado(Number(req.params.id), req.body));
});

export default router;