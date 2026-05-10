/**
 * @file services/permissionService.js
 * @description Modulo documentado para Tasca 9.
 */

const Role = require('../models/Role');

/**
 * Obtiene todos los permisos de un rol de forma recursiva (Herencia)
 */
const getRolePermissions = async (roleId) => {
  const role = await Role.findById(roleId).populate('permissions');
  if (!role) return [];

  // 1. Empezamos con los permisos propios del rol
  let allPermissions = [...role.permissions];

  // 2. Si tiene un rol padre, buscamos sus permisos recursivamente
  if (role.parentRole) {
    const parentPermissions = await getRolePermissions(role.parentRole);
    
    // Unimos los permisos evitando duplicados por ID
    const permissionIds = new Set(allPermissions.map(p => p._id.toString()));
    
    parentPermissions.forEach(p => {
      if (!permissionIds.has(p._id.toString())) {
        allPermissions.push(p);
        permissionIds.add(p._id.toString());
      }
    });
  }

  return allPermissions;
};

module.exports = { getRolePermissions };
