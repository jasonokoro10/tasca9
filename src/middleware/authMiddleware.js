/**
 * @file middleware/authMiddleware.js
 * @description Modulo documentado para Tasca 9.
 */

const jwtService = require('../services/jwtService');

/**
 * Middleware para proteger rutas
 * Verifica validez y estado (Blacklist) del Access Token
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'No autorizado, falta token' });
  }

  try {
    // 1. Comprobar Blacklist
    const isBlacklisted = await jwtService.isBlacklisted(token);
    if (isBlacklisted) {
      return res.status(401).json({ error: 'Token revocado' });
    }

    // 2. Verificar Token
    const { payload, error } = jwtService.verifyAccessTokenDetailed(token);
    if (!payload) {
      if (error?.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token expirat' });
      }
      return res.status(401).json({ error: 'Token inválid' });
    }

    // 3. Adjuntar usuario al request
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token no válido' });
  }
};

module.exports = { protect };
