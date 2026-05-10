/**
 * @file utils/seed.js
 * @description Modulo documentado para Tasca 9.
 */

const mongoose = require('mongoose');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const User = require('../models/User');
const Task = require('../models/Task');
const AuditLog = require('../models/AuditLog');
const DelegatedPermission = require('../models/DelegatedPermission');
const TokenBlacklist = require('../models/TokenBlacklist');
const PasswordReset = require('../models/PasswordReset');
require('dotenv').config({ path: '../../.env' });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tasca9_jwt_advanced');
    
    // 1. Limpiar datos previos (TODO)
    await Role.deleteMany({});
    await Permission.deleteMany({});
    await User.deleteMany({});
    await Task.deleteMany({});
    await AuditLog.deleteMany({});
    await DelegatedPermission.deleteMany({});
    await TokenBlacklist.deleteMany({});
    await PasswordReset.deleteMany({});
    
    console.log('🧹 DB Limpia (Roles, Permisos, Usuarios, Tareas, Auditoría)');

    // 2. Crear Permisos Básicos
    const perms = await Permission.insertMany([
      { name: 'users:read', description: 'Ver usuarios', category: 'users' },
      { name: 'users:manage', description: 'Crear/Editar/Borrar usuarios', category: 'users' },
      { name: 'tasks:read', description: 'Leer tareas', category: 'tasks' },
      { name: 'tasks:create', description: 'Crear tareas', category: 'tasks' },
      { name: 'tasks:assign', description: 'Asignar tareas a otros', category: 'tasks' },
      { name: 'system:configure', description: 'Configuración total', category: 'system' }
    ]);

    const getPermId = (name) => perms.find(p => p.name === name)._id;

    // 3. Crear Jerarquía de Roles
    // Primero creamos el nivel más bajo (sin padre)
    const viewerRole = await Role.create({
      name: 'VIEWER',
      level: 1,
      permissions: [getPermId('tasks:read')],
      description: 'Solo lectura de tareas'
    });

    const userRole = await Role.create({
      name: 'USER',
      level: 2,
      parentRole: viewerRole._id,
      permissions: [getPermId('tasks:create')],
      description: 'Usuario estándar'
    });

    const managerRole = await Role.create({
      name: 'MANAGER',
      level: 3,
      parentRole: userRole._id,
      permissions: [getPermId('tasks:assign'), getPermId('users:read')],
      description: 'Gestor de equipos'
    });

    const adminRole = await Role.create({
      name: 'ADMIN',
      level: 4,
      parentRole: managerRole._id,
      permissions: [getPermId('users:manage')],
      description: 'Administrador total de usuarios'
    });

    const superAdminRole = await Role.create({
      name: 'SUPER_ADMIN',
      level: 5,
      parentRole: adminRole._id,
      permissions: [getPermId('system:configure')],
      description: 'Dios del sistema'
    });

    console.log('✅ Seed completado con éxito');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en Seed:', error);
    process.exit(1);
  }
};

seedData();
