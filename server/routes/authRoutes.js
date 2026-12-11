import express from "express";
import { rateLimit } from "express-rate-limit";
import User from "../models/userModel.js";
import { protect, signToken } from "../middleware/authMiddleware.js";
import { asyncHandler, HttpError } from "../middleware/errorHandler.js";

const router = express.Router();

// Slow down brute-force attempts on credentials.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again in a few minutes" },
});

const str = (v) => (typeof v === "string" ? v.trim() : "");

router.post(
  "/register",
  authLimiter,
  asyncHandler(async (req, res) => {
    const name = str(req.body.name);
    const email = str(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!name || !email || !password) throw new HttpError(400, "Name, email and password are required");
    if (password.length < 8) throw new HttpError(400, "Password must be at least 8 characters");

    if (await User.exists({ email })) throw new HttpError(409, "An account with this email already exists");

    const user = await User.create({ name, email, password });
    res.status(201).json({ token: signToken(user), user });
  })
);

router.post(
  "/login",
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = str(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!email || !password) throw new HttpError(400, "Email and password are required");

    const user = await User.findOne({ email }).select("+password");
    // Same message for unknown email and wrong password, so accounts can't be enumerated.
    if (!user || !(await user.comparePassword(password))) {
      throw new HttpError(401, "Invalid email or password");
    }

    res.json({ token: signToken(user), user });
  })
);

router.get("/me", protect, (req, res) => res.json({ user: req.user }));

export default router;
