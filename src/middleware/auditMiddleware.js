/**
 * @file middleware/auditMiddleware.js
 * @description Modulo documentado para Tasca 9.
 */

const auditService = require('../services/auditService');

/**
 * Middleware para auditoría automática
 * @param {string} action Nombre de la acción (ej: 'users:update')
 * @param {string} resourceType Tipo de recurso (ej: 'user')
 */
const audit = (action, resourceType) => {
  return (req, res, next) => {
    const start = Date.now();
    
    // Guardamos la función original de respuesta
    const oldSend = res.send;

    // Sobrescribimos res.send para capturar el final de la petición
    res.send = function (data) {
      const duration = Date.now() - start;
      
      // Ejecutamos el log de forma asíncrona (Fire and forget)
      if (req.user) {
        auditService.log({
          userId: req.user.userId,
          action: action || `${req.method}:${req.baseUrl}${req.path}`,
          resource: req.params.id || 'N/A',
          resourceType: resourceType || 'api',
          status: res.statusCode >= 400 ? 'failure' : 'success',
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          duration,
          // En una implementación real, aquí compararíamos req.body con el estado previo
          changes: req.method !== 'GET' ? { body: req.body } : {}
        });
      }

      return oldSend.apply(res, arguments);
    };

    next();
  };
};

module.exports = { audit };
