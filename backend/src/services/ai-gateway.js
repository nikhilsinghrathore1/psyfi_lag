import axios from "axios"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"
import { APIError } from "../middleware/errorHandler.js"
import { RedisService } from "./redis.js"

export class AIGatewayService {
  constructor() {
    this.localAIUrl = config.LOCALAI_URL || "http://localhost:8080"
    this.ollamaUrl = config.OLLAMA_URL || "http://localhost:11434"
    this.xnodesUrl = config.XNODES_URL || "http://localhost:9000"
    this.redis = new RedisService()

    // Model routing configuration
    this.modelRouting = {
      // LLM Models
      "llama-2-7b-chat": { provider: "ollama", endpoint: "/api/generate" },
      "llama-2-13b-chat": { provider: "ollama", endpoint: "/api/generate" },
      "mistral-7b": { provider: "ollama", endpoint: "/api/generate" },
      "gemma-7b": { provider: "ollama", endpoint: "/api/generate" },
      "code-llama": { provider: "localai", endpoint: "/v1/completions" },
      "gpt-4-turbo": { provider: "xnodes", endpoint: "/v1/completions" },

      // Image Generation Models
      "stable-diffusion-xl": { provider: "localai", endpoint: "/v1/images/generations" },
      "stable-diffusion-2": { provider: "localai", endpoint: "/v1/images/generations" },
      "deepfloyd-if": { provider: "xnodes", endpoint: "/v1/images/generations" },

      // Audio Models
      "whisper-large": { provider: "localai", endpoint: "/v1/audio/transcriptions" },
      "whisper-medium": { provider: "localai", endpoint: "/v1/audio/transcriptions" },
      "bark-tts": { provider: "localai", endpoint: "/v1/audio/speech" },
      "vits-tts": { provider: "xnodes", endpoint: "/v1/audio/speech" },
    }
  }

  async routeRequest(endpoint, model, requestData, userAddress) {
    const startTime = Date.now()
    const cacheKey = this.generateCacheKey(endpoint, model, requestData)

    try {
      // Check cache first for non-streaming requests
      if (!requestData.stream) {
        const cachedResult = await this.redis.get(cacheKey)
        if (cachedResult) {
          logger.info(`Cache hit for model ${model}`)
          return JSON.parse(cachedResult)
        }
      }

      // Get model routing info
      const routing = this.modelRouting[model]
      if (!routing) {
        throw new APIError(`Model ${model} not supported`, 400)
      }

      // Route to appropriate provider with fallback
      let result
      try {
        result = await this.callProvider(routing.provider, routing.endpoint, requestData, model)
      } catch (error) {
        logger.warn(`Primary provider ${routing.provider} failed, attempting fallback`)
        result = await this.attemptFallback(endpoint, model, requestData)
      }

      // Cache successful results
      if (!requestData.stream && result) {
        await this.redis.setex(cacheKey, 3600, JSON.stringify(result)) // 1 hour cache
      }

      // Log analytics
      await this.logAnalytics(endpoint, model, userAddress, Date.now() - startTime, true)

      return result
    } catch (error) {
      await this.logAnalytics(endpoint, model, userAddress, Date.now() - startTime, false)
      throw error
    }
  }

  async callProvider(provider, endpoint, requestData, model) {
    switch (provider) {
      case "localai":
        return await this.callLocalAI(endpoint, requestData, model)
      case "ollama":
        return await this.callOllama(endpoint, requestData, model)
      case "xnodes":
        return await this.callXnodes(endpoint, requestData, model)
      default:
        throw new APIError(`Unknown provider: ${provider}`, 500)
    }
  }

  async callLocalAI(endpoint, requestData, model) {
    try {
      const response = await axios.post(
        `${this.localAIUrl}${endpoint}`,
        {
          ...requestData,
          model: model,
        },
        {
          headers: { "Content-Type": "application/json" },
          timeout: 120000, // 2 minute timeout
        },
      )

      return this.normalizeResponse(response.data, "localai", endpoint)
    } catch (error) {
      logger.error("LocalAI error:", error.response?.data || error.message)
      throw new APIError("LocalAI service unavailable", 503)
    }
  }

