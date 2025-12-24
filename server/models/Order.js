const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Customer', 
    required: true 
  },
  employee: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Employee'
  },
  title: { type: String, required: true },
  description: { type: String },
  // Snapshot of vehicle info at time of order (in case customer changes it later)
  vehicleSnapshot: {
    year: Number,
    make: String,
    model: String,
    tag: String,
    vin: String 
  },
  services: [{ 
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    completed: { type: Boolean, default: false }
  }],
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Cancelled', 'Scheduled'],
    default: 'Pending'
  },
  notes: {
    internal: String, // notes_for_internal_use
    customer: String  // notes_for_customer
  },
  additionalRequest: String,
  additionalRequestCompleted: { type: Boolean, default: false },
  
  totalPrice: { type: Number, default: 0 },
  
  dates: {
    received: { type: Date, default: Date.now },
    estimatedCompletion: Date,
    actualCompletion: Date
  },
  
  hash: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
