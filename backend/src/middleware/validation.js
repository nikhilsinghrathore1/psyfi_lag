import Joi from "joi"
import { APIError } from "./errorHandler.js"

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false })

    if (error) {
      const details = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }))

      throw new APIError("Validation failed", 400, details)
    }

    next()
  }
}

// Common validation schemas
export const schemas = {
  inference: Joi.object({
    modelId: Joi.string().required(),
    prompt: Joi.string().required().max(10000),
    inferenceParams: Joi.object({
      temperature: Joi.number().min(0).max(2).default(0.7),
      max_tokens: Joi.number().min(1).max(4000).default(500),
      top_p: Joi.number().min(0).max(1).default(1),
      frequency_penalty: Joi.number().min(-2).max(2).default(0),
      presence_penalty: Joi.number().min(-2).max(2).default(0),
    }).default({}),
    userWalletAddress: Joi.string()
      .pattern(/^0x[a-fA-F0-9]{40}$/)
      .required(),
  }),

  auth: {
    challenge: Joi.object({
      walletAddress: Joi.string()
        .pattern(/^0x[a-fA-F0-9]{40}$/)
        .required(),
    }),

    verify: Joi.object({
      message: Joi.string().required(),
      signature: Joi.string().required(),
      walletAddress: Joi.string()
        .pattern(/^0x[a-fA-F0-9]{40}$/)
        .required(),
    }),
  },

  models: {
    search: Joi.object({
      category: Joi.string().optional(),
      search: Joi.string().optional(),
      minPrice: Joi.number().min(0).optional(),
      maxPrice: Joi.number().min(0).optional(),
      sortBy: Joi.string().valid("price", "created", "popularity", "rating").default("created"),
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(20),
    }),
  },
}
