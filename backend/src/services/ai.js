import axios from "axios"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"
import { APIError } from "../middleware/errorHandler.js"

export class AIService {
  constructor() {
    this.localAIUrl = config.LOCALAI_URL
    this.openxaiApiKey = config.OPENXAI_API_KEY
    this.openxaiBaseUrl = config.OPENXAI_BASE_URL
  }

  async generateResponse(modelId, prompt, inferenceParams = {}, userAddress) {
    const startTime = Date.now()

    try {
      logger.info(`AI inference request: modelId=${modelId}, user=${userAddress}`)

      // Determine which AI service to use based on model
      const response = await this.routeInference(modelId, prompt, inferenceParams)

      const inferenceTime = Date.now() - startTime

      logger.info(`AI inference completed: modelId=${modelId}, time=${inferenceTime}ms`)

      return {
        output: response.output,
        modelUsed: modelId,
        inferenceTimeMs: inferenceTime,
        tokensUsed: response.tokensUsed || 0,
        cost: response.cost || 0,
      }
    } catch (error) {
      logger.error("AI inference error:", error)
      throw new APIError("AI inference failed", 500, {
        modelId,
        error: error.message,
      })
    }
  }

  async routeInference(modelId, prompt, params) {
    // Check if model requires OpenxAI routing
    if (await this.shouldUseOpenxAI(modelId)) {
      return await this.callOpenxAI(modelId, prompt, params)
    }

    // Default to LocalAI/Ollama
    return await this.callLocalAI(modelId, prompt, params)
  }

  async shouldUseOpenxAI(modelId) {
    // Logic to determine if model should use OpenxAI
    // This could be based on model metadata, availability, etc.
    const openxaiModels = ["gpt-4-turbo", "claude-3-opus", "gemini-pro"]

    return openxaiModels.includes(modelId) && this.openxaiApiKey
  }

  async callLocalAI(modelId, prompt, params) {
    try {
      const requestData = {
        model: modelId,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: params.temperature || 0.7,
        max_tokens: params.max_tokens || 500,
        top_p: params.top_p || 1,
        frequency_penalty: params.frequency_penalty || 0,
        presence_penalty: params.presence_penalty || 0,
      }

      const response = await axios.post(`${this.localAIUrl}/v1/chat/completions`, requestData, {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 60000, // 60 second timeout
      })

      const choice = response.data.choices[0]

      return {
        output: choice.message.content,
        tokensUsed: response.data.usage?.total_tokens || 0,
        cost: 0, // LocalAI is typically free
      }
    } catch (error) {
      logger.error("LocalAI error:", error.response?.data || error.message)

      if (error.code === "ECONNREFUSED") {
        throw new APIError("LocalAI service unavailable", 503)
      }

      throw new APIError("LocalAI inference failed", 500)
    }
  }

  async callOpenxAI(modelId, prompt, params) {
    try {
      // This is a placeholder for OpenxAI integration
      // You'll need to implement the actual OpenxAI SDK integration
      const requestData = {
        model: modelId,
        prompt: prompt,
        temperature: params.temperature || 0.7,
        max_tokens: params.max_tokens || 500,
        // Add other OpenxAI specific parameters
      }

      const response = await axios.post(`${this.openxaiBaseUrl}/v1/completions`, requestData, {
        headers: {
          Authorization: `Bearer ${this.openxaiApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      })

      return {
        output: response.data.choices[0].text,
        tokensUsed: response.data.usage?.total_tokens || 0,
        cost: this.calculateOpenxAICost(response.data.usage, modelId),
      }
    } catch (error) {
      logger.error("OpenxAI error:", error.response?.data || error.message)
      throw new APIError("OpenxAI inference failed", 500)
    }
  }

  calculateOpenxAICost(usage, modelId) {
    // Implement cost calculation based on model and usage
    const costPerToken = {
      "gpt-4-turbo": 0.00001,
      "claude-3-opus": 0.000015,
      "gemini-pro": 0.000005,
    }

    const rate = costPerToken[modelId] || 0.00001
    return (usage?.total_tokens || 0) * rate
  }

  async getAvailableModels() {
    try {
      const localModels = await this.getLocalAIModels()
      const openxaiModels = await this.getOpenxAIModels()

      return {
        local: localModels,
        openxai: openxaiModels,
      }
    } catch (error) {
      logger.error("Error fetching available models:", error)
      return { local: [], openxai: [] }
    }
  }

  async getLocalAIModels() {
    try {
      const response = await axios.get(`${this.localAIUrl}/v1/models`, {
        timeout: 5000,
      })

      return response.data.data || []
    } catch (error) {
      logger.warn("LocalAI models unavailable:", error.message)
      return []
    }
  }

  async getOpenxAIModels() {
    if (!this.openxaiApiKey) {
      return []
    }

    try {
      // Implement OpenxAI models endpoint call
      return [
        { id: "gpt-4-turbo", name: "GPT-4 Turbo" },
        { id: "claude-3-opus", name: "Claude 3 Opus" },
        { id: "gemini-pro", name: "Gemini Pro" },
      ]
    } catch (error) {
      logger.warn("OpenxAI models unavailable:", error.message)
      return []
    }
  }

  async validateModel(modelId) {
    const availableModels = await this.getAvailableModels()
    const allModels = [...availableModels.local, ...availableModels.openxai]

    return allModels.some((model) => model.id === modelId)
  }
}
