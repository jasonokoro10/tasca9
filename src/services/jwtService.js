/**
 * @file services/jwtService.js
 * @description Modulo documentado para Tasca 9.
 */

const jwt = require('jsonwebtoken');
const TokenBlacklist = require('../models/TokenBlacklist');
require('dotenv').config();

class JwtService {
  /**
   * Genera un Access Token (Vida corta: 15m)
   * Incluye userId, role y permisos básicos
   */
  generateAccessToken(userId, role, permissions = []) {
    return jwt.sign(
      { userId, role, permissions },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRE || '15m' }
    );
  }

  /**
   * Genera un Refresh Token (Vida larga: 7d)
   */
  generateRefreshToken(userId) {
    return jwt.sign(
      { userId, tokenType: 'refresh' },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '7d' }
    );
  }

  /**
   * Verifica un Access Token
   */
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (error) {
      return null;
    }
  }

  verifyAccessTokenDetailed(token) {
    try {
      return { payload: jwt.verify(token, process.env.ACCESS_TOKEN_SECRET), error: null };
    } catch (error) {
      return { payload: null, error };
    }
  }

  /**
   * Verifica un Refresh Token
   */
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (error) {
      return null;
    }
  }

  /**
   * Añade un token a la Blacklist (para Logout o Revocación)
   */
  async blacklistToken(token, userId, expiresInSeconds) {
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
    return await TokenBlacklist.create({
      token,
      userId,
      expiresAt
    });
  }

  /**
   * Comprueba si un token está en la Blacklist
   */
  async isBlacklisted(token) {
    const found = await TokenBlacklist.findOne({ token });
    return !!found;
  }
}

module.exports = new JwtService();
