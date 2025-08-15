import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaPizzaSlice, FaTruck, FaClock, FaStar, FaArrowRight } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const Home = () => {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState(localStorage.getItem('deliveryAddress') || '');
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    const fetchPizzas = async () => {
      try {
        const res = await axios.get('/pizza');
        setPizzas(res.data || []);
      } catch (e) {
        // silently ignore on home
        setPizzas([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPizzas();
  }, []);

  const features = [
    {
      icon: <FaPizzaSlice className="text-3xl" />,
      title: 'Fresh Ingredients',
      description: 'We use only the finest and freshest ingredients for our pizzas.'
    },
    {
      icon: <FaTruck className="text-3xl" />,
      title: 'Fast Delivery',
      description: 'Get your pizza delivered to your doorstep in 30 minutes or less.'
    },
    {
      icon: <FaClock className="text-3xl" />,
      title: '24/7 Service',
      description: 'Order your favorite pizza anytime, day or night.'
    },
    {
      icon: <FaStar className="text-3xl" />,
      title: 'Best Quality',
      description: 'Consistently rated as the best pizza delivery service in town.'
    }
  ];



  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
        <div className="absolute inset-0 bg-black opacity-30"></div>
        
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center text-white px-4"
        >
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-white">
            Build Your Perfect Pizza
            <span className="block text-yellow-300 mt-2">Fresh. Fast. Made Your Way.</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
            Order in three simple steps: choose a pizza, customize if you like, and get it delivered hot in 30 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/menu"
              className="bg-yellow-400 text-black px-8 py-4 rounded-full text-lg font-bold hover:bg-yellow-300 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
            >
              Browse Menu
              <FaArrowRight />
            </Link>
            <Link
              to="/custom-pizza"
              className="border-2 border-white text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-white hover:text-black transition-all duration-300 transform hover:scale-105"
            >
              Create Custom Pizza
            </Link>
          </div>

          {/* Quick steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto mt-10">
            {[
              { title: 'Pick a Pizza', desc: 'Choose from our best-sellers' },
              { title: 'Customize', desc: 'Add your favorite toppings' },
              { title: 'Enjoy Fast Delivery', desc: 'Hot and fresh to your door' },
            ].map((s, i) => (
              <div key={i} className="glass rounded-xl p-4">
                <p className="text-lg font-bold">{s.title}</p>
                <p className="opacity-90">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Location Prompt Card */}
          <div className="max-w-2xl mx-auto mt-8 text-left">
            <div className="bg-white rounded-xl shadow-xl overflow-hidden">
              <div className="p-4">
                <p className="text-gray-700 font-semibold mb-2">Delivery Location</p>
                <div className="flex gap-2">
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={'Enter your city or area (e.g., Connaught Place, Delhi)'}
                    className="flex-1 form-input"
                  />
                  <button
                    onClick={() => {
                      if (!address.trim()) {
                        toast.error('Please enter a location');
                        return;
                      }
                      localStorage.setItem('deliveryAddress', address.trim());
                      toast.success('Location saved');
                    }}
                    className="btn btn-primary"
                  >
                    Save
                  </button>
                </div>
                <button
                  onClick={() => {
                    if (!navigator.geolocation) {
                      toast.error('Geolocation not supported');
                      return;
                    }
                    setDetecting(true);
                    navigator.geolocation.getCurrentPosition(
                      async (pos) => {
                        try {
                          const { latitude, longitude } = pos.coords;
                          // Use Nominatim for reverse geocoding (no API key) for dev
                          const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
                          const data = await resp.json();
                          const label = data?.display_name || `Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)}`;
                          setAddress(label);
                          localStorage.setItem('deliveryAddress', label);
                          toast.success('Location detected');
                        } catch (e) {
                          toast.error('Unable to resolve location name');
                        } finally {
                          setDetecting(false);
                        }
                      },
                      () => { toast.error('Unable to fetch location'); setDetecting(false); }
                    );
                  }}
                  className="mt-3 text-primary font-semibold"
                >
                  {detecting ? 'Detecting…' : 'Find my current location'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Floating pizza animation */}
        <motion.div
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 right-10 text-6xl text-yellow-400 opacity-30"
        >
          🍕
        </motion.div>
      </section>

      {/* Popular Pizzas */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Popular Pizzas</h2>
              <p className="text-gray-600">Handpicked favorites loved by our customers</p>
            </div>
            <Link to="/dashboard" className="btn btn-primary">View Full Menu</Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map((i) => (
                <div key={i} className="bg-gray-100 rounded-lg h-64 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pizzas.slice(0, 4).map((pizza) => (
                <motion.div
                  key={pizza._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover-lift"
                >
                  <img
                    src={pizza.image}
                    alt={pizza.name}
                    className="w-full h-40 object-cover"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400'; }}
                  />
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-800">{pizza.name}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{pizza.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-primary">₹{pizza.price}</span>
                      <Link to="/dashboard" className="btn btn-secondary text-sm">Order</Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Why Choose Our Pizza?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We're committed to providing the best pizza experience with quality ingredients and exceptional service.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white text-center p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="text-primary mb-6 flex justify-center">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Section similar to Domino's */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-800 mb-8">Explore</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[ 
              { title: 'OUR MENU', desc: 'Explore our range of delicious pizzas, delivered in 30 minutes!', cta: 'DISCOVER PIZZA', to: '/dashboard' },
              { title: 'NEARBY STORE', desc: 'Find a pizza store near you for takeaway or dine-in.', cta: 'FIND STORE', to: '/dashboard' },
              { title: 'BIRTHDAY PARTY', desc: 'Celebrate birthdays with hot & fresh pizzas.', cta: 'BOOK NOW', to: '/event/book' },
              { title: 'CATERING', desc: "Live kitchen for weddings and corporate events.", cta: 'BOOK NOW', to: '/event/book' },
            ].map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="bg-gray-50 rounded-xl p-6 shadow hover:shadow-md hover-lift"
              >
                <h3 className="text-lg font-bold text-gray-800 mb-2">{card.title}</h3>
                <p className="text-gray-600 mb-4">{card.desc}</p>
                <Link to={card.to} className="btn btn-primary">{card.cta}</Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Order?
            </h2>
            <p className="text-xl text-white mb-8 max-w-2xl mx-auto opacity-90">
              Join thousands of satisfied customers and experience the best pizza delivery service today!
            </p>
            <Link
              to="/register"
              className="bg-yellow-400 text-black px-8 py-4 rounded-full text-lg font-bold hover:bg-yellow-300 transition-all duration-300 transform hover:scale-105 shadow-lg inline-flex items-center gap-2"
            >
              Get Started Now
              <FaArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home; 