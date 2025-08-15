const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
// Enable gzip compression for API responses
try {
  app.use(require("compression")());
} catch {}
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB with suggested options
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/pizza_delivery",
    {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  )
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Import middleware and routes
const auth = require("./middleware/auth");
const authRoutes = require("./routes/auth");
const pizzaRoutes = require("./routes/pizza");
const orderRoutes = require("./routes/order");
const adminRoutes = require("./routes/admin");
const inventoryRoutes = require("./routes/inventory");
const eventRoutes = require("./routes/event");

// Test route
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is working!" });
});

// Health route used by frontend to warn if API is down
app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: Date.now() });
});

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/pizza", pizzaRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/admin", auth, adminRoutes);
app.use("/api/inventory", auth, inventoryRoutes);
app.use("/api/event", eventRoutes);

// Serve static files in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/build")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/build", "index.html"));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
