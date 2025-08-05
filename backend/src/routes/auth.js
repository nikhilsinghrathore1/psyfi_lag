import express from "express"
import jwt from "jsonwebtoken"
import { ethers } from "ethers"
import { validateRequest, schemas } from "../middleware/validation.js"
import { authRateLimiter } from "../middleware/rateLimiter.js"
import { DatabaseService } from "../services/database.js"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"
import { APIError } from "../middleware/errorHandler.js"
import { v4 as uuidv4 } from "uuid"

const router = express.Router()
const dbService = new DatabaseService()

// Store challenges temporarily (in production, use Redis)
const challenges = new Map()

// Generate authentication challenge
router.post("/challenge", authRateLimiter, validateRequest(schemas.auth.challenge), async (req, res, next) => {
  try {
    const { walletAddress } = req.body

    // Generate unique challenge message
    const nonce = uuidv4()
    const timestamp = Date.now()
    const message = `Welcome to Alx!\n\nSign this message to authenticate your wallet.\n\nWallet: ${walletAddress}\nNonce: ${nonce}\nTimestamp: ${timestamp}`

    // Store challenge (expires in 5 minutes)
    challenges.set(walletAddress.toLowerCase(), {
      message,
      nonce,
      timestamp,
      expires: timestamp + 5 * 60 * 1000,
    })

    // Clean up expired challenges
    setTimeout(
      () => {
        challenges.delete(walletAddress.toLowerCase())
      },
      5 * 60 * 1000,
    )

    logger.info(`Authentication challenge generated for ${walletAddress}`)

    res.json({
      status: "success",
      message,
      nonce,
    })
  } catch (error) {
    next(error)
  }
})

// Verify signature and issue JWT
router.post("/verify", authRateLimiter, validateRequest(schemas.auth.verify), async (req, res, next) => {
  try {
    const { message, signature, walletAddress } = req.body
    const normalizedAddress = walletAddress.toLowerCase()

    // Get stored challenge
    const challenge = challenges.get(normalizedAddress)
    if (!challenge) {
      throw new APIError("Challenge not found or expired", 400)
    }

    // Verify message matches challenge
    if (message !== challenge.message) {
      throw new APIError("Invalid challenge message", 400)
    }

    // Check if challenge is expired
    if (Date.now() > challenge.expires) {
      challenges.delete(normalizedAddress)
      throw new APIError("Challenge expired", 400)
    }

    // Verify signature
    try {
      const recoveredAddress = ethers.verifyMessage(message, signature)
      if (recoveredAddress.toLowerCase() !== normalizedAddress) {
        throw new APIError("Invalid signature", 401)
      }
    } catch (sigError) {
      logger.error("Signature verification failed:", sigError)
      throw new APIError("Invalid signature", 401)
    }

    // Clean up used challenge
    challenges.delete(normalizedAddress)

    // Create or update user record
    const User = dbService.getModel("User")
    const [user] = await User.findOrCreate({
      where: { walletAddress: normalizedAddress },
      defaults: {
        walletAddress: normalizedAddress,
        lastActiveAt: new Date(),
      },
    })

    // Update last active time
    await user.update({ lastActiveAt: new Date() })

    // Generate JWT token
    const tokenPayload = {
      walletAddress: normalizedAddress,
      username: user.username,
      isVerified: user.isVerified,
      iat: Math.floor(Date.now() / 1000),
    }

    const token = jwt.sign(tokenPayload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRES_IN,
    })

    logger.info(`User authenticated: ${normalizedAddress}`)

    // Log analytics event
    const Analytics = dbService.getModel("Analytics")
    await Analytics.create({
      eventType: "user_login",
      userAddress: normalizedAddress,
      metadata: {
        method: "wallet_signature",
      },
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    })

    res.json({
      status: "success",
      token,
      user: {
        walletAddress: user.walletAddress,
        username: user.username,
        email: user.email,
        isVerified: user.isVerified,
        profileImage: user.profileImage,
        totalEarnings: user.totalEarnings,
        totalSales: user.totalSales,
        reputation: user.reputation,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Refresh token
router.post("/refresh", async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new APIError("Token required", 401)
    }

    const token = authHeader.substring(7)

    try {
      // Verify current token (even if expired)
      const decoded = jwt.verify(token, config.JWT_SECRET, { ignoreExpiration: true })

      // Check if token is too old to refresh (older than 7 days)
      const tokenAge = Date.now() / 1000 - decoded.iat
      if (tokenAge > 7 * 24 * 60 * 60) {
        throw new APIError("Token too old to refresh", 401)
      }

      // Generate new token
      const newTokenPayload = {
        walletAddress: decoded.walletAddress,
        username: decoded.username,
        isVerified: decoded.isVerified,
        iat: Math.floor(Date.now() / 1000),
      }

      const newToken = jwt.sign(newTokenPayload, config.JWT_SECRET, {
        expiresIn: config.JWT_EXPIRES_IN,
      })

      res.json({
        status: "success",
        token: newToken,
      })
    } catch (jwtError) {
      throw new APIError("Invalid token", 401)
    }
  } catch (error) {
    next(error)
  }
})

// Get current user info
router.get("/me", async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new APIError("Token required", 401)
    }

    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, config.JWT_SECRET)

    const User = dbService.getModel("User")
    const user = await User.findByPk(decoded.walletAddress)

    if (!user) {
      throw new APIError("User not found", 404)
    }

    res.json({
      status: "success",
      user: {
        walletAddress: user.walletAddress,
        username: user.username,
        email: user.email,
        bio: user.bio,
        website: user.website,
        twitter: user.twitter,
        github: user.github,
        isVerified: user.isVerified,
        profileImage: user.profileImage,
        totalEarnings: user.totalEarnings,
        totalSales: user.totalSales,
        reputation: user.reputation,
        lastActiveAt: user.lastActiveAt,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    next(error)
  }
})

export default router
