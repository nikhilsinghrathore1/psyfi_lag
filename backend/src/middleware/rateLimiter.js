import rateLimit from "express-rate-limit"
import slowDown from "express-slow-down"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"

// General rate limiter
export const rateLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: {
    status: "error",
    message: "Too many requests, please try again later",
    code: 429,
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn("Rate limit exceeded", {
      ip: req.ip,
      url: req.url,
      userAgent: req.get("User-Agent"),
    })
    res.status(429).json({
      status: "error",
      message: "Too many requests, please try again later",
      code: 429,
    })
  },
})

// Strict rate limiter for AI inference
export const inferenceRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: {
    status: "error",
    message: "AI inference rate limit exceeded",
    code: 429,
  },
})

// Speed limiter for heavy operations
export const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minutes
  delayAfter: 50, // Allow 50 requests per windowMs without delay
  delayMs: 500, // Add 500ms delay per request after delayAfter
  maxDelayMs: 20000, // Maximum delay of 20 seconds
})

// Auth rate limiter
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true,
  message: {
    status: "error",
    message: "Too many authentication attempts",
    code: 429,
  },
})
