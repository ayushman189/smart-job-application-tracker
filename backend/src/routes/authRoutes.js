import express from "express";
import { protect, setAuthCookie, signToken } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

router.post("/signup", async (req, res, next) => {
  try {
    const { name, email, password, preferredRole } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({ name, email, password, preferredRole });
    const token = signToken(user._id);
    setAuthCookie(res, token);

    res.status(201).json({ user: user.toSafeObject(), token });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user._id);
    setAuthCookie(res, token);

    res.json({ user: user.toSafeObject(), token });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

router.get("/me", protect, (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

export default router;
