import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
let isConnected = false;

export async function connectMongo(uri) {
  if (isConnected) return true;
  const mongoUri = uri || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn("MONGODB_URI not set. Skipping MongoDB connection. API routes requiring DB will not function.");
    return false;
  }
  try {
    await mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || undefined });
    isConnected = true;
    console.log("Connected to MongoDB");
    return true;
  } catch (err) {
    console.error("MongoDB connection error", err);
    return false;
  }
}
