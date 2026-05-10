/**
 * @file routes/delegationRoutes.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const router = express.Router();
const delegationController = require('../controllers/delegationController');
const { protect } = require('../middleware/authMiddleware');
const { delegationValidation } = require('../utils/validators');
const { audit } = require('../middleware/auditMiddleware');

// Rutas de delegación protegidas por el Access Token
router.get('/', protect, delegationController.getDelegations);
router.get('/user/:userId', protect, delegationController.getUserDelegations);
router.get('/:id', protect, delegationController.getDelegationById);
router.post('/', protect, delegationValidation, audit('permission:delegate', 'delegation'), delegationController.createDelegation);
router.get('/my', protect, delegationController.getMyDelegations);
router.delete('/:id', protect, audit('permission:revoke', 'delegation'), delegationController.revokeDelegation);

module.exports = router;
