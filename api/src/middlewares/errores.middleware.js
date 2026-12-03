// Middlewares finales: ruta inexistente y conversión de errores al formato común.
import { ErrorApp, ErrorValidacion } from '../utils/errores.js';

// Códigos SQLSTATE de PostgreSQL
const PG_UNICO = '23505';
const PG_CLAVE_FORANEA = '23503';
const PG_CHECK = '23514';

// 404 para rutas no registradas
export function rutaNoEncontrada(req, res) {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

export function manejadorErrores(err, req, res, next) {
  if (res.headersSent) return next(err);

  // JSON mal formado en el cuerpo
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      mensaje: 'Datos inválidos',
      errores: { cuerpo: 'El JSON enviado no es válido' },
    });
  }

  if (err instanceof ErrorValidacion) {
    return res.status(err.status).json({ mensaje: err.message, errores: err.errores });
  }

  if (err instanceof ErrorApp) {
    return res.status(err.status).json({ mensaje: err.message });
  }

  // Restricciones de PostgreSQL no controladas en el servicio
  switch (err.code) {
    case PG_UNICO:
      return res.status(409).json({ mensaje: 'El registro ya existe' });
    case PG_CLAVE_FORANEA:
      return res.status(409).json({ mensaje: 'El registro tiene datos relacionados' });
    case PG_CHECK:
      return res.status(400).json({ mensaje: 'Datos inválidos' });
  }

  console.error(err);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
}