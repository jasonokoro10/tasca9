/**
 * Middleware Central de Gestión de Errores (Senior Pattern)
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);

  // Errores de Mongoose (ID inválido)
  if (err.name === 'CastError') {
    return res.status(404).json({ error: 'Recurso no encontrado (ID inválido)' });
  }

  // Errores de Duplicidad (MongoDB)
  if (err.code === 11000) {
    return res.status(400).json({ error: 'Ya existe un registro con ese valor único' });
  }

  // Error por defecto
  res.status(err.status || 500).json({
    error: err.message || 'Algo salió mal en el servidor',
    code: err.code || 'INTERNAL_ERROR'
  });
};

module.exports = errorHandler;