  async callOllama(endpoint, requestData, model) {
    try {
      // Convert OpenAI format to Ollama format
      const ollamaRequest = this.convertToOllamaFormat(requestData, model)

      const response = await axios.post(`${this.ollamaUrl}${endpoint}`, ollamaRequest, {
        headers: { "Content-Type": "application/json" },
        timeout: 120000,
      })

      return this.normalizeResponse(response.data, "ollama", endpoint)
    } catch (error) {
      logger.error("Ollama error:", error.response?.data || error.message)
      throw new APIError("Ollama service unavailable", 503)
    }
  }

  async callXnodes(endpoint, requestData, model) {
    try {
      // Discover available Xnodes
      const availableNodes = await this.discoverXnodes(model)
      if (availableNodes.length === 0) {
        throw new APIError("No Xnodes available for this model", 503)
      }

      // Select best node (lowest latency/highest reputation)
      const selectedNode = this.selectBestXnode(availableNodes)

      const response = await axios.post(
        `${selectedNode.url}${endpoint}`,
        {
          ...requestData,
          model: model,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${selectedNode.apiKey || ""}`,
          },
          timeout: 120000,
        },
      )

      return this.normalizeResponse(response.data, "xnodes", endpoint)
    } catch (error) {
      logger.error("Xnodes error:", error.response?.data || error.message)
      throw new APIError("Xnodes service unavailable", 503)
    }
  }

  convertToOllamaFormat(requestData, model) {
    if (requestData.messages) {
      // Chat completion format
      const lastMessage = requestData.messages[requestData.messages.length - 1]
      return {
        model: model,
        prompt: lastMessage.content,
        stream: requestData.stream || false,
        options: {
          temperature: requestData.temperature || 0.7,
          top_p: requestData.top_p || 1,
          num_predict: requestData.max_tokens || 500,
        },
      }
    } else {
      // Text completion format
      return {
        model: model,
        prompt: requestData.prompt,
        stream: requestData.stream || false,
        options: {
          temperature: requestData.temperature || 0.7,
          top_p: requestData.top_p || 1,
          num_predict: requestData.max_tokens || 500,
        },
      }
    }
  }

  normalizeResponse(data, provider, endpoint) {
    switch (provider) {
      case "ollama":
        return this.normalizeOllamaResponse(data, endpoint)
      case "localai":
        return data // Already in OpenAI format
      case "xnodes":
        return data // Should be in OpenAI format
      default:
        return data
    }
  }

  normalizeOllamaResponse(data, endpoint) {
    if (endpoint.includes("generate")) {
      return {
        id: `ollama-${Date.now()}`,
        object: "text_completion",
        model: data.model,
        choices: [
          {
            text: data.response,
            index: 0,
            finish_reason: data.done ? "stop" : "length",
          },
        ],
        usage: {
          prompt_tokens: 0,
          completion_tokens: 0,
          total_tokens: 0,
        },
      }
    }
    return data
  }

  async discoverXnodes(model) {
    try {
      const response = await axios.get(`${this.xnodesUrl}/discover`, {
        params: { model: model },
        timeout: 5000,
      })
      return response.data.nodes || []
    } catch (error) {
      logger.warn("Xnode discovery failed:", error.message)
      return []
    }
  }

  selectBestXnode(nodes) {
    // Simple selection based on reputation and latency
    return nodes.sort((a, b) => {
      const scoreA = (a.reputation || 0) - (a.latency || 1000)
      const scoreB = (b.reputation || 0) - (b.latency || 1000)
      return scoreB - scoreA
    })[0]
  }

  async attemptFallback(endpoint, model, requestData) {
    const fallbackOrder = ["localai", "ollama", "xnodes"]

    for (const provider of fallbackOrder) {
      try {
        const fallbackEndpoint = this.getFallbackEndpoint(endpoint, provider)
        return await this.callProvider(provider, fallbackEndpoint, requestData, model)
      } catch (error) {
        logger.warn(`Fallback to ${provider} failed:`, error.message)
        continue
      }
    }

    throw new APIError("All AI providers unavailable", 503)
  }

  getFallbackEndpoint(originalEndpoint, provider) {
    const endpointMap = {
      "/v1/completions": "/v1/completions",
      "/v1/chat/completions": provider === "ollama" ? "/api/generate" : "/v1/chat/completions",
      "/v1/images/generations": "/v1/images/generations",
      "/v1/audio/transcriptions": "/v1/audio/transcriptions",
      "/v1/audio/speech": "/v1/audio/speech",
    }
    return endpointMap[originalEndpoint] || originalEndpoint
  }

  generateCacheKey(endpoint, model, requestData) {
    const key = `ai:${endpoint}:${model}:${JSON.stringify(requestData)}`
    return require("crypto").createHash("md5").update(key).digest("hex")
  }

  async logAnalytics(endpoint, model, userAddress, responseTime, success) {
    try {
      // This would integrate with your analytics service
      logger.info("AI Analytics:", {
        endpoint,
        model,
        userAddress,
        responseTime,
        success,
        timestamp: new Date().toISOString(),
      })
    } catch (error) {
      logger.error("Analytics logging failed:", error)
    }
  }

  async getAvailableModels() {
    const models = {
      text: [],
      image: [],
      audio: [],
      code: [],
    }

    try {
      // Get LocalAI models
      const localAIModels = await this.getLocalAIModels()
      models.text.push(...localAIModels.filter((m) => m.type === "text"))
      models.image.push(...localAIModels.filter((m) => m.type === "image"))
      models.audio.push(...localAIModels.filter((m) => m.type === "audio"))
      models.code.push(...localAIModels.filter((m) => m.type === "code"))

      // Get Ollama models
      const ollamaModels = await this.getOllamaModels()
      models.text.push(...ollamaModels)

      // Get Xnode models
      const xnodeModels = await this.getXnodeModels()
      models.text.push(...xnodeModels.filter((m) => m.type === "text"))
      models.image.push(...xnodeModels.filter((m) => m.type === "image"))
      models.audio.push(...xnodeModels.filter((m) => m.type === "audio"))
    } catch (error) {
      logger.error("Error fetching available models:", error)
    }

    return models
  }

  async getLocalAIModels() {
    try {
      const response = await axios.get(`${this.localAIUrl}/v1/models`, { timeout: 5000 })
      return response.data.data.map((model) => ({
        id: model.id,
        name: model.id,
        provider: "localai",
        type: this.inferModelType(model.id),
      }))
    } catch (error) {
      logger.warn("LocalAI models unavailable:", error.message)
      return []
    }
  }

  async getOllamaModels() {
    try {
      const response = await axios.get(`${this.ollamaUrl}/api/tags`, { timeout: 5000 })
      return response.data.models.map((model) => ({
        id: model.name,
        name: model.name,
        provider: "ollama",
        type: "text",
        size: model.size,
      }))
    } catch (error) {
      logger.warn("Ollama models unavailable:", error.message)
      return []
    }
  }

  async getXnodeModels() {
    try {
      const response = await axios.get(`${this.xnodesUrl}/models`, { timeout: 5000 })
      return response.data.models || []
    } catch (error) {
      logger.warn("Xnode models unavailable:", error.message)
      return []
    }
  }

  inferModelType(modelId) {
    if (modelId.includes("whisper")) return "audio"
    if (modelId.includes("stable-diffusion") || modelId.includes("sdxl")) return "image"
    if (modelId.includes("code") || modelId.includes("coder")) return "code"
    if (modelId.includes("bark") || modelId.includes("tts")) return "audio"
    return "text"
  }
}
