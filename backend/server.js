const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Waste = require("./models/Waste");
const User = require("./models/User");
const bcrypt = require("bcryptjs");

const app = express();

const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect("mongodb://127.0.0.1:27017/recycLink")
  .then(() => {
    console.log("✅ MongoDB connected successfully!");
  })
  .catch((error) => {
    console.error("❌ MongoDB connection failed:", error);
  });

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "♻️ RecycLink backend is running!"
  });
});
app.post("/api/waste", async (req, res) => {
  try {
    const waste = new Waste(req.body);

    const savedWaste = await waste.save();

    console.log("✅ Waste saved:", savedWaste);

    res.status(201).json({
      success: true,
      message: "Waste saved successfully!",
      waste: savedWaste
    });

  } catch (error) {
    console.error("❌ Error saving waste:", error);

    res.status(500).json({
      success: false,
      message: "Failed to save waste",
      error: error.message
    });
  }
});
app.get("/api/waste", async (req, res) => {
  try {
    const waste = await Waste.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      waste: waste
    });

  } catch (error) {
    console.error("❌ Error fetching waste:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch waste"
    });
  }
});
// UPDATE WASTE STATUS
app.put("/api/waste/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const updatedWaste = await Waste.findByIdAndUpdate(
      req.params.id,
      { status: status },
      { new: true }
    );

    if (!updatedWaste) {
      return res.status(404).json({
        success: false,
        message: "Waste entry not found"
      });
    }

    res.json({
      success: true,
      message: "Waste status updated successfully!",
      waste: updatedWaste
    });

  } catch (error) {
    console.error("❌ Error updating waste status:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update waste status",
      error: error.message
    });
  }
});
// REGISTER USER
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if all required fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "user"
    });

    // Save user
    const savedUser = await user.save();

    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role
      }
    });

  } catch (error) {
    console.error("❌ Error registering user:", error);

    res.status(500).json({
      success: false,
      message: "Failed to register user",
      error: error.message
    });
  }
});
// LOGIN USER
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Login successful
    res.status(200).json({
      success: true,
      message: "Login successful!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("❌ Error logging in:", error);

    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message
    });
  }
});
// Start server
app.listen(PORT, () => {
  console.log(`♻️ RecycLink backend running on http://localhost:${PORT}`);
});