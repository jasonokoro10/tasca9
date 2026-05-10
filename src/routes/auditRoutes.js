/**
 * @file routes/auditRoutes.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { protect } = require('../middleware/authMiddleware');
const { hasPermission } = require('../middleware/roleMiddleware');

// Solo usuarios con permiso 'audit:view' o SUPER_ADMIN
router.get('/logs', protect, hasPermission('audit:view'), auditController.getLogs);
router.get('/stats', protect, hasPermission('audit:view'), auditController.getStats);
router.get('/export', protect, hasPermission('audit:view'), auditController.exportLogs);

module.exports = router;
