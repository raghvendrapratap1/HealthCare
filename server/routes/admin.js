import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Doctor } from "../models/Doctor.js";
import { User } from "../models/User.js";
import { Appointment } from "../models/Appointment.js";
import { connectMongo } from "../db.js";

const router = Router();

router.get("/dashboard", requireAuth(["admin"]), async (_req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const [users, doctors, pendingDoctors, appointments] = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments(),
    Doctor.countDocuments({ status: "pending" }),
    Appointment.countDocuments(),
  ]);
  res.json({ users, doctors, pendingDoctors, appointments });
});

router.get("/doctors/pending", requireAuth(["admin"]), async (_req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const list = await Doctor.find({ status: "pending" }).populate("userId", "name email");
  res.json({ doctors: list });
});

router.patch("/doctors/:id/approve", requireAuth(["admin"]), async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const { id } = req.params;
  const doc = await Doctor.findByIdAndUpdate(id, { $set: { status: "approved" } }, { new: true });
  res.json({ doctor: doc });
});

// Get all users
router.get("/users", requireAuth(["admin"]), async (_req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
  res.json({ users });
});


// Get all doctors
router.get("/doctors", requireAuth(["admin"]), async (_req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const doctors = await Doctor.find({}).populate("userId", "name email phone").sort({ createdAt: -1 });
  res.json({ doctors });
});

// Get all appointments
router.get("/appointments", requireAuth(["admin"]), async (_req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  const appointments = await Appointment.find({})
    .populate("patientId", "name email phone")
    .populate("doctorId", "specialization fees")
    .populate("doctorId.userId", "name email")
    .sort({ createdAt: -1 });
  res.json({ appointments });
});

// Delete a user (patient)
router.delete("/users/:id", requireAuth(["admin"]), async (req, res) => {
  const ok = await connectMongo();
  if (!ok) return res.status(503).json({ message: "Database not configured" });
  
  try {
    const { id } = req.params;
    
    // Find the user first to check if they exist
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // If user is a doctor, also delete their doctor profile
    if (user.role === 'doctor') {
      await Doctor.findOneAndDelete({ userId: id });
    }
    
    // Delete all appointments related to this user
    await Appointment.deleteMany({
      $or: [
        { patientId: id },
        { doctorId: { $in: await Doctor.find({ userId: id }).distinct('_id') } }
      ]
    });
    
    // Delete all medical records for this user
    const { MedicalRecord } = await import("../models/MedicalRecord.js");
    await MedicalRecord.deleteMany({ patientId: id });
    
    // Delete all billing records for this user
    const { Billing } = await import("../models/Billing.js");
    await Billing.deleteMany({ patientId: id });
    
    // Finally delete the user
    await User.findByIdAndDelete(id);
    
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Error deleting user" });
  }
});

export default router;
