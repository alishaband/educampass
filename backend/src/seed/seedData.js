import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { SchoolModel, memoryStore } from "../models/Schemas.js";
import { SEED_SCHOOLS } from "./schoolsData.js";

dotenv.config();

async function runSeed() {
  await connectDB();
  if (memoryStore.connectedToMongo) {
    await SchoolModel.deleteMany({});
    await SchoolModel.insertMany(SEED_SCHOOLS);
    console.log(`✅ Seeded ${SEED_SCHOOLS.length} schools into MongoDB.`);
    await mongoose.disconnect();
  } else {
    console.log("ℹ️  MongoDB not running; in-memory seed already active with", SEED_SCHOOLS.length, "schools.");
  }
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
