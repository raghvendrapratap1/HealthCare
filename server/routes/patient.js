import { Router } from "express";
import { body, query, validationResult } from "express-validator";
import { requireAuth } from "../middleware/auth.js";
import { Doctor } from "../models/Doctor.js";
import { Appointment } from "../models/Appointment.js";
import { connectMongo } from "../db.js";

const router = Router();

router.get(
  "/doctors",
  [query("specialization").optional().isString()],
  async (req, res) => {
    const ok = await connectMongo();
    if (!ok) return res.status(503).json({ message: "Database not configured" });
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { specialization } = req.query;
    const filter = { status: "approved" };
    if (specialization) filter.specialization = specialization;
    const doctors = await Doctor.find(filter).populate("userId", "name email phone");
    res.json({ doctors });
  }
);

router.post(
  "/appointments",
  requireAuth(["patient"]),
  [body("doctorId").isString(), body("date").isString(), body("slot").isString(), body("reason").optional().isString()],
  async (req, res) => {
    const ok = await connectMongo();
    if (!ok) return res.status(503).json({ message: "Database not configured" });
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { doctorId, date, slot, reason } = req.body;
    const appointment = await Appointment.create({
      patientId: req.user.id,
      doctorId,
      date,
      slot,
      reason,
    });
    res.status(201).json({ appointment });
  }
);

router.get("/appointments", requireAuth(["patient"]), async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const list = await Appointment.find({ patientId: req.user.id })
    .populate({ path: "doctorId", populate: { path: "userId", select: "name email" } });
  res.json({ appointments: list });
});

router.delete("/appointments/:id", requireAuth(["patient"]), async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const { id } = req.params;
  await Appointment.deleteOne({ _id: id, patientId: req.user.id });
  res.json({ message: "Cancelled" });
});

export default router;
