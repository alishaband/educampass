import mongoose from "mongoose";
import { memoryStore, ensureDemoUserAndSeed } from "../models/Schemas.js";

let initPromise = null;

export async function connectDB() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/educompass";
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
      memoryStore.connectedToMongo = true;
      console.log("✅ MongoDB connected:", mongoose.connection.host);
    } catch (err) {
      memoryStore.connectedToMongo = false;
      console.warn("⚠️  MongoDB unreachable, using resilient in-memory data store:", err.message);
    }
    await ensureDemoUserAndSeed();
    return memoryStore.connectedToMongo;
  })();

  return initPromise;
}
