/**
 * @file utils/validators.js
 * @description Modulo documentado para Tasca 9.
 */

const { body, validationResult } = require('express-validator');

/**
 * Middleware para capturar errores de validación
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Error de validación',
      details: errors.array() 
    });
  }
  next();
};

// Reglas de validación comunes
const loginValidation = [
  body('email').isEmail().withMessage('Debe ser un email válido').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es requerida'),
  validate
];

const registerValidation = [
  body('email').isEmail().withMessage('Debe ser un email válido').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Mínimo 8 caracteres')
    .matches(/\d/).withMessage('Debe contener al menos un número')
    .matches(/[A-Z]/).withMessage('Debe contener al menos una mayúscula'),
  body('firstName').trim().notEmpty().withMessage('Nombre es requerido'),
  body('lastName').trim().notEmpty().withMessage('Apellido es requerido'),
  validate
];

const delegationValidation = [
  body('toUserId').isMongoId().withMessage('ID de usuario inválido'),
  body('permissionId')
    .optional()
    .isMongoId()
    .withMessage('ID de permiso inválido'),
  body('permission')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Permiso inválido'),
  body().custom((value) => {
    if (!value.permissionId && !value.permission) {
      throw new Error('Debes enviar permissionId o permission');
    }
    return true;
  }),
  body('days')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Días debe estar entre 1 y 30'),
  body('daysValid')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('daysValid debe estar entre 1 y 30'),
  body().custom((value) => {
    const hasDays = value.days !== undefined;
    const hasDaysValid = value.daysValid !== undefined;
    if (!hasDays && !hasDaysValid) {
      return true;
    }
    return true;
  }),
  body('reason').trim().notEmpty().withMessage('El motivo es obligatorio'),
  validate
];

module.exports = {
  loginValidation,
  registerValidation,
  delegationValidation
};
