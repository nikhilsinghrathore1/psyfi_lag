import express from "express"
import { Op } from "sequelize"
import { authMiddleware, optionalAuth } from "../middleware/auth.js"
import { DatabaseService } from "../services/database.js"
import { BlockchainService } from "../services/blockchain.js"
import { logger } from "../utils/logger.js"
import { APIError } from "../middleware/errorHandler.js"

const router = express.Router()
const dbService = new DatabaseService()
const blockchainService = new BlockchainService()

// Get user profile
router.get("/:walletAddress", optionalAuth, async (req, res, next) => {
  try {
    const { walletAddress } = req.params
    const normalizedAddress = walletAddress.toLowerCase()

    const User = dbService.getModel("User")
    const Model = dbService.getModel("Model")

    const user = await User.findByPk(normalizedAddress, {
      include: [
        {
          model: Model,
          as: "createdModels",
          limit: 10,
          order: [["createdAt", "DESC"]],
        },
      ],
    })

    if (!user) {
      throw new APIError("User not found", 404)
    }

    // Check if this is the user's own profile
    const isOwnProfile = req.user && req.user.walletAddress === normalizedAddress

    // Get ALX balance
    const alxBalance = await blockchainService.getALXBalance(normalizedAddress)

    // Prepare response data
    const responseData = {
      walletAddress: user.walletAddress,
      username: user.username,
      isVerified: user.isVerified,
      profileImage: user.profileImage,
      bio: user.bio,
      website: user.website,
      twitter: user.twitter,
      github: user.github,
      reputation: user.reputation,
      createdAt: user.createdAt,
      lastActiveAt: user.lastActiveAt,
      alxBalance,
      createdModels: user.createdModels,
      stats: {
        totalModels: user.createdModels.length,
        totalSales: user.totalSales,
        reputation: user.reputation,
      },
    }

    // Include sensitive data only for own profile
    if (isOwnProfile) {
      responseData.email = user.email
      responseData.totalEarnings = user.totalEarnings
    }

    // Log analytics event
    if (req.user && req.user.walletAddress !== normalizedAddress) {
      const Analytics = dbService.getModel("Analytics")
      await Analytics.create({
        eventType: "profile_view",
        userAddress: req.user.walletAddress,
        metadata: {
          viewedProfile: normalizedAddress,
        },
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      })
    }

    res.json({
      status: "success",
      data: responseData,
    })
  } catch (error) {
    next(error)
  }
})

// Update user profile
router.put("/:walletAddress", authMiddleware, async (req, res, next) => {
  try {
    const { walletAddress } = req.params
    const normalizedAddress = walletAddress.toLowerCase()

    // Check if user is updating their own profile
    if (req.user.walletAddress !== normalizedAddress) {
      throw new APIError("Unauthorized to update this profile", 403)
    }

    const { username, email, bio, website, twitter, github, profileImage } = req.body

    const User = dbService.getModel("User")

    // Check if username is already taken
    if (username) {
      const existingUser = await User.findOne({
        where: {
          username,
          walletAddress: { [Op.ne]: normalizedAddress },
        },
      })

      if (existingUser) {
        throw new APIError("Username already taken", 400)
      }
    }

    // Update user
    const [updatedRowsCount] = await User.update(
      {
        username,
        email,
        bio,
        website,
        twitter,
        github,
        profileImage,
      },
      {
        where: { walletAddress: normalizedAddress },
        returning: true,
      },
    )

    if (updatedRowsCount === 0) {
      throw new APIError("User not found", 404)
    }

    // Get updated user
    const updatedUser = await User.findByPk(normalizedAddress)

    logger.info(`Profile updated for user: ${normalizedAddress}`)

    res.json({
      status: "success",
      data: {
        walletAddress: updatedUser.walletAddress,
        username: updatedUser.username,
        email: updatedUser.email,
        bio: updatedUser.bio,
        website: updatedUser.website,
        twitter: updatedUser.twitter,
        github: updatedUser.github,
        profileImage: updatedUser.profileImage,
        isVerified: updatedUser.isVerified,
        reputation: updatedUser.reputation,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get user's models
router.get("/:walletAddress/models", optionalAuth, async (req, res, next) => {
  try {
    const { walletAddress } = req.params
    const { page = 1, limit = 20 } = req.query
    const normalizedAddress = walletAddress.toLowerCase()

    const Model = dbService.getModel("Model")
    const Listing = dbService.getModel("Listing")

    const { count, rows } = await Model.findAndCountAll({
      where: { creatorAddress: normalizedAddress },
      include: [
        {
          model: Listing,
          as: "listings",
          where: { isActive: true },
          required: false,
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: Number.parseInt(limit),
      offset: (Number.parseInt(page) - 1) * Number.parseInt(limit),
    })

    res.json({
      status: "success",
      data: {
        models: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          totalPages: Math.ceil(count / Number.parseInt(limit)),
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get user's transactions
router.get("/:walletAddress/transactions", authMiddleware, async (req, res, next) => {
  try {
    const { walletAddress } = req.params
    const { page = 1, limit = 20 } = req.query
    const normalizedAddress = walletAddress.toLowerCase()

    // Check if user is accessing their own transactions
    if (req.user.walletAddress !== normalizedAddress) {
      throw new APIError("Unauthorized to view these transactions", 403)
    }

    const Transaction = dbService.getModel("Transaction")
    const Model = dbService.getModel("Model")

    const { count, rows } = await Transaction.findAndCountAll({
      where: {
        [Op.or]: [{ fromAddress: normalizedAddress }, { toAddress: normalizedAddress }],
      },
      include: [
        {
          model: Model,
          as: "model",
          attributes: ["tokenId", "name", "image"],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: Number.parseInt(limit),
      offset: (Number.parseInt(page) - 1) * Number.parseInt(limit),
    })

    res.json({
      status: "success",
      data: {
        transactions: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          totalPages: Math.ceil(count / Number.parseInt(limit)),
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get user's analytics
router.get("/:walletAddress/analytics", authMiddleware, async (req, res, next) => {
  try {
    const { walletAddress } = req.params
    const normalizedAddress = walletAddress.toLowerCase()

    // Check if user is accessing their own analytics
    if (req.user.walletAddress !== normalizedAddress) {
      throw new APIError("Unauthorized to view these analytics", 403)
    }

    const Analytics = dbService.getModel("Analytics")

    // Get event counts by type
    const eventStats = await Analytics.findAll({
      where: { userAddress: normalizedAddress },
      attributes: ["eventType", [dbService.sequelize.fn("COUNT", "*"), "count"]],
      group: ["eventType"],
      raw: true,
    })

    // Get recent activity
    const recentActivity = await Analytics.findAll({
      where: { userAddress: normalizedAddress },
      order: [["createdAt", "DESC"]],
      limit: 50,
    })

    res.json({
      status: "success",
      data: {
        eventStats,
        recentActivity,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get top creators
router.get("/top/creators", async (req, res, next) => {
  try {
    const { limit = 10 } = req.query

    const User = dbService.getModel("User")

    const topCreators = await User.findAll({
      attributes: [
        "walletAddress",
        "username",
        "profileImage",
        "isVerified",
        "totalEarnings",
        "totalSales",
        "reputation",
      ],
      order: [
        ["reputation", "DESC"],
        ["totalEarnings", "DESC"],
        ["totalSales", "DESC"],
      ],
      limit: Number.parseInt(limit),
    })

    res.json({
      status: "success",
      data: topCreators,
    })
  } catch (error) {
    next(error)
  }
})

export default router
