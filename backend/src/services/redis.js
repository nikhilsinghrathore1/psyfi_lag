import Redis from "ioredis"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"

export class RedisService {
  constructor() {
    this.client = new Redis(config.REDIS_URL || "redis://localhost:6379", {
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    })

    this.client.on("connect", () => {
      logger.info("Redis connected successfully")
    })

    this.client.on("error", (error) => {
      logger.error("Redis connection error:", error)
    })
  }

  async get(key) {
    try {
      return await this.client.get(key)
    } catch (error) {
      logger.error("Redis GET error:", error)
      return null
    }
  }

  async set(key, value, ttl = null) {
    try {
      if (ttl) {
        return await this.client.setex(key, ttl, value)
      }
      return await this.client.set(key, value)
    } catch (error) {
      logger.error("Redis SET error:", error)
      return false
    }
  }

  async setex(key, ttl, value) {
    return await this.set(key, value, ttl)
  }

  async del(key) {
    try {
      return await this.client.del(key)
    } catch (error) {
      logger.error("Redis DEL error:", error)
      return false
    }
  }

  async exists(key) {
    try {
      return await this.client.exists(key)
    } catch (error) {
      logger.error("Redis EXISTS error:", error)
      return false
    }
  }

  async disconnect() {
    await this.client.disconnect()
  }
}
