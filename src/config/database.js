/**
 * @file config/database.js
 * @description Modulo documentado para Tasca 9.
 */

const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error en MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
