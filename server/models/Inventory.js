const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  partNumber: {
    type: String,
    required: true,
    unique: true
  },
  quantity: {
    type: Number,
    required: true,
    default: 0
  },
  sold: {
    type: Number,
    required: true,
    default: 0
  },
  buyPrice: {
    type: Number,
    require: true
  },
  sellPrice: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    default: 'General'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Inventory', inventorySchema);
