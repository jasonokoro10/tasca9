/**
 * @file routes/roleRoutes.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { protect } = require('../middleware/authMiddleware');
const { hasPermission } = require('../middleware/roleMiddleware');

router.get('/', protect, roleController.getAllRoles);
router.get('/:id', protect, roleController.getRoleById);
router.post('/', protect, hasPermission('users:manage'), roleController.createRole);
router.get('/:id/hierarchy', protect, roleController.getRoleHierarchy);
router.get('/:id/permissions', protect, roleController.getRolePermissions);
router.delete('/:id', protect, roleController.deleteRole);

module.exports = router;
