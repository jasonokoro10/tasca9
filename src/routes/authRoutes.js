/**
 * @file routes/authRoutes.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { loginValidation, registerValidation } = require('../utils/validators');
const { audit } = require('../middleware/auditMiddleware');

// Definición de rutas de autenticación avanzada
router.post('/register', registerValidation, authController.register);
router.post('/login', audit('auth:login', 'auth'), loginValidation, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', protect, audit('auth:logout', 'auth'), authController.logout);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;
