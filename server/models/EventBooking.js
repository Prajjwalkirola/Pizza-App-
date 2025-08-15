const mongoose = require('mongoose');

const eventBookingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    eventType: { 
      type: String, 
      enum: ['birthday', 'party', 'corporate', 'catering', 'kids_party', 'anniversary', 'other'],
      required: true 
    },
    date: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },
    address: { type: String, required: true, trim: true },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('EventBooking', eventBookingSchema);


