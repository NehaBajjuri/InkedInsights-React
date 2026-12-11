import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import { apiLimiter } from "./middleware/rateLimits.js";
import mongoose from "mongoose";

import env from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.set("trust proxy", env.trustProxy);
app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        // Posts use cover images hosted anywhere on https; fonts come from Google Fonts.
        "img-src": ["'self'", "data:", "https:"],
        "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
      },
    },
  })
);
app.use(
  cors({
    origin(origin, cb) {
      // Allow same-origin / server-to-server requests (no Origin header) and whitelisted origins.
      if (!origin || env.clientUrls.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.isProduction ? "combined" : "dev"));

app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? "ok" : "degraded",
    db: dbUp ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api", notFound);

// Optionally serve the React production build from the same host.
const clientBuild = path.resolve(__dirname, "../client/build");
if (env.serveClient && fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild, { maxAge: "1h", index: false }));
  app.get("*", (_req, res) => res.sendFile(path.join(clientBuild, "index.html")));
} else {
  app.get("/", (_req, res) => res.json({ name: "InkedInsights API", health: "/api/health" }));
  app.use(notFound);
}

app.use(errorHandler);

export default app;
