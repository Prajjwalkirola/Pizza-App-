import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaPizzaSlice, FaPlus, FaMinus, FaShoppingCart } from 'react-icons/fa';

const CustomPizza = () => {
  const [ingredients, setIngredients] = useState({
    bases: [],
    sauces: [],
    cheeses: [],
    veggies: [],
    meats: []
  });
  const [selectedIngredients, setSelectedIngredients] = useState({
    base: null,
    sauce: null,
    cheese: null,
    toppings: [],
    meat: []
  });
  const [pizzaName, setPizzaName] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    try {
      const response = await axios.get('/pizza/ingredients/available');
      setIngredients(response.data);
    } catch (error) {
      toast.error('Failed to load ingredients');
    } finally {
      setLoading(false);
    }
  };

  const handleIngredientSelect = (category, item) => {
    if (category === 'base' || category === 'sauce' || category === 'cheese') {
      setSelectedIngredients(prev => ({
        ...prev,
        [category]: item
      }));
    } else if (category === 'toppings') {
      setSelectedIngredients(prev => ({
        ...prev,
        toppings: prev.toppings.includes(item._id)
          ? prev.toppings.filter(id => id !== item._id)
          : [...prev.toppings, item._id]
      }));
    } else if (category === 'meat') {
      setSelectedIngredients(prev => ({
        ...prev,
        meat: prev.meat.includes(item._id)
          ? prev.meat.filter(id => id !== item._id)
          : [...prev.meat, item._id]
      }));
    }
  };

  const calculatePrice = () => {
    let total = 0;
    
    if (selectedIngredients.base) total += selectedIngredients.base.price;
    if (selectedIngredients.sauce) total += selectedIngredients.sauce.price;
    if (selectedIngredients.cheese) total += selectedIngredients.cheese.price;
    
    selectedIngredients.toppings.forEach(toppingId => {
      const topping = ingredients.veggies.find(v => v._id === toppingId);
      if (topping) total += topping.price;
    });
    
    selectedIngredients.meat.forEach(meatId => {
      const meat = ingredients.meats.find(m => m._id === meatId);
      if (meat) total += meat.price;
    });
    
    return total;
  };

  const handleCreatePizza = async () => {
    if (!selectedIngredients.base || !selectedIngredients.sauce || !selectedIngredients.cheese) {
      toast.error('Please select base, sauce, and cheese');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post('/pizza/custom', {
        base: selectedIngredients.base._id,
        sauce: selectedIngredients.sauce._id,
        cheese: selectedIngredients.cheese._id,
        toppings: selectedIngredients.toppings,
        meat: selectedIngredients.meat,
        name: pizzaName || 'Custom Pizza'
      });

      const createdPizza = response.data;
      try {
        const raw = localStorage.getItem('cart');
        const cart = raw ? JSON.parse(raw) : [];
        const existing = cart.find((i) => i.pizza?._id === createdPizza._id);
        if (existing) {
          existing.quantity += 1;
        } else {
          cart.push({ pizza: createdPizza, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
      } catch {}

      toast.success('Custom pizza created and added to cart!');
      navigate('/cart');
    } catch (error) {
      toast.error('Failed to create custom pizza');
    } finally {
      setSubmitting(false);
    }
  };

  const isSelected = (category, item) => {
    if (category === 'base' || category === 'sauce' || category === 'cheese') {
      return selectedIngredients[category]?._id === item._id;
    } else if (category === 'toppings') {
      return selectedIngredients.toppings.includes(item._id);
    } else if (category === 'meat') {
      return selectedIngredients.meat.includes(item._id);
    }
    return false;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Create Your Custom Pizza
          </h1>
          <p className="text-xl text-gray-600">
            Choose your favorite ingredients and build the perfect pizza
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pizza Builder */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Pizza Name */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Name Your Pizza</h3>
              <input
                type="text"
                value={pizzaName}
                onChange={(e) => setPizzaName(e.target.value)}
                placeholder="Enter a name for your pizza (optional)"
                className="w-full form-input"
              />
            </div>

            {/* Base Selection */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Choose Your Base</h3>
                <div className="text-sm text-gray-600">
                  {selectedIngredients.base ? (
                    <span className="px-2 py-1 rounded-full bg-primary bg-opacity-10 text-primary font-semibold">
                      Selected: {selectedIngredients.base.name}
                    </span>
                  ) : (
                    <span className="text-gray-400">None selected</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ingredients.bases.map((base) => (
                  <button
                    key={base._id}
                    onClick={() => handleIngredientSelect('base', base)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected('base', base)
                        ? 'border-primary bg-primary bg-opacity-10'
                        : 'border-gray-200 hover:border-primary'
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">{base.name}</p>
                      <p className="text-sm text-gray-600">₹{base.price}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sauce Selection */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Choose Your Sauce</h3>
                <div className="text-sm text-gray-600">
                  {selectedIngredients.sauce ? (
                    <span className="px-2 py-1 rounded-full bg-primary bg-opacity-10 text-primary font-semibold">
                      Selected: {selectedIngredients.sauce.name}
                    </span>
                  ) : (
                    <span className="text-gray-400">None selected</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ingredients.sauces.map((sauce) => (
                  <button
                    key={sauce._id}
                    onClick={() => handleIngredientSelect('sauce', sauce)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected('sauce', sauce)
                        ? 'border-primary bg-primary bg-opacity-10'
                        : 'border-gray-200 hover:border-primary'
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">{sauce.name}</p>
                      <p className="text-sm text-gray-600">₹{sauce.price}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Cheese Selection */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Choose Your Cheese</h3>
                <div className="text-sm text-gray-600">
                  {selectedIngredients.cheese ? (
                    <span className="px-2 py-1 rounded-full bg-primary bg-opacity-10 text-primary font-semibold">
                      Selected: {selectedIngredients.cheese.name}
                    </span>
                  ) : (
                    <span className="text-gray-400">None selected</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ingredients.cheeses.map((cheese) => (
                  <button
                    key={cheese._id}
                    onClick={() => handleIngredientSelect('cheese', cheese)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected('cheese', cheese)
                        ? 'border-primary bg-primary bg-opacity-10'
                        : 'border-gray-200 hover:border-primary'
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">{cheese.name}</p>
                      <p className="text-sm text-gray-600">₹{cheese.price}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Veggie Toppings */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Veggie Toppings</h3>
                <div className="flex flex-wrap gap-2 max-w-sm justify-end">
                  {selectedIngredients.toppings.length > 0 ? (
                    selectedIngredients.toppings.map(id => (
                      <span key={id} className="px-2 py-1 rounded-full text-xs bg-green-50 text-green-700 border border-green-200">
                        {ingredients.veggies.find(v => v._id === id)?.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">None selected</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ingredients.veggies.map((veggie) => (
                  <button
                    key={veggie._id}
                    onClick={() => handleIngredientSelect('toppings', veggie)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected('toppings', veggie)
                        ? 'border-primary bg-primary bg-opacity-10'
                        : 'border-gray-200 hover:border-primary'
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">{veggie.name}</p>
                      <p className="text-sm text-gray-600">₹{veggie.price}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Meat Toppings */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Meat Toppings</h3>
                <div className="flex flex-wrap gap-2 max-w-sm justify-end">
                  {selectedIngredients.meat.length > 0 ? (
                    selectedIngredients.meat.map(id => (
                      <span key={id} className="px-2 py-1 rounded-full text-xs bg-red-50 text-red-700 border border-red-200">
                        {ingredients.meats.find(m => m._id === id)?.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">None selected</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ingredients.meats.map((meat) => (
                  <button
                    key={meat._id}
                    onClick={() => handleIngredientSelect('meat', meat)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected('meat', meat)
                        ? 'border-primary bg-primary bg-opacity-10'
                        : 'border-gray-200 hover:border-primary'
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">{meat.name}</p>
                      <p className="text-sm text-gray-600">₹{meat.price}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Pizza Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:sticky lg:top-8"
          >
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Your Custom Pizza</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Base:</span>
                  <span>{selectedIngredients.base?.name || 'Not selected'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Sauce:</span>
                  <span>{selectedIngredients.sauce?.name || 'Not selected'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Cheese:</span>
                  <span>{selectedIngredients.cheese?.name || 'Not selected'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Veggie Toppings:</span>
                  <span>
                    {selectedIngredients.toppings.length > 0
                      ? selectedIngredients.toppings.map(id => 
                          ingredients.veggies.find(v => v._id === id)?.name
                        ).join(', ')
                      : 'None selected'
                    }
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Meat Toppings:</span>
                  <span>
                    {selectedIngredients.meat.length > 0
                      ? selectedIngredients.meat.map(id => 
                          ingredients.meats.find(m => m._id === id)?.name
                        ).join(', ')
                      : 'None selected'
                    }
                  </span>
                </div>
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center text-2xl font-bold">
                  <span>Total Price:</span>
                  <span className="text-primary">₹{calculatePrice()}</span>
                </div>
              </div>

              <button
                onClick={handleCreatePizza}
                disabled={submitting || !selectedIngredients.base || !selectedIngredients.sauce || !selectedIngredients.cheese}
                className="w-full btn btn-primary py-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Pizza...
                  </div>
                ) : (
                  'Create Custom Pizza'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CustomPizza; 