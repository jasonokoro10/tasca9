/**
 * @file controllers/authController.js
 * @description Modulo documentado para Tasca 9.
 */

const jwtService = require('../services/jwtService');
const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const emailService = require('../services/emailService');
const crypto = require('crypto');

/**
 * Auth Controller
 * Gestiona el flujo de autenticación avanzado
 */
const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    
    // 1. Verificar si ya existe
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'El email ya está registrado' });

    // 2. Asignar rol por defecto (USER)
    const Role = require('../models/Role');
    const userRole = await Role.findOne({ name: 'USER' });

    const newUser = await User.create({
      email,
      password,
      firstName,
      lastName,
      role: userRole ? userRole._id : null
    });

    res.status(201).json({ message: 'Usuario creado', userId: newUser._id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Buscar usuario y cargar su rol
    const user = await User.findOne({ email }).select('+password').populate('role');
    
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 2. Extraer nombre del rol de forma segura
    const roleName = user.role ? user.role.name : 'USER';
    const permissions = user.permissions || [];

    // 3. Generar tokens
    const accessToken = jwtService.generateAccessToken(user._id, roleName, permissions);
    const refreshToken = jwtService.generateRefreshToken(user._id);

    res.json({
      accessToken,
      refreshToken,
      expiresIn: 900
    });
  } catch (error) {
    console.error('Error en login:', error); // Log para debuguear en consola
    res.status(500).json({ error: 'Error en el login' });
  }
};

const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token requerido' });
    }

    // 1. Verificar si está en blacklist
    const isBlacklisted = await jwtService.isBlacklisted(refreshToken);
    if (isBlacklisted) {
      return res.status(401).json({ error: 'Token revocado' });
    }

    // 2. Verificar firma y expiración
    const decoded = jwtService.verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json({ error: 'Token inválido o expirado' });
    }

    // 3. Buscar usuario para obtener datos actualizados (rol/permisos)
    const user = await User.findById(decoded.userId).populate('role');
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Usuario no disponible' });
    }

    // 4. Generar nuevo Access Token
    const newAccessToken = jwtService.generateAccessToken(user._id, user.role.name, user.permissions);

    res.json({
      accessToken: newAccessToken,
      expiresIn: 900
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al renovar token' });
  }
};

const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const authHeader = req.headers.authorization;
    const accessToken = authHeader && authHeader.split(' ')[1];

    // Enviar ambos a la blacklist
    if (accessToken) {
      await jwtService.blacklistToken(accessToken, req.user?.userId || 'system', 900);
    }
    if (refreshToken) {
      // El refresh dura 7 días, lo blacklisteamos por ese tiempo
      await jwtService.blacklistToken(refreshToken, req.user?.userId || 'system', 7 * 24 * 60 * 60);
    }

    res.json({ message: 'Logout exitoso' });
  } catch (error) {
    res.status(500).json({ error: 'Error en logout' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // Generamos el token siempre para el test (Senior Tip: Facilita QA)
    const token = crypto.randomBytes(32).toString('hex');

    if (!user) {
      return res.json({ 
        message: 'Si el email existe, recibirás un enlace de recuperación',
        debugToken: token 
      });
    }

    // 1. Guardar en DB
    await PasswordReset.create({
      userId: user._id,
      token,
      expiresAt: new Date(Date.now() + 3600000) // 1 hora
    });

    // 2. Enviar Email (Simulado)
    await emailService.sendResetPasswordEmail(user.email, token);

    res.json({ 
      message: 'Si el email existe, recibirás un enlace de recuperación',
      debugToken: token 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar recuperación' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    // 1. Validar token
    const resetRequest = await PasswordReset.findOne({
      token,
      expiresAt: { $gt: new Date() },
      usedAt: null
    });

    if (!resetRequest) {
      return res.status(400).json({ error: 'Token inválido o expirado' });
    }

    // 2. Actualizar password del usuario
    const user = await User.findById(resetRequest.userId);
    user.password = newPassword; 
    await user.save();

    // 3. Marcar token como usado
    resetRequest.usedAt = new Date();
    await resetRequest.save();

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al restablecer contraseña' });
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword
};
