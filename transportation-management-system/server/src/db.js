import mongoose from "mongoose";

// Uses MONGO_URI (default: local MongoDB). If none is reachable, falls back to a temporary in-memory database.
export async function connectDb() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tms";
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log("MongoDB connected");
  } catch {
    console.log("No MongoDB found. Starting a temporary in-memory database (data resets when the server stops)...");
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const mem = await MongoMemoryServer.create();
    await mongoose.connect(mem.getUri("tms"));
  }
}
