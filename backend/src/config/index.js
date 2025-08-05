import dotenv from "dotenv"

dotenv.config()

export const config = {
  // Server Configuration
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number.parseInt(process.env.PORT) || 5000,
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",

  // Database Configuration
  DATABASE_URL: process.env.DATABASE_URL,
  DB_HOST: process.env.DB_HOST || "localhost",
  DB_PORT: Number.parseInt(process.env.DB_PORT) || 5432,
  DB_NAME: process.env.DB_NAME || "alx_db",
  DB_USER: process.env.DB_USER || "postgres",
  DB_PASSWORD: process.env.DB_PASSWORD || "password",

  // Blockchain Configuration
  POLYGON_RPC_URL: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com",
  POLYGON_TESTNET_RPC_URL: process.env.POLYGON_TESTNET_RPC_URL || "https://rpc-mumbai.maticvigil.com",
  PRIVATE_KEY: process.env.PRIVATE_KEY, // For backend transactions (if needed)

  // Smart Contract Addresses
  ALX_TOKEN_ADDRESS: process.env.ALX_TOKEN_ADDRESS,
  ALX_MARKETPLACE_ADDRESS: process.env.ALX_MARKETPLACE_ADDRESS,
  ALX_MODEL_NFT_ADDRESS: process.env.ALX_MODEL_NFT_ADDRESS,
  ALX_DAO_ADDRESS: process.env.ALX_DAO_ADDRESS,

  // IPFS Configuration
  PINATA_API_KEY: process.env.PINATA_API_KEY,
  PINATA_SECRET_KEY: process.env.PINATA_SECRET_KEY,
  IPFS_GATEWAY: process.env.IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/",

  // AI Inference Configuration
  LOCALAI_URL: process.env.LOCALAI_URL || "http://localhost:8080",
  OPENXAI_API_KEY: process.env.OPENXAI_API_KEY,
  OPENXAI_BASE_URL: process.env.OPENXAI_BASE_URL,

  // Authentication
  JWT_SECRET: process.env.JWT_SECRET || "your-super-secret-jwt-key",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "24h",

  // Redis Configuration (for caching and rate limiting)
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: Number.parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: Number.parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,

  // File Upload
  MAX_FILE_SIZE: Number.parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024, // 50MB
  UPLOAD_DIR: process.env.UPLOAD_DIR || "./uploads",

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || "info",
  LOG_FILE: process.env.LOG_FILE || "./logs/app.log",
}

// Validation
const requiredEnvVars = ["DATABASE_URL", "POLYGON_RPC_URL", "PINATA_API_KEY", "PINATA_SECRET_KEY", "JWT_SECRET"]

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar])

if (missingEnvVars.length > 0 && config.NODE_ENV === "production") {
  console.error("Missing required environment variables:", missingEnvVars)
  process.exit(1)
}
