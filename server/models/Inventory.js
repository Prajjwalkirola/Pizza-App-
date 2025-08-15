const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['base', 'sauce', 'cheese', 'veggies', 'meat'],
    required: true
  },
  currentStock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  minStockLevel: {
    type: Number,
    required: true,
    min: 0,
    default: 20
  },
  unit: {
    type: String,
    required: true,
    default: 'pieces'
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  },
  supplier: {
    name: String,
    contact: String,
    email: String
  }
}, {
  timestamps: true
});

// Check if stock is low
inventorySchema.methods.isLowStock = function() {
  return this.currentStock <= this.minStockLevel;
};

// Update stock after order
inventorySchema.methods.updateStock = function(quantity) {
  this.currentStock = Math.max(0, this.currentStock - quantity);
  if (this.currentStock === 0) {
    this.isAvailable = false;
  }
  return this.save();
};

// Restock inventory
inventorySchema.methods.restock = function(quantity) {
  this.currentStock += quantity;
  this.isAvailable = true;
  this.lastRestocked = new Date();
  return this.save();
};

module.exports = mongoose.model('Inventory', inventorySchema); 