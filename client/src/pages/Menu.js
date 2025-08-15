import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const CATEGORY_TITLES = {
  'vegetarian': 'VEG PIZZA',
  'non-vegetarian': 'NON-VEG PIZZA',
  'vegan': 'VEGAN PIZZA'
};

const Menu = () => {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    const load = async () => {
      try {
        const cached = sessionStorage.getItem('pizzas_cache');
        if (cached) {
          setPizzas(JSON.parse(cached));
          setLoading(false);
        }
        const res = await axios.get('/pizza', { headers: { 'Cache-Control': 'no-cache' } });
        setPizzas(res.data || []);
        sessionStorage.setItem('pizzas_cache', JSON.stringify(res.data || []));
      } catch (e) {
        toast.error('Failed to load menu');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const categorized = useMemo(() => {
    const map = pizzas.reduce((acc, p) => {
      const key = p.category || 'other';
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    }, {});
    // stable order
    return ['vegetarian', 'non-vegetarian', 'vegan', ...Object.keys(map).filter(k => !['vegetarian','non-vegetarian','vegan'].includes(k))]
      .filter(k => map[k])
      .map(k => ({ key: k, title: CATEGORY_TITLES[k] || k.toUpperCase(), items: map[k] }));
  }, [pizzas]);

  const addToCart = (pizza) => {
    const existing = cart.find(i => i.pizza._id === pizza._id);
    let next;
    if (existing) {
      next = cart.map(i => i.pizza._id === pizza._id ? { ...i, quantity: i.quantity + 1 } : i);
    } else {
      next = [...cart, { pizza, quantity: 1 }];
    }
    setCart(next);
    localStorage.setItem('cart', JSON.stringify(next));
    toast.success(`${pizza.name} added to cart`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Menu</h1>
          <p className="text-gray-600">Choose a category to see all pizzas inside it</p>
        </motion.div>

        {categorized.map((cat, i) => {
          const cover = cat.items[0]?.image || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800';
          return (
            <section key={cat.key} className="mb-12">
              <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl overflow-hidden shadow-lg">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                  <div className="p-8 text-white flex flex-col items-start justify-center">
                    <h2 className="text-3xl font-extrabold tracking-wide">{cat.title}</h2>
                    <p className="opacity-90 mt-3">Browse delicious {cat.title.toLowerCase()} options.</p>
                    <button
                      onClick={() => setExpanded(expanded === cat.key ? null : cat.key)}
                      className="btn btn-secondary mt-5 bg-white text-red-600 font-bold"
                    >
                      {expanded === cat.key ? 'HIDE' : 'VIEW ALL'}
                    </button>
                  </div>
                  <div className="relative">
                    <img src={cover} alt={cat.title} className="w-full h-72 object-cover" onError={(e)=>{ e.target.src='https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800'; }} />
                  </div>
                </div>
              </div>

              {expanded === cat.key && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {cat.items.map((pizza, idx) => (
                    <motion.div key={pizza._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className="bg-white rounded-lg shadow hover-lift overflow-hidden">
                      <img src={pizza.image} alt={pizza.name} className="w-full h-44 object-cover" onError={(e)=>{ e.target.src='https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400'; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-gray-800">{pizza.name}</h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{pizza.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-primary">₹{pizza.price}</span>
                          <button onClick={() => addToCart(pizza)} className="btn btn-primary text-sm py-2 px-4">Add</button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default Menu;


