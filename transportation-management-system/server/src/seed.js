import "dotenv/config";
import mongoose from "mongoose";
import { connectDb } from "./db.js";
import { seedData } from "./seedData.js";

await connectDb();
await seedData({ wipe: true });
await mongoose.disconnect();
process.exit();
