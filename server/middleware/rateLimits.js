import { rateLimit } from "express-rate-limit";

const limiter = (windowMinutes, limit, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message },
  });

export const apiLimiter = limiter(1, 300, "Too many requests, slow down");
export const authLimiter = limiter(15, 20, "Too many attempts, please try again in a few minutes");
export const writeLimiter = limiter(15, 60, "You're posting too fast, please wait a few minutes");
// AI calls cost money: keep them tight per client.
export const aiLimiter = limiter(15, 30, "AI request limit reached, please try again in a few minutes");
