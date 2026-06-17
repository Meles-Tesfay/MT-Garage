const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  clerkId: { type: String, unique: true, sparse: true }, // Links to Clerk Auth
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Hashed password for JWT Auth
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phone: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Employee', 'Manager', 'Admin', 'Super Admin'], 
    default: 'Employee',
    required: true
  },
  active: { type: Boolean, default: true },
  availability: { 
    type: String, 
    enum: ['Available', 'Busy'], 
    default: 'Available' 
  },
  // Keeping separate role ID if needed for strict legacy mapping, 
  // but 'role' string is better for modern app logic.
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
