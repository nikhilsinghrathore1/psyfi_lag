import jwt from "jsonwebtoken"
import { config } from "../config/index.js"
import { APIError } from "./errorHandler.js"
import { logger } from "../utils/logger.js"

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new APIError("Access token required", 401)
    }

    const token = authHeader.substring(7)

    try {
      const decoded = jwt.verify(token, config.JWT_SECRET)
      req.user = decoded

      logger.debug("User authenticated", {
        walletAddress: decoded.walletAddress,
        url: req.url,
      })

      next()
    } catch (jwtError) {
      if (jwtError.name === "TokenExpiredError") {
        throw new APIError("Token expired", 401)
      }
      throw new APIError("Invalid token", 401)
    }
  } catch (error) {
    next(error)
  }
}

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7)
      try {
        const decoded = jwt.verify(token, config.JWT_SECRET)
        req.user = decoded
      } catch (jwtError) {
        // Ignore invalid tokens for optional auth
        logger.debug("Invalid token in optional auth", { error: jwtError.message })
      }
    }

    next()
  } catch (error) {
    next(error)
  }
}
