/**
 * @file controllers/delegationController.js
 * @description Modulo documentado para Tasca 9.
 */

const delegationService = require('../services/delegationService');
const DelegatedPermission = require('../models/DelegatedPermission');
const Permission = require('../models/Permission');
const mongoose = require('mongoose');

const createDelegation = async (req, res) => {
  try {
    const { toUserId, permissionId, permission, days, daysValid, reason } = req.body;
    const fromUserId = req.user.userId;
    const delegationDays = daysValid ?? days ?? 5;
    let resolvedPermissionId = permissionId;

    if (!resolvedPermissionId && permission) {
      const permissionDoc = await Permission.findOne({ name: permission });
      if (!permissionDoc) {
        return res.status(400).json({ error: 'Permiso no válido' });
      }
      resolvedPermissionId = permissionDoc._id;
    }

    const delegation = await delegationService.delegate(
      fromUserId, 
      toUserId, 
      resolvedPermissionId,
      delegationDays,
      reason
    );

    res.status(201).json(delegation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMyDelegations = async (req, res) => {
  try {
    const delegations = await delegationService.getActiveDelegationsForUser(req.user.userId);
    res.json(delegations);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener tus delegaciones' });
  }
};

const getDelegations = async (req, res) => {
  try {
    const delegations = await DelegatedPermission.find()
      .populate('fromUserId', 'email firstName lastName')
      .populate('toUserId', 'email firstName lastName')
      .populate('permission', 'name description');
    res.json(delegations);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener delegaciones' });
  }
};

const getDelegationById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: 'Delegación no encontrada' });
    }

    const delegation = await DelegatedPermission.findById(id)
      .populate('fromUserId', 'email firstName lastName')
      .populate('toUserId', 'email firstName lastName')
      .populate('permission', 'name description');

    if (!delegation) {
      return res.status(404).json({ error: 'Delegación no encontrada' });
    }

    res.json(delegation);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener delegación' });
  }
};

const getUserDelegations = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'ID de usuario inválido' });
    }

    const delegations = await DelegatedPermission.find({ toUserId: userId })
      .populate('fromUserId', 'email firstName lastName')
      .populate('toUserId', 'email firstName lastName')
      .populate('permission', 'name description');

    res.json(delegations);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener delegaciones del usuario' });
  }
};

const revokeDelegation = async (req, res) => {
  try {
    const { id } = req.params;
    const delegation = await DelegatedPermission.findById(id);
    
    if (!delegation) return res.status(404).json({ error: 'Delegación no encontrada' });

    delegation.status = 'revoked';
    delegation.revokedAt = new Date();
    await delegation.save();

    res.json({ message: 'Delegación revocada correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al revocar' });
  }
};

module.exports = {
  createDelegation,
  getDelegations,
  getDelegationById,
  getUserDelegations,
  getMyDelegations,
  revokeDelegation
};
