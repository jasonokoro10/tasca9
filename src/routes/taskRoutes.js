/**
 * @file routes/taskRoutes.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { audit } = require('../middleware/auditMiddleware');

router.use(protect);

router.post('/', audit('tasks:create', 'task'), taskController.create);
router.get('/', taskController.getAll);
router.get('/:id', taskController.getById);
router.put('/:id', audit('tasks:update', 'task'), taskController.update);
router.delete('/:id', audit('tasks:delete', 'task'), taskController.remove);

module.exports = router;
