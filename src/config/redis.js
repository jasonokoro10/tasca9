/**
 * @file config/redis.js
 * @description Modulo documentado para Tasca 9.
 */

const Redis = require('ioredis');
require('dotenv').config();

const redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 1, // No reintentar eternamente si falla
  retryStrategy(times) {
    return null; // Detener reintentos tras el primer fallo
  }
});

redisClient.on('error', (err) => {
  // Solo logueamos una vez para no saturar la consola
});

module.exports = redisClient;
