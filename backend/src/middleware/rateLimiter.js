import { rateLimit } from "express-rate-limit";

// ponytail: per-instance limits reset on restart; use a shared store when scaling.
const rateLimiter = rateLimit({
  windowMs: 20 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later" },
});

export default rateLimiter;
