/**
 * @file controllers/roleController.js
 * @description Modulo documentado para Tasca 9.
 */

const Role = require('../models/Role');
const permissionService = require('../services/permissionService');

const getAllRoles = async (req, res) => {
  try {
    const roles = await Role.find().populate('parentRole', 'name');
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id).populate('parentRole', 'name').populate('permissions');
    if (!role) {
      return res.status(404).json({ error: 'Rol no trobat' });
    }
    res.json(role);
  } catch (error) {
    res.status(500).json({ error: 'ID de rol invàlid o error de servidor' });
  }
};

const createRole = async (req, res) => {
  try {
    const role = await Role.create(req.body);
    res.status(201).json(role);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getRoleHierarchy = async (req, res) => {
  try {
    const hierarchy = await Role.findById(req.params.id).populate({
      path: 'parentRole',
      populate: { path: 'parentRole' }
    });
    res.json(hierarchy);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getRolePermissions = async (req, res) => {
  try {
    const permissions = await permissionService.getRolePermissions(req.params.id);
    res.json(permissions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteRole = async (req, res) => {
  try {
    const role = await Role.findByIdAndDelete(req.params.id);
    if (!role) return res.status(404).json({ error: 'Rol no trobat' });
    res.json({ message: 'Rol esborrat correctament' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getAllRoles,
  getRoleById,
  createRole,
  getRoleHierarchy,
  getRolePermissions,
  deleteRole
};
