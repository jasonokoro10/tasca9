/**
 * @file models/TokenBlacklist.js
 * @description Modulo documentado para Tasca 9.
 */

const mongoose = require('mongoose');

const tokenBlacklistSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  revokedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 } // TTL index: se borra automáticamente cuando llega la fecha
  }
});

module.exports = mongoose.model('TokenBlacklist', tokenBlacklistSchema);
