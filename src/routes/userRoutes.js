/**
 * @file routes/userRoutes.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { hasPermission } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/', hasPermission('users:read'), userController.getAll);
router.get('/:id', userController.getById);
router.put('/:id', hasPermission('users:manage'), userController.update);
router.delete('/:id', hasPermission('users:manage'), userController.remove);
router.get('/:id/permissions', userController.getPermissions);

module.exports = router;
