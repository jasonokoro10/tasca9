/**
 * @file app.js
 * @description Modulo documentado para Tasca 9.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const connectDB = require('./config/database');

// Inicializar Express
const app = express();

// Conectar a Base de Datos
connectDB();

// Middlewares de Seguridad y Utilidad
app.use(helmet()); // Seguridad de cabeceras HTTP
app.use(cors()); // Control de acceso HTTP
app.use(express.json()); // Parsear JSON
app.use(express.urlencoded({ extended: true }));

// Rate Limiting Global
const dynamicRateLimiter = require('./middleware/rateLimiter');
app.use(dynamicRateLimiter);

// Rutas
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/roles', require('./routes/roleRoutes'));
app.use('/api/delegations', require('./routes/delegationRoutes'));
app.use('/api/audit', require('./routes/auditRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/permissions', require('./routes/permissionRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

// Inicializar servicios con tareas programadas (Cron)
require('./services/delegationService');

app.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a Tasca 9' });
});

// Manejo de errores global
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});

module.exports = app;
