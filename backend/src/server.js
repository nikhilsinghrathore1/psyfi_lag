import express from "express"
import cors from "cors"
import helmet from "helmet"
import compression from "compression"
import { createServer } from "http"
import { Server as SocketIOServer } from "socket.io"
import { config } from "./config/index.js"
import { logger } from "./utils/logger.js"
import { errorHandler } from "./middleware/errorHandler.js"
import { rateLimiter } from "./middleware/rateLimiter.js"
import { authMiddleware } from "./middleware/auth.js"

// Import routes
import authRoutes from "./routes/auth.js"
import modelsRoutes from "./routes/models.js"
import usersRoutes from "./routes/users.js"
import analyticsRoutes from "./routes/analytics.js"
import ipfsRoutes from "./routes/ipfs.js"
import aiGatewayRoutes from "./routes/ai-gateway.js"

// Import services
import { DatabaseService } from "./services/database.js"
import { WebSocketService } from "./services/websocket.js"

const app = express()
const server = createServer(app)
const io = new SocketIOServer(server, {
  cors: {
    origin: config.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
})

// Initialize services
const dbService = new DatabaseService()
const wsService = new WebSocketService(io)

// Middleware
app.use(helmet())
app.use(compression())
app.use(
  cors({
    origin: config.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
)
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ extended: true, limit: "50mb" }))

// Rate limiting
app.use(rateLimiter)

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    services: {
      database: "connected",
      redis: "connected",
      websocket: "active",
    },
  })
})

// API routes
app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/models", authMiddleware, modelsRoutes)
app.use("/api/v1/users", authMiddleware, usersRoutes)
app.use("/api/v1/analytics", authMiddleware, analyticsRoutes)
app.use("/api/v1/ipfs", authMiddleware, ipfsRoutes)
app.use("/api/v1/ai-gateway", authMiddleware, aiGatewayRoutes)

// Error handling
app.use(errorHandler)

// Initialize database and start server
async function startServer() {
  try {
    // Initialize database
    await dbService.initialize()
    logger.info("Database initialized successfully")

    // Initialize WebSocket service
    wsService.initialize()
    logger.info("WebSocket service initialized")

    // Start server
    const PORT = config.PORT || 5000
    server.listen(PORT, () => {
      logger.info(`🚀 Alx Backend Server running on port ${PORT}`)
      logger.info(`🌐 Health check: http://localhost:${PORT}/health`)
      logger.info(`🤖 AI Gateway: http://localhost:${PORT}/api/v1/ai-gateway`)
    })
  } catch (error) {
    logger.error("Failed to start server:", error)
    process.exit(1)
  }
}

// Graceful shutdown
process.on("SIGTERM", async () => {
  logger.info("SIGTERM received, shutting down gracefully")
  server.close(() => {
    logger.info("Server closed")
    process.exit(0)
  })
})

process.on("SIGINT", async () => {
  logger.info("SIGINT received, shutting down gracefully")
  server.close(() => {
    logger.info("Server closed")
    process.exit(0)
  })
})

// Start the server
startServer()
