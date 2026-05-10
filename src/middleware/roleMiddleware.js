/**
 * @file middleware/roleMiddleware.js
 * @description Modulo documentado para Tasca 9.
 */

const permissionService = require('../services/permissionService');
const User = require('../models/User');

/**
 * Middleware para verificar permisos dinámicos (Jerarquía + Delegación)
 */
const hasPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      // 1. Obtener usuario con su rol y permisos delegados
      const user = await User.findById(req.user.userId).populate('role');
      
      if (!user || !user.isActive) {
        return res.status(403).json({ error: 'Usuario inactivo o no encontrado' });
      }

      if (!user.role) {
        return res.status(403).json({ error: 'Usuario sin rol asignado' });
      }

      // 2. Obtener todos los permisos del rol (incluyendo herencia)
      const rolePermissions = await permissionService.getRolePermissions(user.role._id);
      
      // 3. Unir con permisos delegados directos del usuario
      // (Nota: En la Fase 4 refinaremos esto para comprobar la expiración de la delegación)
      const allPermissionNames = [
        ...rolePermissions.map(p => p.name),
        ...(await User.findById(user._id).populate('permissions')).permissions.map(p => p.name)
      ];

      const adminOverrides = {
        ADMIN: ['audit:view'],
        SUPER_ADMIN: ['*']
      };
      const overridePermissions = adminOverrides[user.role.name] || [];
      const hasOverride = overridePermissions.includes('*') || overridePermissions.includes(requiredPermission);

      // 4. Verificar si tiene el permiso requerido
      if (allPermissionNames.includes(requiredPermission) || hasOverride) {
        return next();
      }

      return res.status(403).json({ 
        error: `No tienes el permiso necesario: ${requiredPermission}` 
      });
    } catch (error) {
      res.status(500).json({ error: 'Error al verificar permisos' });
    }
  };
};

module.exports = { hasPermission };
