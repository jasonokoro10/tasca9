/**
 * @file middleware/rateLimiter.js
 * @description Modulo documentado para Tasca 9.
 */

const rateLimit = require('express-rate-limit');
const jwtService = require('../services/jwtService');

const ROLE_LIMITS = {
  'SUPER_ADMIN': 1000,
  'ADMIN': 500,
  'MANAGER': 200,
  'USER': 100,
  'VIEWER': 50
};

/**
 * Middleware de Rate Limiting Simplificado
 * Usa memoria local por defecto para evitar errores de conexión si no hay Redis
 */
const dynamicRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,

  // Determinamos el límite basado en el rol embebido en el token
  max: (req) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const decoded = token ? jwtService.verifyAccessToken(token) : null;
    const role = decoded?.role || 'VIEWER';
    return ROLE_LIMITS[role] || ROLE_LIMITS.VIEWER;
  },

  // Clave por usuario autenticado o IP si no hay token válido
  keyGenerator: (req) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const decoded = token ? jwtService.verifyAccessToken(token) : null;
    return decoded?.userId || req.ip;
  },

  // Desactivamos todas las validaciones internas que ensucian la consola
  validate: false, 

  message: {
    error: 'Too Many Requests',
    message: 'Límite excedido para tu rol. Reintenta en 1 min.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = dynamicRateLimiter;
