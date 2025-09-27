import { Router } from "express";
import { body, validationResult } from "express-validator";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Doctor } from "../models/Doctor.js";
import { connectMongo } from "../db.js";

const router = Router();

const registerValidators = [
  body("name").isString().notEmpty(),
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
  body("role").optional().isIn(["patient", "doctor", "admin"]).withMessage("Invalid role"),
];

router.post("/register", registerValidators, async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password, phone, role, specialization, experience, fees } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: "Email already exists" });
  const user = new User({ name, email, password, phone, role: role || "patient" });
  await user.save();

  if (role === "doctor") {
    const doc = new Doctor({ userId: user._id, specialization, experience, fees, status: "pending" });
    await doc.save();
  }

  res.status(201).json({ message: "Registered successfully" });
});

router.post("/login", [body("email").isEmail(), body("password").isString()], async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const okPass = await user.comparePassword(password);
  if (!okPass) return res.status(401).json({ message: "Invalid credentials" });
  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ message: "Server not configured (JWT secret missing)" });
  const token = jwt.sign({ id: user._id.toString(), role: user.role }, secret, { expiresIn: "7d" });

  res
    .cookie("token", token, { httpOnly: true, sameSite: "lax", secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 })
    .json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

router.get("/me", async (req, res) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.token;
  if (!token) return res.status(200).json({ user: null });
  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(200).json({ user: null });
  try {
    const decoded = jwt.verify(token, secret);
    const ok = await connectMongo();
    if (!ok) return res.status(200).json({ user: null });
    const user = await User.findById(decoded.id).select("name email role");
    return res.json({ user });
  } catch (_e) {
    return res.status(200).json({ user: null });
  }
});

export default router;
