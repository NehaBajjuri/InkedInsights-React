import jwt from "jsonwebtoken";
import env from "../config/env.js";
import User from "../models/userModel.js";
import { HttpError } from "./errorHandler.js";

export const protect = async (req, _res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) throw new HttpError(401, "Not authenticated");

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch {
      throw new HttpError(401, "Session expired or invalid, please log in again");
    }

    const user = await User.findById(decoded.id);
    if (!user) throw new HttpError(401, "User no longer exists");

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// Attaches req.user when a valid token is present; never rejects the request.
export const optionalAuth = async (req, _res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme === "Bearer" && token) {
      const decoded = jwt.verify(token, env.jwtSecret);
      req.user = (await User.findById(decoded.id)) || undefined;
    }
  } catch {
    // invalid or expired token: treat as anonymous
  }
  next();
};

export const signToken = (user) =>
  jwt.sign({ id: user._id.toString() }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
