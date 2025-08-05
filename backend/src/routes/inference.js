import express from "express"
import { validateRequest, schemas } from "../middleware/validation.js"
import { inferenceRateLimiter } from "../middleware/rateLimiter.js"
import { AIService } from "../services/ai.js"
import { BlockchainService } from "../services/blockchain.js"
import { DatabaseService } from "../services/database.js"
import { APIError } from "../middleware/errorHandler.js"

const router = express.Router()
const aiService = new AIService()
const blockchainService = new BlockchainService()
const dbService = new DatabaseService()

// AI Inference endpoint
router.post("/", inferenceRateLimiter, validateRequest(schemas.inference), async (req, res, next) => {
  try {
    const { modelId, prompt, inferenceParams, userWalletAddress } = req.body

    // Verify user has access to the model
    const hasAccess = await blockchainService.checkModelAccess(modelId, userWalletAddress)
    if (!hasAccess) {
      throw new APIError("Access denied to this model", 403)
    }

    // Validate model exists and is available
    const isValidModel = await aiService.validateModel(modelId)
    if (!isValidModel) {
      throw new APIError("Model not found or unavailable", 404)
    }

    // Generate AI response
    const result = await aiService.generateResponse(modelId, prompt, inferenceParams, userWalletAddress)

    // Update model usage statistics
    const Model = dbService.getModel("Model")
    await Model.increment("usageCount", { where: { tokenId: modelId } })
    await Model.update({ lastUsedAt: new Date() }, { where: { tokenId: modelId } })

    // Log analytics event
    const Analytics = dbService.getModel("Analytics")
    await Analytics.create({
      eventType: "model_inference",
      userAddress: userWalletAddress.toLowerCase(),
      modelId,
      metadata: {
        promptLength: prompt.length,
        inferenceTimeMs: result.inferenceTimeMs,
        tokensUsed: result.tokensUsed,
        cost: result.cost,
      },
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    })

    res.json({
      status: "success",
      output: result.output,
      modelUsed: result.modelUsed,
      inferenceTimeMs: result.inferenceTimeMs,
      tokensUsed: result.tokensUsed,
      cost: result.cost,
    })
  } catch (error) {
    next(error)
  }
})

// Get available models
router.get("/models", async (req, res, next) => {
  try {
    const models = await aiService.getAvailableModels()

    res.json({
      status: "success",
      data: models,
    })
  } catch (error) {
    next(error)
  }
})

// Get model info
router.get("/models/:modelId", async (req, res, next) => {
  try {
    const { modelId } = req.params

    const Model = dbService.getModel("Model")
    const model = await Model.findByPk(modelId, {
      include: [
        {
          model: dbService.getModel("User"),
          as: "creator",
          attributes: ["walletAddress", "username", "isVerified"],
        },
      ],
    })

    if (!model) {
      throw new APIError("Model not found", 404)
    }

    res.json({
      status: "success",
      data: model,
    })
  } catch (error) {
    next(error)
  }
})

export default router
