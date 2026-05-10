/**
 * @file services/auditService.js
 * @description Modulo documentado para Tasca 9.
 */

const AuditLog = require('../models/AuditLog');

class AuditService {
  /**
   * Registra una acción en el log de auditoría
   */
  async log(data) {
    try {
      await AuditLog.create({
        userId: data.userId,
        action: data.action,
        resource: data.resource,
        resourceType: data.resourceType,
        status: data.status || 'success',
        changes: data.changes || {},
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        duration: data.duration
      });
    } catch (error) {
      console.error('❌ Error guardando Audit Log:', error);
    }
  }

  /**
   * Obtiene estadísticas de uso por acción
   */
  async getStats() {
    return await AuditLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 }, avgDuration: { $avg: '$duration' } } },
      { $sort: { count: -1 } }
    ]);
  }
}

module.exports = new AuditService();
