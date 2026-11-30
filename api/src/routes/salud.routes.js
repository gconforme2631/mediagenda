// Endpoint de salud: confirma que la API y la base de datos responden.
// La plataforma de nube lo consulta para saber si el servicio está activo.
import { Router } from 'express';
import { consultar } from '../config/database.js';

const router = Router();

// GET /api/salud
router.get('/', async (req, res) => {
  let baseDatos = 'ok';

  try {
    await consultar('SELECT 1');
  } catch {
    baseDatos = 'sin conexión';
  }

  res.status(baseDatos === 'ok' ? 200 : 503).json({
    estado: baseDatos === 'ok' ? 'ok' : 'error',
    servicio: 'mediagenda-api',
    baseDatos,
    fecha: new Date().toISOString(),
  });
});

export default router;
