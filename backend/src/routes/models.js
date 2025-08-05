import express from "express"
import { Op } from "sequelize"
import { validateRequest, schemas } from "../middleware/validation.js"
import { optionalAuth } from "../middleware/auth.js"
import { DatabaseService } from "../services/database.js"
import { BlockchainService } from "../services/blockchain.js"
import { APIError } from "../middleware/errorHandler.js"

const router = express.Router()
const dbService = new DatabaseService()
const blockchainService = new BlockchainService()

// Get all models with filtering and pagination
router.get("/", optionalAuth, validateRequest(schemas.models.search), async (req, res, next) => {
  try {
    const { category, search, minPrice, maxPrice, sortBy, page, limit } = req.query

    const Model = dbService.getModel("Model")
    const User = dbService.getModel("User")

    // Build where clause
    const whereClause = {}

    if (category) {
      whereClause.category = category
    }

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { tags: { [Op.contains]: [search] } },
      ]
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      whereClause.currentPrice = {}
      if (minPrice !== undefined) {
        whereClause.currentPrice[Op.gte] = minPrice
      }
      if (maxPrice !== undefined) {
        whereClause.currentPrice[Op.lte] = maxPrice
      }
    }

    // Build order clause
    let orderClause
    switch (sortBy) {
      case "price":
        orderClause = [["currentPrice", "ASC"]]
        break
      case "popularity":
        orderClause = [["usageCount", "DESC"]]
        break
      case "rating":
        orderClause = [["rating", "DESC"]]
        break
      default:
        orderClause = [["createdAt", "DESC"]]
    }

    // Execute query
    const { count, rows } = await Model.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["walletAddress", "username", "isVerified", "profileImage"],
        },
      ],
      order: orderClause,
      limit: Number.parseInt(limit),
      offset: (Number.parseInt(page) - 1) * Number.parseInt(limit),
    })

    // Log analytics event
    if (req.user) {
      const Analytics = dbService.getModel("Analytics")
      await Analytics.create({
        eventType: "models_search",
        userAddress: req.user.walletAddress,
        metadata: {
          category,
          search,
          minPrice,
          maxPrice,
          sortBy,
          resultsCount: count,
        },
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      })
    }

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

// Get specific model by tokenId
router.get("/:tokenId", optionalAuth, async (req, res, next) => {
  try {
    const { tokenId } = req.params

    const Model = dbService.getModel("Model")
    const User = dbService.getModel("User")
    const Listing = dbService.getModel("Listing")
    const Transaction = dbService.getModel("Transaction")

    const model = await Model.findByPk(tokenId, {
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["walletAddress", "username", "isVerified", "profileImage", "bio"],
        },
        {
          model: Listing,
          as: "listings",
          where: { isActive: true },
          required: false,
        },
        {
          model: Transaction,
          as: "transactions",
          limit: 10,
          order: [["createdAt", "DESC"]],
          include: [
            {
              model: User,
              as: "fromUser",
              attributes: ["walletAddress", "username"],
            },
            {
              model: User,
              as: "toUser",
              attributes: ["walletAddress", "username"],
            },
          ],
        },
      ],
    })

    if (!model) {
      throw new APIError("Model not found", 404)
    }

    // Check if user has access to this model
    let hasAccess = false
    if (req.user) {
      hasAccess = await blockchainService.checkModelAccess(tokenId, req.user.walletAddress)
    }

    // Log analytics event
    if (req.user) {
      const Analytics = dbService.getModel("Analytics")
      await Analytics.create({
        eventType: "model_view",
        userAddress: req.user.walletAddress,
        modelId: tokenId,
        metadata: {
          hasAccess,
        },
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      })
    }

    res.json({
      status: "success",
      data: {
        ...model.toJSON(),
        hasAccess,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get models by category
router.get("/category/:category", optionalAuth, async (req, res, next) => {
  try {
    const { category } = req.params
    const { page = 1, limit = 20 } = req.query

    const Model = dbService.getModel("Model")
    const User = dbService.getModel("User")

    const { count, rows } = await Model.findAndCountAll({
      where: { category },
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["walletAddress", "username", "isVerified"],
        },
      ],
      order: [
        ["rating", "DESC"],
        ["usageCount", "DESC"],
      ],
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

// Get trending models
router.get("/trending/models", async (req, res, next) => {
  try {
    const { limit = 10 } = req.query

    const Model = dbService.getModel("Model")
    const User = dbService.getModel("User")

    // Get models with high usage in the last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const models = await Model.findAll({
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["walletAddress", "username", "isVerified"],
        },
      ],
      where: {
        lastUsedAt: {
          [Op.gte]: sevenDaysAgo,
        },
      },
      order: [
        ["usageCount", "DESC"],
        ["rating", "DESC"],
      ],
      limit: Number.parseInt(limit),
    })

    res.json({
      status: "success",
      data: models,
    })
  } catch (error) {
    next(error)
  }
})

// Get model statistics
router.get("/:tokenId/stats", async (req, res, next) => {
  try {
    const { tokenId } = req.params

    const Model = dbService.getModel("Model")
    const Transaction = dbService.getModel("Transaction")
    const Analytics = dbService.getModel("Analytics")

    const model = await Model.findByPk(tokenId)
    if (!model) {
      throw new APIError("Model not found", 404)
    }

    // Get transaction stats
    const transactionStats = await Transaction.findAll({
      where: { tokenId },
      attributes: [
        "transactionType",
        [dbService.sequelize.fn("COUNT", "*"), "count"],
        [dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "totalAmount"],
      ],
      group: ["transactionType"],
      raw: true,
    })

    // Get usage stats from analytics
    const usageStats = await Analytics.count({
      where: {
        eventType: "model_inference",
        modelId: tokenId,
      },
    })

    // Get view stats
    const viewStats = await Analytics.count({
      where: {
        eventType: "model_view",
        modelId: tokenId,
      },
    })

    res.json({
      status: "success",
      data: {
        model: {
          tokenId: model.tokenId,
          name: model.name,
          usageCount: model.usageCount,
          rating: model.rating,
        },
        transactions: transactionStats,
        totalInferences: usageStats,
        totalViews: viewStats,
      },
    })
  } catch (error) {
    next(error)
  }
})

export default router
