import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const router = express.Router();

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

router.post("/register", async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  
  console.log("Register request received:", { name, email, role, phone });
  
  try {
    // Validation
    if (!name || !email || !password || !role) {
      console.log("Missing required fields", { name: !!name, email: !!email, password: !!password, role: !!role });
      return res.status(400).json({ error: "Missing required fields: name, email, password, role" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("User already exists:", email);
      return res.status(400).json({ error: "User already exists" });
    }

    const user = new User({ name, email, password, role, phone });
    await user.save();
    
    console.log("User registered successfully:", user._id);
    res.status(201).json({ message: "User registered successfully", userId: user._id });
  } catch (err) {
    console.error("Register error:", err);
    res.status(400).json({ error: err.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  console.log("Login request received:", { email, passwordLength: password?.length });
  
  try {
    if (!email || !password) {
      console.log("Missing credentials");
      return res.status(400).json({ error: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log("User not found:", email);
      return res.status(400).json({ error: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log("Password mismatch for user:", email);
      return res.status(400).json({ error: "Wrong password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name }, 
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    
    console.log("Login successful for user:", user._id);
    res.json({ 
      token, 
      role: user.role, 
      name: user.name,
      userId: user._id,
      email: user.email
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get current user profile
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user profile
router.put("/profile", verifyToken, async (req, res) => {
  const { name, phone, bio, interests, profileImage } = req.body;
  try {
    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (bio) updates.bio = bio;
    if (interests) updates.interests = interests;
    if (profileImage) updates.profileImage = profileImage;

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Logout (client-side mainly, but can be used for token blacklist)
router.post("/logout", verifyToken, (req, res) => {
  res.json({ message: "Logged out successfully" });
});

export default router;
