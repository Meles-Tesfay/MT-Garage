const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  price: { type: Number, default: 0 } // Added for practical use
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
