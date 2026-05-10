/**
 * @file models/Role.js
 * @description Modulo documentado para Tasca 9.
 */

const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  parentRole: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    default: null
  },
  permissions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission'
  }],
  description: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

roleSchema.pre('save', function() {
  if (this.parentRole && this.parentRole.equals(this._id)) {
    throw new Error('Un rol no puede ser su propio padre.');
  }
});

module.exports = mongoose.model('Role', roleSchema);
