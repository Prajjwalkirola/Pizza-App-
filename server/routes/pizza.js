const express = require('express');
const Pizza = require('../models/Pizza');
const Inventory = require('../models/Inventory');

const router = express.Router();

// Get all available pizzas
router.get('/', async (req, res) => {
  try {
    const pizzas = await Pizza.find({ isAvailable: true }).populate('ingredients');
    res.json(pizzas);
  } catch (error) {
    console.error('Get pizzas error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pizza by ID
router.get('/:id', async (req, res) => {
  try {
    const pizza = await Pizza.findById(req.params.id);
    if (!pizza) {
      return res.status(404).json({ message: 'Pizza not found' });
    }
    res.json(pizza);
  } catch (error) {
    console.error('Get pizza error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available ingredients for custom pizza
router.get('/ingredients/available', async (req, res) => {
  try {
    const bases = await Inventory.find({ category: 'base', isAvailable: true });
    const sauces = await Inventory.find({ category: 'sauce', isAvailable: true });
    const cheeses = await Inventory.find({ category: 'cheese', isAvailable: true });
    const veggies = await Inventory.find({ category: 'veggies', isAvailable: true });
    const meats = await Inventory.find({ category: 'meat', isAvailable: true });

    res.json({
      bases,
      sauces,
      cheeses,
      veggies,
      meats
    });
  } catch (error) {
    console.error('Get ingredients error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create custom pizza
router.post('/custom', async (req, res) => {
  try {
    const { base, sauce, cheese, toppings, meat, name } = req.body;

    // Validate ingredients
    const baseItem = await Inventory.findOne({ _id: base, category: 'base', isAvailable: true });
    const sauceItem = await Inventory.findOne({ _id: sauce, category: 'sauce', isAvailable: true });
    const cheeseItem = await Inventory.findOne({ _id: cheese, category: 'cheese', isAvailable: true });

    if (!baseItem || !sauceItem || !cheeseItem) {
      return res.status(400).json({ message: 'Invalid ingredients selected' });
    }

    // Calculate price
    let totalPrice = baseItem.price + sauceItem.price + cheeseItem.price;

    // Add toppings price
    if (toppings && toppings.length > 0) {
      const toppingItems = await Inventory.find({ _id: { $in: toppings }, category: 'veggies', isAvailable: true });
      toppingItems.forEach(item => {
        totalPrice += item.price;
      });
    }

    // Add meat price
    if (meat && meat.length > 0) {
      const meatItems = await Inventory.find({ _id: { $in: meat }, category: 'meat', isAvailable: true });
      meatItems.forEach(item => {
        totalPrice += item.price;
      });
    }

    // Create custom pizza
    const customPizza = new Pizza({
      name: name || 'Custom Pizza',
      description: 'Your custom pizza creation',
      price: totalPrice,
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
      category: meat && meat.length > 0 ? 'non-vegetarian' : 'vegetarian',
      isCustom: true,
      ingredients: {
        base: baseItem.name,
        sauce: sauceItem.name,
        cheese: cheeseItem.name,
        toppings: toppings || [],
        meat: meat || []
      }
    });

    await customPizza.save();

    res.status(201).json(customPizza);
  } catch (error) {
    console.error('Create custom pizza error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Add new pizza
router.post('/', async (req, res) => {
  try {
    const { name, description, price, image, category, ingredients } = req.body;

    const pizza = new Pizza({
      name,
      description,
      price,
      image,
      category,
      ingredients
    });

    await pizza.save();
    res.status(201).json(pizza);
  } catch (error) {
    console.error('Add pizza error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Update pizza
router.put('/:id', async (req, res) => {
  try {
    const pizza = await Pizza.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!pizza) {
      return res.status(404).json({ message: 'Pizza not found' });
    }

    res.json(pizza);
  } catch (error) {
    console.error('Update pizza error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete pizza
router.delete('/:id', async (req, res) => {
  try {
    const pizza = await Pizza.findByIdAndDelete(req.params.id);
    
    if (!pizza) {
      return res.status(404).json({ message: 'Pizza not found' });
    }

    res.json({ message: 'Pizza deleted successfully' });
  } catch (error) {
    console.error('Delete pizza error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 