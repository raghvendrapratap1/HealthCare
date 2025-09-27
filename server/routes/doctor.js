import { Router } from "express";
import { body, validationResult } from "express-validator";
import { requireAuth } from "../middleware/auth.js";
import { Doctor } from "../models/Doctor.js";
import { Appointment } from "../models/Appointment.js";
import { MedicalRecord } from "../models/MedicalRecord.js";
import { Billing } from "../models/Billing.js";
import { connectMongo } from "../db.js";

const router = Router();

router.get("/profile", requireAuth(["doctor"]), async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const doc = await Doctor.findOne({ userId: req.user.id });
  res.json({ doctor: doc });
});

router.patch(
  "/availability",
  requireAuth(["doctor"]),
  [body("availableSlots").isArray()],
  async (req, res) => {
    const ok = await connectMongo();
    if (!ok) return res.status(503).json({ message: "Database not configured" });
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { availableSlots } = req.body;
    const doc = await Doctor.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { availableSlots } },
      { new: true }
    );
    res.json({ doctor: doc });
  }
);

router.get("/appointments", requireAuth(["doctor"]), async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const doc = await Doctor.findOne({ userId: req.user.id });
  const list = await Appointment.find({ doctorId: doc?._id }).populate("patientId", "name email");
  res.json({ appointments: list });
});

router.post(
  "/records",
  requireAuth(["doctor"]),
  [body("patientId").isString(), body("diagnosis").optional().isString(), body("prescription").optional().isString()],
  async (req, res) => {
    const ok = await connectMongo();
    if (!ok) return res.status(503).json({ message: "Database not configured" });
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const doc = await Doctor.findOne({ userId: req.user.id });
    const rec = await MedicalRecord.create({
      patientId: req.body.patientId,
      doctorId: doc?._id,
      diagnosis: req.body.diagnosis,
      prescription: req.body.prescription,
    });
    res.status(201).json({ record: rec });
  }
);

router.get("/earnings", requireAuth(["doctor"]), async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const doc = await Doctor.findOne({ userId: req.user.id });
  const bills = await Billing.find({ doctorId: doc?._id });
  const total = bills.reduce((sum, b) => sum + (b.amount || 0), 0);
  res.json({ total, count: bills.length });
});

export default router;
