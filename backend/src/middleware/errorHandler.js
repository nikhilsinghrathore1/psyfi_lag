import { logger } from "../utils/logger.js"

export const errorHandler = (err, req, res, next) => {
  logger.error("Error occurred:", {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  })

  // Default error
  const error = {
    status: "error",
    message: "Internal server error",
    code: 500,
  }

  // Validation errors
  if (err.name === "ValidationError") {
    error.message = "Validation failed"
    error.code = 400
    error.details = err.details
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    error.message = "Invalid token"
    error.code = 401
  }

  if (err.name === "TokenExpiredError") {
    error.message = "Token expired"
    error.code = 401
  }

  // Database errors
  if (err.name === "SequelizeValidationError") {
    error.message = "Database validation error"
    error.code = 400
    error.details = err.errors.map((e) => ({
      field: e.path,
      message: e.message,
    }))
  }

  // Custom API errors
  if (err.statusCode) {
    error.code = err.statusCode
    error.message = err.message
  }

  // Don't leak error details in production
  if (process.env.NODE_ENV === "production" && error.code === 500) {
    delete error.stack
  } else {
    error.stack = err.stack
  }

  res.status(error.code).json(error)
}

export class APIError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message)
    this.statusCode = statusCode
    this.details = details
    this.name = "APIError"
  }
}
