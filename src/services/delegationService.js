/**
 * @file services/delegationService.js
 * @description Modulo documentado para Tasca 9.
 */

const DelegatedPermission = require('../models/DelegatedPermission');
const User = require('../models/User');
const cron = require('node-cron');

class DelegationService {
  constructor() {
    // Tarea programada: Se ejecuta cada hora para limpiar delegaciones expiradas
    cron.schedule('0 * * * *', () => {
      this.cleanupExpiredDelegations();
    });
  }

  async delegate(fromUserId, toUserId, permissionId, days, reason) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);

    const delegation = await DelegatedPermission.create({
      fromUserId,
      toUserId,
      permission: permissionId,
      expiresAt,
      reason,
      status: 'active'
    });

    // Añadir el permiso directamente al array de permisos del usuario (opcional, pero mejora performance)
    await User.findByIdAndUpdate(toUserId, {
      $addToSet: { permissions: permissionId }
    });

    return delegation;
  }

  async cleanupExpiredDelegations() {
    const now = new Date();
    
    // 1. Buscar delegaciones que han expirado y siguen activas
    const expired = await DelegatedPermission.find({
      expiresAt: { $lte: now },
      status: 'active'
    });

    for (const delegation of expired) {
      delegation.status = 'expired';
      await delegation.save();

      // 2. Quitar el permiso del usuario (Ojo: solo si no tiene otra delegación activa del mismo permiso)
      const otherActive = await DelegatedPermission.findOne({
        toUserId: delegation.toUserId,
        permission: delegation.permission,
        status: 'active',
        _id: { $ne: delegation._id }
      });

      if (!otherActive) {
        await User.findByIdAndUpdate(delegation.toUserId, {
          $pull: { permissions: delegation.permission }
        });
      }
    }
    
    console.log(`🧹 Limpieza de delegaciones: ${expired.length} procesadas.`);
  }

  async getActiveDelegationsForUser(userId) {
    return await DelegatedPermission.find({
      toUserId: userId,
      status: 'active',
      expiresAt: { $gt: new Date() }
    }).populate('permission');
  }
}

module.exports = new DelegationService();
