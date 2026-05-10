/**
 * @file controllers/userController.js
 * @description Modulo documentado para Tasca 9.
 */

const User = require('../models/User');

const getAll = async (req, res) => {
  const users = await User.find().populate('role', 'name');
  res.json(users);
};

const getById = async (req, res) => {
  const user = await User.findById(req.params.id).populate('role');
  if (!user) return res.status(404).json({ error: 'Usuari no trobat' });
  res.json(user);
};

const update = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(user);
};

const remove = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'Usuari esborrat' });
};

const getPermissions = async (req, res) => {
  const user = await User.findById(req.params.id).populate('role').populate('permissions');
  res.json({
    role: user.role.name,
    directPermissions: user.permissions
  });
};

module.exports = { getAll, getById, update, remove, getPermissions };
