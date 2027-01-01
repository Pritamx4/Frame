import rateLimit from "express-rate-limit";

/**
 * General API rate limiter (applied to all `/api` routes).
 * Protects against basic request flooding without affecting normal browsing.
 */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please slow down and try again in a minute.",
  },
});

/**
 * Strict limiter for login & register routes.
 * Slows down brute-force password guessing and account spam.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: {
    message: "Too many authentication attempts. Please try again after 15 minutes.",
  },
});

/**
 * Dedicated limiter for global creator search.
 * Prevents automated scraping and excessive regex queries on MongoDB.
 */
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many search requests. Please wait a moment and try again.",
  },
});
