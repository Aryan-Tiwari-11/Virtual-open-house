import express from "express";
import Property from "../models/Property.js";
import Showcase from "../models/Showcase.js";
import jwt from "jsonwebtoken";
import * as livekit from "livekit-server-sdk";

const { AccessToken, VideoGrant } = livekit;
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

// Middleware to check if user is agent
const isAgent = (req, res, next) => {
  if (req.user.role !== "Agent") {
    return res.status(403).json({ error: "Only agents can perform this action" });
  }
  next();
};

// Get all properties
router.get("/", async (req, res) => {
  try {
    const properties = await Property.find().populate("agentId", "name email phone");
    res.json(properties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get property by ID
router.get("/:id", async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate("agentId", "name email phone bio");
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.json(property);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create property (agent only)
router.post("/", verifyToken, isAgent, async (req, res) => {
  const { title, description, price, location, images, features } = req.body;
  try {
    const property = new Property({
      title,
      description,
      price,
      location,
      images,
      features,
      agentId: req.user.id
    });
    await property.save();
    res.status(201).json(property);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update property (agent only)
router.put("/:id", verifyToken, isAgent, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ error: "Property not found" });
    
    // Check if user is the agent who created this property
    if (property.agentId.toString() !== req.user.id) {
      return res.status(403).json({ error: "You can only edit your own properties" });
    }

    const updates = req.body;
    Object.assign(property, updates);
    await property.save();
    res.json(property);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete property (agent only)
router.delete("/:id", verifyToken, isAgent, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ error: "Property not found" });
    
    if (property.agentId.toString() !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own properties" });
    }

    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: "Property deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all showcases
router.get("/showcases/all", async (req, res) => {
  try {
    const showcases = await Showcase.find()
      .populate("propertyId")
      .populate("agentId", "name email phone");
    res.json(showcases);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get showcase by ID
router.get("/showcases/:id", async (req, res) => {
  try {
    const showcase = await Showcase.findById(req.params.id)
      .populate("propertyId")
      .populate("agentId", "name email phone bio");
    if (!showcase) return res.status(404).json({ error: "Showcase not found" });
    res.json(showcase);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create showcase (agent only)
router.post("/showcases", verifyToken, isAgent, async (req, res) => {
  const { propertyId, title, description, scheduledTime } = req.body;
  try {
    const showcase = new Showcase({
      propertyId,
      agentId: req.user.id,
      title,
      description,
      scheduledTime,
      roomId: `showcase-${Date.now()}`
    });
    await showcase.save();
    res.status(201).json(showcase);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Start showcase (agent only)
router.put("/showcases/:id/start", verifyToken, isAgent, async (req, res) => {
  try {
    const showcase = await Showcase.findById(req.params.id);
    if (!showcase) return res.status(404).json({ error: "Showcase not found" });
    
    if (showcase.agentId.toString() !== req.user.id) {
      return res.status(403).json({ error: "You can only start your own showcases" });
    }

    showcase.isLive = true;
    await showcase.save();
    res.json({ message: "Showcase started", showcase });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// End showcase (agent only)
router.put("/showcases/:id/end", verifyToken, isAgent, async (req, res) => {
  try {
    const showcase = await Showcase.findById(req.params.id);
    if (!showcase) return res.status(404).json({ error: "Showcase not found" });
    
    if (showcase.agentId.toString() !== req.user.id) {
      return res.status(403).json({ error: "You can only end your own showcases" });
    }

    showcase.isLive = false;
    showcase.endTime = new Date();
    await showcase.save();
    res.json({ message: "Showcase ended", showcase });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get LiveKit token for showcase
router.get("/showcases/:id/livekit-token", verifyToken, async (req, res) => {
  try {
    const showcase = await Showcase.findById(req.params.id);
    if (!showcase) return res.status(404).json({ error: "Showcase not found" });

    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      { identity: `${req.user.id}-${Date.now()}` }
    );

    const canPublish = req.user.id === showcase.agentId.toString();
    const grant = new VideoGrant({
      room: showcase.roomId,
      canPublish,
      canPublishData: true,
      canSubscribe: true
    });

    at.addGrant(grant);
    res.json({ token: at.toJwt() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Seed properties (for testing)
router.post("/seed", async (req, res) => {
  try {
    const props = [
      {
        title: "Luxury Downtown Penthouse",
        description: "3-bedroom penthouse with city view, modern kitchen, floor-to-ceiling windows",
        price: 500000,
        location: "Downtown Manhattan",
        features: ["3 Bedrooms", "2 Bathrooms", "City View", "Gym Access"]
      },
      {
        title: "Cozy Suburban Family Home",
        description: "Spacious backyard, renovated kitchen, perfect for families",
        price: 300000,
        location: "Brooklyn",
        features: ["4 Bedrooms", "3 Bathrooms", "Backyard", "Garage"]
      }
    ];
    await Property.deleteMany({});
    await Property.insertMany(props);
    res.json({ message: "Seeded 2 properties" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
