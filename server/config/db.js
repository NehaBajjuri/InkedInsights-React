import mongoose from "mongoose";
import env from "./env.js";

mongoose.set("strictQuery", true);

export async function connectDB() {
  mongoose.connection.on("disconnected", () => console.warn("⚠️  MongoDB disconnected"));
  mongoose.connection.on("reconnected", () => console.log("🔁 MongoDB reconnected"));
  mongoose.connection.on("error", (err) => console.error("❌ MongoDB error:", err.message));

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });
  console.log(`✅ MongoDB connected (${mongoose.connection.host}/${mongoose.connection.name})`);
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
