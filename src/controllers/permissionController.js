/**
 * @file controllers/permissionController.js
 * @description Modulo documentado para Tasca 9.
 */

const Permission = require('../models/Permission');

const getAll = async (req, res) => {
  const perms = await Permission.find();
  res.json(perms);
};

const getById = async (req, res) => {
  const perm = await Permission.findById(req.params.id);
  if (!perm) return res.status(404).json({ error: 'Permís no trobat' });
  res.json(perm);
};

const create = async (req, res) => {
  try {
    const perm = await Permission.create(req.body);
    res.status(201).json(perm);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const update = async (req, res) => {
  const perm = await Permission.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(perm);
};

const remove = async (req, res) => {
  await Permission.findByIdAndDelete(req.params.id);
  res.json({ message: 'Permís esborrat' });
};

module.exports = { getAll, getById, create, update, remove };
