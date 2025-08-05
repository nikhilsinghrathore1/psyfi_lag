import express from "express"
import { Op } from "sequelize"
import { DatabaseService } from "../services/database.js"
import { APIError } from "../middleware/errorHandler.js"

const router = express.Router()
const dbService = new DatabaseService()

// Get platform analytics overview
router.get("/overview", async (req, res, next) => {
  try {
    const Model = dbService.getModel("Model")
    const User = dbService.getModel("User")
    const Transaction = dbService.getModel("Transaction")
    const Analytics = dbService.getModel("Analytics")

    // Get basic counts
    const totalModels = await Model.count()
    const totalUsers = await User.count()
    const totalTransactions = await Transaction.count()

    // Get active users (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const activeUsers = await User.count({
      where: {
        lastActiveAt: {
          [Op.gte]: thirtyDaysAgo,
        },
      },
    })

    // Get total volume
    const volumeResult = await Transaction.findOne({
      attributes: [[dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "totalVolume"]],
      where: {
        transactionType: ["sale", "rental"],
        status: "confirmed",
      },
      raw: true,
    })

    // Get model usage stats
    const modelUsage = await Analytics.count({
      where: {
        eventType: "model_inference",
        createdAt: {
          [Op.gte]: thirtyDaysAgo,
        },
      },
    })

    res.json({
      status: "success",
      data: {
        overview: {
          totalModels,
          totalUsers,
          activeUsers,
          totalTransactions,
          totalVolume: volumeResult?.totalVolume || 0,
          modelUsage,
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get user engagement metrics
router.get("/engagement", async (req, res, next) => {
  try {
    const { period = "30d" } = req.query

    let dateFilter
    switch (period) {
      case "7d":
        dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        break
      case "30d":
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        break
      case "90d":
        dateFilter = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      default:
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    const Analytics = dbService.getModel("Analytics")
    const User = dbService.getModel("User")

    // Daily active users
    const dailyActiveUsers = await Analytics.findAll({
      attributes: [
        [dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt")), "date"],
        [
          dbService.sequelize.fn("COUNT", dbService.sequelize.fn("DISTINCT", dbService.sequelize.col("userAddress"))),
          "users",
        ],
      ],
      where: {
        createdAt: {
          [Op.gte]: dateFilter,
        },
        userAddress: {
          [Op.ne]: null,
        },
      },
      group: [dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt"))],
      order: [[dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt")), "ASC"]],
      raw: true,
    })

    // Event distribution
    const eventDistribution = await Analytics.findAll({
      attributes: ["eventType", [dbService.sequelize.fn("COUNT", "*"), "count"]],
      where: {
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
      group: ["eventType"],
      raw: true,
    })

    // Average session calculation (simplified)
    const totalSessions = await Analytics.count({
      where: {
        eventType: "user_login",
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
    })

    const totalEvents = await Analytics.count({
      where: {
        createdAt: {
          [Op.gte]: dateFilter,
        },
        userAddress: {
          [Op.ne]: null,
        },
      },
    })

    const averageSessionLength = totalSessions > 0 ? totalEvents / totalSessions : 0

    res.json({
      status: "success",
      data: {
        dailyActiveUsers,
        eventDistribution,
        metrics: {
          averageSessionLength: Math.round(averageSessionLength),
          totalSessions,
          totalEvents,
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get model performance metrics
router.get("/models", async (req, res, next) => {
  try {
    const { period = "30d" } = req.query

    let dateFilter
    switch (period) {
      case "7d":
        dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        break
      case "30d":
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        break
      case "90d":
        dateFilter = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      default:
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    const Model = dbService.getModel("Model")
    const Analytics = dbService.getModel("Analytics")
    const User = dbService.getModel("User")

    // Top performing models
    const topModels = await Analytics.findAll({
      attributes: ["modelId", [dbService.sequelize.fn("COUNT", "*"), "usageCount"]],
      where: {
        eventType: "model_inference",
        createdAt: {
          [Op.gte]: dateFilter,
        },
        modelId: {
          [Op.ne]: null,
        },
      },
      group: ["modelId"],
      order: [[dbService.sequelize.fn("COUNT", "*"), "DESC"]],
      limit: 10,
      raw: true,
    })

    // Get model details for top models
    const modelIds = topModels.map((m) => m.modelId)
    const modelDetails = await Model.findAll({
      where: {
        tokenId: {
          [Op.in]: modelIds,
        },
      },
      include: [
        {
          model: User,
          as: "creator",
          attributes: ["walletAddress", "username", "isVerified"],
        },
      ],
    })

    // Combine usage data with model details
    const topPerformingModels = topModels.map((usage) => {
      const model = modelDetails.find((m) => m.tokenId === usage.modelId)
      return {
        ...usage,
        model: model || null,
      }
    })

    // Category distribution
    const categoryDistribution = await Model.findAll({
      attributes: ["category", [dbService.sequelize.fn("COUNT", "*"), "count"]],
      group: ["category"],
      raw: true,
    })

    // Model creation over time
    const modelCreation = await Model.findAll({
      attributes: [
        [dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt")), "date"],
        [dbService.sequelize.fn("COUNT", "*"), "count"],
      ],
      where: {
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
      group: [dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt"))],
      order: [[dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt")), "ASC"]],
      raw: true,
    })

    res.json({
      status: "success",
      data: {
        topPerformingModels,
        categoryDistribution,
        modelCreation,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get marketplace metrics
router.get("/marketplace", async (req, res, next) => {
  try {
    const { period = "30d" } = req.query

    let dateFilter
    switch (period) {
      case "7d":
        dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        break
      case "30d":
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        break
      case "90d":
        dateFilter = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      default:
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    const Transaction = dbService.getModel("Transaction")
    const User = dbService.getModel("User")

    // Sales volume over time
    const salesVolume = await Transaction.findAll({
      attributes: [
        [dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt")), "date"],
        [dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "volume"],
        [dbService.sequelize.fn("COUNT", "*"), "transactions"],
      ],
      where: {
        transactionType: ["sale", "rental"],
        status: "confirmed",
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
      group: [dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt"))],
      order: [[dbService.sequelize.fn("DATE", dbService.sequelize.col("createdAt")), "ASC"]],
      raw: true,
    })

    // Top sellers
    const topSellers = await Transaction.findAll({
      attributes: [
        "fromAddress",
        [dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "totalVolume"],
        [dbService.sequelize.fn("COUNT", "*"), "totalSales"],
      ],
      where: {
        transactionType: ["sale", "rental"],
        status: "confirmed",
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
      group: ["fromAddress"],
      order: [[dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "DESC"]],
      limit: 10,
      raw: true,
    })

    // Get seller details
    const sellerAddresses = topSellers.map((s) => s.fromAddress)
    const sellerDetails = await User.findAll({
      where: {
        walletAddress: {
          [Op.in]: sellerAddresses,
        },
      },
      attributes: ["walletAddress", "username", "isVerified", "profileImage"],
    })

    // Combine seller data
    const topSellersWithDetails = topSellers.map((seller) => {
      const user = sellerDetails.find((u) => u.walletAddress === seller.fromAddress)
      return {
        ...seller,
        user: user || null,
      }
    })

    // Transaction type distribution
    const transactionTypes = await Transaction.findAll({
      attributes: [
        "transactionType",
        [dbService.sequelize.fn("COUNT", "*"), "count"],
        [dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "volume"],
      ],
      where: {
        status: "confirmed",
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
      group: ["transactionType"],
      raw: true,
    })

    res.json({
      status: "success",
      data: {
        salesVolume,
        topSellers: topSellersWithDetails,
        transactionTypes,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get revenue metrics
router.get("/revenue", async (req, res, next) => {
  try {
    const { period = "30d" } = req.query

    let dateFilter
    switch (period) {
      case "7d":
        dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        break
      case "30d":
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        break
      case "90d":
        dateFilter = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      default:
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    const Transaction = dbService.getModel("Transaction")
    const Model = dbService.getModel("Model")

    // Total revenue
    const totalRevenue = await Transaction.findOne({
      attributes: [[dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "total"]],
      where: {
        transactionType: ["sale", "rental"],
        status: "confirmed",
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
      raw: true,
    })

    // Revenue by category
    const revenueByCategory = await Transaction.findAll({
      attributes: [
        [dbService.sequelize.col("model.category"), "category"],
        [dbService.sequelize.fn("SUM", dbService.sequelize.col("Transaction.amount")), "revenue"],
        [dbService.sequelize.fn("COUNT", "*"), "transactions"],
      ],
      include: [
        {
          model: Model,
          as: "model",
          attributes: [],
        },
      ],
      where: {
        transactionType: ["sale", "rental"],
        status: "confirmed",
        createdAt: {
          [Op.gte]: dateFilter,
        },
      },
      group: [dbService.sequelize.col("model.category")],
      raw: true,
    })

    // Revenue growth (compare with previous period)
    const previousPeriodStart = new Date(dateFilter.getTime() - (Date.now() - dateFilter.getTime()))
    const previousRevenue = await Transaction.findOne({
      attributes: [[dbService.sequelize.fn("SUM", dbService.sequelize.col("amount")), "total"]],
      where: {
        transactionType: ["sale", "rental"],
        status: "confirmed",
        createdAt: {
          [Op.between]: [previousPeriodStart, dateFilter],
        },
      },
      raw: true,
    })

    const currentTotal = Number.parseFloat(totalRevenue?.total || 0)
    const previousTotal = Number.parseFloat(previousRevenue?.total || 0)
    const growthRate = previousTotal > 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : 0

    res.json({
      status: "success",
      data: {
        totalRevenue: currentTotal,
        previousRevenue: previousTotal,
        growthRate: Math.round(growthRate * 100) / 100,
        revenueByCategory,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Track custom analytics event
router.post("/track", async (req, res, next) => {
  try {
    const { eventType, modelId, metadata } = req.body

    if (!eventType) {
      throw new APIError("Event type is required", 400)
    }

    const Analytics = dbService.getModel("Analytics")

    await Analytics.create({
      eventType,
      userAddress: req.user?.walletAddress,
      modelId,
      metadata: metadata || {},
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    })

    res.json({
      status: "success",
      message: "Event tracked successfully",
    })
  } catch (error) {
    next(error)
  }
})

export default router
