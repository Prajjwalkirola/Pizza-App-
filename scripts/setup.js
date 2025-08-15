const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../server/models/User');
const Pizza = require('../server/models/Pizza');
const Inventory = require('../server/models/Inventory');

// Sample data
const samplePizzas = [
  {
    name: 'Margherita',
    description: 'Classic tomato sauce with mozzarella cheese and fresh basil',
    price: 299,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
    category: 'vegetarian',
    ingredients: {
      base: 'Thin Crust',
      sauce: 'Tomato Sauce',
      cheese: 'Mozzarella',
      toppings: ['Basil'],
      meat: []
    }
  },
  {
    name: 'Pepperoni',
    description: 'Spicy pepperoni with melted cheese and tomato sauce',
    price: 399,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
    category: 'non-vegetarian',
    ingredients: {
      base: 'Thick Crust',
      sauce: 'Tomato Sauce',
      cheese: 'Mozzarella',
      toppings: [],
      meat: ['Pepperoni']
    }
  },
  {
    name: 'Veggie Supreme',
    description: 'Loaded with fresh vegetables and premium cheese',
    price: 349,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400',
    category: 'vegetarian',
    ingredients: {
      base: 'Thin Crust',
      sauce: 'White Sauce',
      cheese: 'Cheddar',
      toppings: ['Bell Peppers', 'Mushrooms', 'Onions', 'Olives'],
      meat: []
    }
  },
  {
    name: 'BBQ Chicken',
    description: 'BBQ sauce with grilled chicken and red onions',
    price: 449,
    image: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400',
    category: 'non-vegetarian',
    ingredients: {
      base: 'Thick Crust',
      sauce: 'BBQ Sauce',
      cheese: 'Mozzarella',
      toppings: ['Red Onions'],
      meat: ['Chicken']
    }
  },
  {
    name: 'Vegan Delight',
    description: 'Plant-based cheese with fresh vegetables',
    price: 379,
    image: 'https://images.unsplash.com/photo-1571066811605-7169b9d1b77a?w=400',
    category: 'vegan',
    ingredients: {
      base: 'Thin Crust',
      sauce: 'Tomato Sauce',
      cheese: 'Vegan Cheese',
      toppings: ['Bell Peppers', 'Mushrooms', 'Spinach'],
      meat: []
    }
  }
];

const sampleInventory = [
  // Bases
  { name: 'Thin Crust', category: 'base', currentStock: 50, minStockLevel: 20, unit: 'pieces', price: 50 },
  { name: 'Thick Crust', category: 'base', currentStock: 50, minStockLevel: 20, unit: 'pieces', price: 60 },
  { name: 'Stuffed Crust', category: 'base', currentStock: 30, minStockLevel: 15, unit: 'pieces', price: 80 },
  { name: 'Gluten Free', category: 'base', currentStock: 25, minStockLevel: 10, unit: 'pieces', price: 100 },
  { name: 'Whole Wheat', category: 'base', currentStock: 40, minStockLevel: 15, unit: 'pieces', price: 70 },

  // Sauces
  { name: 'Tomato Sauce', category: 'sauce', currentStock: 100, minStockLevel: 30, unit: 'bottles', price: 20 },
  { name: 'White Sauce', category: 'sauce', currentStock: 80, minStockLevel: 25, unit: 'bottles', price: 25 },
  { name: 'BBQ Sauce', category: 'sauce', currentStock: 60, minStockLevel: 20, unit: 'bottles', price: 30 },
  { name: 'Pesto Sauce', category: 'sauce', currentStock: 40, minStockLevel: 15, unit: 'bottles', price: 35 },
  { name: 'Buffalo Sauce', category: 'sauce', currentStock: 50, minStockLevel: 15, unit: 'bottles', price: 28 },

  // Cheeses
  { name: 'Mozzarella', category: 'cheese', currentStock: 200, minStockLevel: 50, unit: 'kg', price: 40 },
  { name: 'Cheddar', category: 'cheese', currentStock: 150, minStockLevel: 40, unit: 'kg', price: 45 },
  { name: 'Parmesan', category: 'cheese', currentStock: 100, minStockLevel: 30, unit: 'kg', price: 60 },
  { name: 'Vegan Cheese', category: 'cheese', currentStock: 80, minStockLevel: 25, unit: 'kg', price: 70 },
  { name: 'Blue Cheese', category: 'cheese', currentStock: 60, minStockLevel: 20, unit: 'kg', price: 55 },

  // Veggies
  { name: 'Bell Peppers', category: 'veggies', currentStock: 50, minStockLevel: 20, unit: 'kg', price: 15 },
  { name: 'Mushrooms', category: 'veggies', currentStock: 40, minStockLevel: 15, unit: 'kg', price: 20 },
  { name: 'Onions', category: 'veggies', currentStock: 60, minStockLevel: 25, unit: 'kg', price: 10 },
  { name: 'Olives', category: 'veggies', currentStock: 30, minStockLevel: 10, unit: 'kg', price: 25 },
  { name: 'Spinach', category: 'veggies', currentStock: 35, minStockLevel: 15, unit: 'kg', price: 18 },
  { name: 'Tomatoes', category: 'veggies', currentStock: 70, minStockLevel: 30, unit: 'kg', price: 12 },
  { name: 'Basil', category: 'veggies', currentStock: 25, minStockLevel: 10, unit: 'kg', price: 30 },
  { name: 'Red Onions', category: 'veggies', currentStock: 45, minStockLevel: 20, unit: 'kg', price: 14 },

  // Meat
  { name: 'Pepperoni', category: 'meat', currentStock: 80, minStockLevel: 30, unit: 'kg', price: 50 },
  { name: 'Chicken', category: 'meat', currentStock: 100, minStockLevel: 40, unit: 'kg', price: 45 },
  { name: 'Sausage', category: 'meat', currentStock: 60, minStockLevel: 25, unit: 'kg', price: 40 },
  { name: 'Bacon', category: 'meat', currentStock: 70, minStockLevel: 30, unit: 'kg', price: 55 },
  { name: 'Ham', category: 'meat', currentStock: 50, minStockLevel: 20, unit: 'kg', price: 48 }
];

async function setupDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pizza_delivery');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Pizza.deleteMany({});
    await Inventory.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@pizzadelivery.com',
      password: adminPassword,
      role: 'admin',
      isEmailVerified: true
    });
    await adminUser.save();
    console.log('Created admin user (admin@pizzadelivery.com / admin123)');

    // Create sample user
    const userPassword = await bcrypt.hash('user123', 10);
    const sampleUser = new User({
      name: 'John Doe',
      email: 'user@pizzadelivery.com',
      password: userPassword,
      role: 'user',
      isEmailVerified: true
    });
    await sampleUser.save();
    console.log('Created sample user (user@pizzadelivery.com / user123)');

    // Create sample pizzas
    for (const pizzaData of samplePizzas) {
      const pizza = new Pizza(pizzaData);
      await pizza.save();
    }
    console.log(`Created ${samplePizzas.length} sample pizzas`);

    // Create inventory items
    for (const inventoryData of sampleInventory) {
      const inventory = new Inventory(inventoryData);
      await inventory.save();
    }
    console.log(`Created ${sampleInventory.length} inventory items`);

    console.log('\n✅ Setup completed successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@pizzadelivery.com / admin123');
    console.log('User: user@pizzadelivery.com / user123');
    console.log('\n🚀 Start the application with: npm run dev');

  } catch (error) {
    console.error('Setup failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = setupDatabase; 