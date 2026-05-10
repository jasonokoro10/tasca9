/**
 * @file routes/permissionRoutes.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', permissionController.getAll);
router.get('/:id', permissionController.getById);
router.post('/', permissionController.create);
router.put('/:id', permissionController.update);
router.delete('/:id', permissionController.remove);

module.exports = router;
