/**
 * @file services/emailService.js
 * @description Modulo documentado para Tasca 9.
 */

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
  port: process.env.EMAIL_PORT || 2525,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendResetPasswordEmail = async (email, token) => {
  try {
    // Si no hay credenciales, simulamos el envío en consola
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('-----------------------------------------');
      console.log(`📧 SIMULACIÓN EMAIL para: ${email}`);
      console.log(`🔗 Token de recuperación: ${token}`);
      console.log('-----------------------------------------');
      return true;
    }

    const resetUrl = `http://localhost:3000/api/auth/reset-password/${token}`;
    
    await transporter.sendMail({
      from: '"MarketHub Security" <noreply@markethub.com>',
      to: email,
      subject: 'Recuperación de contraseña',
      html: `<p>Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace:</p>
             <a href="${resetUrl}">${resetUrl}</a>
             <p>Este enlace caducará en 1 hora.</p>`
    });
    return true;
  } catch (error) {
    console.error('❌ Error enviando email (simulado):', error.message);
    // No lanzamos el error para que el flujo de la API no se rompa
    return false;
  }
};

module.exports = { sendResetPasswordEmail };
