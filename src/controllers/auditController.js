/**
 * @file controllers/auditController.js
 * @description Modulo documentado para Tasca 9.
 */

const AuditLog = require('../models/AuditLog');
const auditService = require('../services/auditService');

const getLogs = async (req, res) => {
  try {
    const { action, userId, resourceType } = req.query;
    const query = {};
    
    if (action) query.action = action;
    if (userId) query.userId = userId;
    if (resourceType) query.resourceType = resourceType;

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(100)
      .populate('userId', 'email firstName lastName');
      
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener logs' });
  }
};

const getStats = async (req, res) => {
  try {
    const stats = await auditService.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
};

const exportLogs = async (req, res) => {
  try {
    const { format } = req.query;
    const logs = await AuditLog.find().lean();

    if (format === 'csv') {
      const headers = ['timestamp', 'userId', 'action', 'resource', 'resourceType', 'status', 'ipAddress', 'duration'];
      const escapeCsv = (value) => {
        const raw = value === undefined || value === null ? '' : String(value);
        return `"${raw.replace(/"/g, '""')}"`;
      };

      const csvRows = [
        headers.join(','),
        ...logs.map((log) => headers.map((h) => escapeCsv(log[h])).join(','))
      ];

      res.setHeader('Content-disposition', 'attachment; filename=audit_logs.csv');
      res.setHeader('Content-type', 'text/csv; charset=utf-8');
      return res.send(csvRows.join('\n'));
    }

    res.setHeader('Content-disposition', 'attachment; filename=audit_logs.json');
    res.setHeader('Content-type', 'application/json');
    return res.send(JSON.stringify(logs, null, 2));
  } catch (error) {
    res.status(500).json({ error: 'Error en la exportación' });
  }
};

module.exports = {
  getLogs,
  getStats,
  exportLogs
};
