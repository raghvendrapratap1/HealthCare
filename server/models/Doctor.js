import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  specialization: { type: String, required: true },
  experience: { type: Number },
  fees: { type: Number },
  availableSlots: { type: [String], default: [] },
  status: { type: String, enum: ["approved", "pending"], default: "pending" },
});

export const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", DoctorSchema);
