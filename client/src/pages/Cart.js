import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FaTrash,
  FaPlus,
  FaMinus,
  FaShoppingCart,
  FaArrowLeft,
} from "react-icons/fa";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  useEffect(() => {
    // Keep a session snapshot for restore after login
    try {
      localStorage.setItem(
        "session",
        JSON.stringify({
          cart,
          deliveryAddress: localStorage.getItem("deliveryAddress") || "",
        })
      );
    } catch {}
  }, [cart]);

  const loadCart = () => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const updateQuantity = (pizzaId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(pizzaId);
      return;
    }

    const updatedCart = cart.map((item) =>
      item.pizza._id === pizzaId ? { ...item, quantity: newQuantity } : item
    );
    updateCart(updatedCart);
  };

  const removeFromCart = (pizzaId) => {
    const updatedCart = cart.filter((item) => item.pizza._id !== pizzaId);
    updateCart(updatedCart);
    toast.success("Item removed from cart");
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
    toast.success("Cart cleared");
  };

  const calculateTotal = () => {
    return cart.reduce(
      (total, item) => total + item.pizza.price * item.quantity,
      0
    );
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    try {
      setLoading(true);

      // Build payload
      const itemsPayload = cart.map((item) => ({
        pizza: item.pizza._id,
        quantity: item.quantity,
      }));

      // Minimal address placeholder
      const deliveryAddress = {
        street: "N/A",
        city: "N/A",
        state: "N/A",
        zipCode: "000000",
      };

      const response = await fetch(
        `${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: localStorage.getItem("token")
              ? `Bearer ${localStorage.getItem("token")}`
              : "",
          },
          body: JSON.stringify({ items: itemsPayload, deliveryAddress }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create order");
      }

      // Dev fallback: order completed immediately
      if (!data.razorpayOrderId) {
        toast.success("Order placed successfully!");
        // Clear cart and navigate
        localStorage.removeItem("cart");
        setCart([]);
        navigate("/orders");
        return;
      }

      // If Razorpay is configured, you would open the Razorpay checkout here.
      // For now, navigate to orders and show a toast.
      toast.success("Order created! Complete payment to confirm.");
      navigate("/orders");
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error(err.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <FaShoppingCart className="text-6xl text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Your Cart is Empty
          </h2>
          <p className="text-gray-600 mb-6">
            Add some delicious pizzas to get started!
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="btn btn-primary"
          >
            Browse Pizzas
          </button>
        </motion.div>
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
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                Shopping Cart
              </h1>
              <p className="text-xl text-gray-600">
                {cart.length} item{cart.length !== 1 ? "s" : ""} in your cart
              </p>
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="btn btn-secondary flex items-center gap-2"
            >
              <FaArrowLeft />
              Continue Shopping
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-xl font-semibold text-gray-800">
                  Cart Items
                </h2>
              </div>

              <div className="divide-y">
                {cart.map((item, index) => (
                  <motion.div
                    key={item.pizza._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-6 flex items-center gap-4"
                  >
                    <img
                      src={item.pizza.image}
                      alt={item.pizza.name}
                      className="w-20 h-20 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src =
                          "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400";
                      }}
                    />

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {item.pizza.name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-2">
                        {item.pizza.description}
                      </p>
                      <p className="text-primary font-semibold">
                        ₹{item.pizza.price}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateQuantity(item.pizza._id, item.quantity - 1)
                        }
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                      >
                        <FaMinus className="text-gray-600" />
                      </button>
                      <span className="w-12 text-center font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.pizza._id, item.quantity + 1)
                        }
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                      >
                        <FaPlus className="text-gray-600" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-800">
                        ₹{item.pizza.price * item.quantity}
                      </p>
                      <button
                        onClick={() => removeFromCart(item.pizza._id)}
                        className="text-red-500 hover:text-red-700 transition-colors mt-1"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="p-6 border-t">
                <button
                  onClick={clearCart}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:sticky lg:top-8"
          >
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                {cart.map((item) => (
                  <div key={item.pizza._id} className="flex justify-between">
                    <span className="text-gray-600">
                      {item.pizza.name} x {item.quantity}
                    </span>
                    <span className="font-semibold">
                      ₹{item.pizza.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total:</span>
                  <span className="text-primary">₹{calculateTotal()}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full btn btn-primary py-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  "Proceed to Checkout"
                )}
              </button>

              <p className="text-sm text-gray-500 text-center mt-4">
                Secure checkout powered by Razorpay
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
