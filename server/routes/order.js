const express = require("express");
const Razorpay = require("razorpay");
const Order = require("../models/Order");
const Pizza = require("../models/Pizza");
const Inventory = require("../models/Inventory");
const { sendOrderConfirmation, sendEmail } = require("../utils/email");

const router = express.Router();

// Initialize Razorpay
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

// Create order
router.post("/", async (req, res) => {
  try {
    const { items, deliveryAddress, deliveryInstructions } = req.body;

    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items in order" });
    }

    // Calculate total amount and build order items with price snapshot
    let totalAmount = 0;
    const orderItems = [];
    for (const item of items) {
      const pizza = await Pizza.findById(item.pizza);
      if (!pizza || !pizza.isAvailable) {
        return res.status(400).json({
          message: `Pizza ${pizza?.name || "Unknown"} is not available`,
        });
      }
      const price = pizza.price;
      totalAmount += price * item.quantity;
      orderItems.push({ pizza: pizza._id, quantity: item.quantity, price });
    }

    // Create order
    const order = new Order({
      user: req.user ? req.user.id : null,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      deliveryInstructions,
    });

    await order.save();

    // If Razorpay is not configured, finalize the order immediately (dev fallback)
    if (!razorpay) {
      order.paymentStatus = "completed";
      order.status = "order_received";
      await order.save();
      return res.status(201).json({
        message:
          "Order placed successfully (development mode, payment skipped).",
        order,
        razorpayOrderId: null,
        key: null,
      });
    }

    // Create Razorpay order with graceful fallback when misconfigured
    try {
      const razorpayOrder = await razorpay.orders.create({
        amount: totalAmount * 100, // Convert to paise
        currency: "INR",
        receipt: order._id.toString(),
      });

      order.razorpayOrderId = razorpayOrder.id;
      await order.save();

      return res.status(201).json({
        order,
        razorpayOrderId: razorpayOrder.id,
        key: process.env.RAZORPAY_KEY_ID,
      });
    } catch (gatewayError) {
      console.error(
        "Razorpay error, falling back to dev flow:",
        gatewayError?.message || gatewayError
      );
      order.paymentStatus = "completed";
      order.status = "order_received";
      await order.save();
      // Best-effort email to user on order placement in fallback
      try {
        const user = await require("../models/User").findById(order.user);
        if (user && user.email) {
          await sendOrderConfirmation(user.email, order);
        }
      } catch (e) {
        console.log("Order confirmation email failed:", e?.message || e);
      }
      return res.status(201).json({
        message:
          "Order placed successfully (payment gateway unavailable, payment skipped).",
        order,
        razorpayOrderId: null,
        key: null,
      });
    }
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Verify payment and confirm order
router.post("/verify-payment", async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, signature } = req.body;

    // Verify signature
    const text = `${razorpayOrderId}|${razorpayPaymentId}`;
    const crypto = require("crypto");
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest("hex");

    if (generatedSignature !== signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    // Update order
    const order = await Order.findOne({ razorpayOrderId });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.paymentStatus = "completed";
    order.razorpayPaymentId = razorpayPaymentId;
    order.status = "order_received";
    await order.save();

    // Update inventory
    for (const item of order.items) {
      const pizza = await Pizza.findById(item.pizza);
      if (pizza) {
        // Update base stock
        const baseItem = await Inventory.findOne({
          name: pizza.ingredients.base,
        });
        if (baseItem) {
          await baseItem.updateStock(item.quantity);
        }

        // Update sauce stock
        const sauceItem = await Inventory.findOne({
          name: pizza.ingredients.sauce,
        });
        if (sauceItem) {
          await sauceItem.updateStock(item.quantity);
        }

        // Update cheese stock
        const cheeseItem = await Inventory.findOne({
          name: pizza.ingredients.cheese,
        });
        if (cheeseItem) {
          await cheeseItem.updateStock(item.quantity);
        }

        // Update toppings stock
        if (pizza.ingredients.toppings) {
          for (const topping of pizza.ingredients.toppings) {
            const toppingItem = await Inventory.findOne({ name: topping });
            if (toppingItem) {
              await toppingItem.updateStock(item.quantity);
            }
          }
        }

        // Update meat stock
        if (pizza.ingredients.meat) {
          for (const meat of pizza.ingredients.meat) {
            const meatItem = await Inventory.findOne({ name: meat });
            if (meatItem) {
              await meatItem.updateStock(item.quantity);
            }
          }
        }
      }
    }

    // Send confirmation email
    const user = await require("../models/User").findById(order.user);
    if (user && user.email) {
      await sendOrderConfirmation(user.email, order);
    }

    res.json({ message: "Payment verified and order confirmed", order });
  } catch (error) {
    console.error("Verify payment error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user orders
router.get("/my-orders", async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user ? req.user.id : null })
      .populate("items.pizza")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error("Get user orders error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get order by ID
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.pizza");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user owns this order or is admin
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(order);
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Cancel order
router.patch("/:id/cancel", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    if (order.status === "delivered" || order.status === "cancelled") {
      return res.status(400).json({ message: "Order cannot be cancelled" });
    }

    order.status = "cancelled";
    await order.save();

    res.json({ message: "Order cancelled successfully", order });
  } catch (error) {
    console.error("Cancel order error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
