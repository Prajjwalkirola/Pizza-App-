const express = require('express');
const cron = require('node-cron');
const Inventory = require('../models/Inventory');
const User = require('../models/User');
const { sendLowStockNotification } = require('../utils/email');

const router = express.Router();

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Get all inventory items
router.get('/', requireAdmin, async (req, res) => {
  try {
    const inventory = await Inventory.find({}).sort({ category: 1, name: 1 });
    res.json(inventory);
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get inventory by category
router.get('/category/:category', requireAdmin, async (req, res) => {
  try {
    const { category } = req.params;
    const inventory = await Inventory.find({ category }).sort({ name: 1 });
    res.json(inventory);
  } catch (error) {
    console.error('Get inventory by category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new inventory item
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, category, currentStock, minStockLevel, unit, price, supplier } = req.body;

    const inventory = new Inventory({
      name,
      category,
      currentStock,
      minStockLevel,
      unit,
      price,
      supplier
    });

    await inventory.save();
    res.status(201).json(inventory);
  } catch (error) {
    console.error('Add inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update inventory item
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const inventory = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!inventory) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json(inventory);
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Restock inventory
router.patch('/:id/restock', requireAdmin, async (req, res) => {
  try {
    const { quantity } = req.body;
    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    await inventory.restock(quantity);
    res.json({ message: 'Inventory restocked successfully', inventory });
  } catch (error) {
    console.error('Restock inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete inventory item
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const inventory = await Inventory.findByIdAndDelete(req.params.id);
    
    if (!inventory) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    console.error('Delete inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get low stock items
router.get('/low-stock', requireAdmin, async (req, res) => {
  try {
    const lowStockItems = await Inventory.find({
      $expr: { $lte: ['$currentStock', '$minStockLevel'] }
    });

    res.json(lowStockItems);
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Manual check for low stock and send notifications
router.post('/check-low-stock', requireAdmin, async (req, res) => {
  try {
    const lowStockItems = await Inventory.find({
      $expr: { $lte: ['$currentStock', '$minStockLevel'] }
    });

    if (lowStockItems.length > 0) {
      // Get admin users
      const adminUsers = await User.find({ role: 'admin' });
      
      // Send notifications to all admin users
      for (const admin of adminUsers) {
        if (admin.email) {
          await sendLowStockNotification(admin.email, lowStockItems);
        }
      }
    }

    res.json({ 
      message: 'Low stock check completed', 
      lowStockCount: lowStockItems.length,
      items: lowStockItems 
    });
  } catch (error) {
    console.error('Check low stock error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Schedule daily low stock check (runs at 9 AM every day)
cron.schedule('0 9 * * *', async () => {
  try {
    const lowStockItems = await Inventory.find({
      $expr: { $lte: ['$currentStock', '$minStockLevel'] }
    });

    if (lowStockItems.length > 0) {
      const adminUsers = await User.find({ role: 'admin' });
      
      for (const admin of adminUsers) {
        if (admin.email) {
          await sendLowStockNotification(admin.email, lowStockItems);
        }
      }
      
      console.log(`Low stock notification sent for ${lowStockItems.length} items`);
    }
  } catch (error) {
    console.error('Scheduled low stock check error:', error);
  }
});

module.exports = router; 