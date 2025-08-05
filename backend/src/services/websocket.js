import { logger } from "../utils/logger.js"
import jwt from "jsonwebtoken"
import { config } from "../config/index.js"

export class WebSocketService {
  constructor(wss) {
    this.wss = wss
    this.clients = new Map() // Map of walletAddress -> WebSocket
    this.initialize()
  }

  initialize() {
    this.wss.on("connection", (ws, req) => {
      logger.info("New WebSocket connection")

      ws.on("message", async (message) => {
        try {
          const data = JSON.parse(message.toString())
          await this.handleMessage(ws, data)
        } catch (error) {
          logger.error("WebSocket message error:", error)
          ws.send(
            JSON.stringify({
              type: "error",
              message: "Invalid message format",
            }),
          )
        }
      })

      ws.on("close", () => {
        // Remove client from map
        for (const [address, client] of this.clients.entries()) {
          if (client === ws) {
            this.clients.delete(address)
            logger.info(`WebSocket client disconnected: ${address}`)
            break
          }
        }
      })

      ws.on("error", (error) => {
        logger.error("WebSocket error:", error)
      })
    })

    logger.info("WebSocket service initialized")
  }

  async handleMessage(ws, data) {
    const { type, payload } = data

    switch (type) {
      case "auth":
        await this.handleAuth(ws, payload)
        break
      case "subscribe":
        await this.handleSubscribe(ws, payload)
        break
      case "unsubscribe":
        await this.handleUnsubscribe(ws, payload)
        break
      default:
        ws.send(
          JSON.stringify({
            type: "error",
            message: "Unknown message type",
          }),
        )
    }
  }

  async handleAuth(ws, payload) {
    try {
      const { token } = payload

      if (!token) {
        throw new Error("Token required")
      }

      const decoded = jwt.verify(token, config.JWT_SECRET)
      ws.walletAddress = decoded.walletAddress
      ws.isAuthenticated = true

      // Store authenticated client
      this.clients.set(decoded.walletAddress, ws)

      ws.send(
        JSON.stringify({
          type: "auth_success",
          message: "Authentication successful",
        }),
      )

      logger.info(`WebSocket client authenticated: ${decoded.walletAddress}`)
    } catch (error) {
      ws.send(
        JSON.stringify({
          type: "auth_error",
          message: "Authentication failed",
        }),
      )
    }
  }

  async handleSubscribe(ws, payload) {
    if (!ws.isAuthenticated) {
      ws.send(
        JSON.stringify({
          type: "error",
          message: "Authentication required",
        }),
      )
      return
    }

    const { channels } = payload

    if (!ws.subscriptions) {
      ws.subscriptions = new Set()
    }

    channels.forEach((channel) => {
      ws.subscriptions.add(channel)
    })

    ws.send(
      JSON.stringify({
        type: "subscribe_success",
        channels,
      }),
    )

    logger.info(`Client subscribed to channels: ${channels.join(", ")}`)
  }

  async handleUnsubscribe(ws, payload) {
    if (!ws.subscriptions) {
      return
    }

    const { channels } = payload

    channels.forEach((channel) => {
      ws.subscriptions.delete(channel)
    })

    ws.send(
      JSON.stringify({
        type: "unsubscribe_success",
        channels,
      }),
    )
  }

  // Broadcast to all connected clients
  broadcast(message) {
    const data = JSON.stringify(message)

    this.wss.clients.forEach((client) => {
      if (client.readyState === client.OPEN) {
        client.send(data)
      }
    })
  }

  // Send message to specific user
  sendToUser(walletAddress, message) {
    const client = this.clients.get(walletAddress.toLowerCase())

    if (client && client.readyState === client.OPEN) {
      client.send(JSON.stringify(message))
      return true
    }

    return false
  }

  // Send message to users subscribed to a channel
  sendToChannel(channel, message) {
    let sentCount = 0

    this.clients.forEach((client) => {
      if (client.subscriptions && client.subscriptions.has(channel) && client.readyState === client.OPEN) {
        client.send(JSON.stringify(message))
        sentCount++
      }
    })

    return sentCount
  }

  // Notify about model events
  notifyModelEvent(eventType, modelData) {
    const message = {
      type: "model_event",
      eventType,
      data: modelData,
      timestamp: new Date().toISOString(),
    }

    this.sendToChannel("models", message)
  }

  // Notify about marketplace events
  notifyMarketplaceEvent(eventType, transactionData) {
    const message = {
      type: "marketplace_event",
      eventType,
      data: transactionData,
      timestamp: new Date().toISOString(),
    }

    this.sendToChannel("marketplace", message)
  }

  // Notify about DAO events
  notifyDAOEvent(eventType, proposalData) {
    const message = {
      type: "dao_event",
      eventType,
      data: proposalData,
      timestamp: new Date().toISOString(),
    }

    this.sendToChannel("dao", message)
  }

  // Get connection statistics
  getStats() {
    return {
      totalConnections: this.wss.clients.size,
      authenticatedClients: this.clients.size,
      channels: this.getActiveChannels(),
    }
  }

  getActiveChannels() {
    const channels = new Set()

    this.clients.forEach((client) => {
      if (client.subscriptions) {
        client.subscriptions.forEach((channel) => channels.add(channel))
      }
    })

    return Array.from(channels)
  }
}
