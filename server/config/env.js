import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Load server/.env regardless of the directory the process was started from.
dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env"), quiet: true });

const required = ["MONGO_URI", "JWT_SECRET"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`❌ Missing required environment variables: ${missing.join(", ")}`);
  console.error("   Copy server/.env.example to server/.env and fill them in.");
  process.exit(1);
}

const isProduction = process.env.NODE_ENV === "production";

if (isProduction && process.env.JWT_SECRET.length < 32) {
  console.error("❌ JWT_SECRET must be at least 32 characters in production.");
  process.exit(1);
}

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  // Comma-separated list of allowed browser origins, e.g.
  // "https://inkedinsights.vercel.app,http://localhost:3000"
  clientUrls: (process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean),
  // Serve the built React app from ../client/build (single-host deploys)
  serveClient: process.env.SERVE_CLIENT === "true",
  // Number of reverse proxies in front of the app (Render, Railway, Heroku = 1)
  trustProxy: Number(process.env.TRUST_PROXY ?? (isProduction ? 1 : 0)),
};

export default env;
