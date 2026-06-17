const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  year: { type: Number, required: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  type: { type: String }, // e.g. SUV, Sedan
  mileage: { type: Number },
  tag: { type: String, required: true },
  serial: { type: String },
  color: { type: String },
  status: { 
    type: String, 
    enum: ['Operational', 'Use Caution', 'In Shop', 'Critical'], 
    default: 'Operational' 
  },
  statusDescription: { type: String, default: 'Your vehicle is running smoothly.' }
});

const customerSchema = new mongoose.Schema({
  clerkId: { type: String, unique: true, sparse: true }, // Links to Clerk Auth
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Hashed password for JWT Auth
  phone: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Active', 'Inactive'], 
    default: 'Active' 
  },
  hash: { type: String }, // For legacy mapping or internal verif
  vehicles: [vehicleSchema]
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
