import express from "express"
import multer from "multer"
import { validateRequest, schemas } from "../middleware/validation.js"
import { inferenceRateLimiter } from "../middleware/rateLimiter.js"
import { AIGatewayService } from "../services/ai-gateway.js"
import { IPFSService } from "../services/ipfs.js"
import { APIError } from "../middleware/errorHandler.js"

const router = express.Router()
const aiGateway = new AIGatewayService()
const ipfsService = new IPFSService()

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "file" && file.mimetype.startsWith("audio/")) {
      cb(null, true)
    } else if (file.fieldname === "image" && file.mimetype.startsWith("image/")) {
      cb(null, true)
    } else {
      cb(new APIError("Invalid file type", 400))
    }
  },
})

// Text Completions
router.post(
  "/v1/completions",
  inferenceRateLimiter,
  validateRequest(schemas.textCompletion),
  async (req, res, next) => {
    try {
      const { model, prompt, max_tokens, temperature, stream } = req.body
      const userAddress = req.user?.walletAddress

      if (stream) {
        // Set up Server-Sent Events for streaming
        res.writeHead(200, {
          "Content-Type": "text/plain",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          "Access-Control-Allow-Origin": "*",
        })

        // Handle streaming response
        const result = await aiGateway.routeRequest(
          "/v1/completions",
          model,
          {
            prompt,
            max_tokens,
            temperature,
            stream: true,
          },
          userAddress,
        )

        res.write(`data: ${JSON.stringify(result)}\n\n`)
        res.write("data: [DONE]\n\n")
        res.end()
      } else {
        const result = await aiGateway.routeRequest(
          "/v1/completions",
          model,
          {
            prompt,
            max_tokens,
            temperature,
            stream: false,
          },
          userAddress,
        )

        res.json(result)
      }
    } catch (error) {
      next(error)
    }
  },
)

// Chat Completions
router.post(
  "/v1/chat/completions",
  inferenceRateLimiter,
  validateRequest(schemas.chatCompletion),
  async (req, res, next) => {
    try {
      const { model, messages, max_tokens, temperature, stream } = req.body
      const userAddress = req.user?.walletAddress

      const result = await aiGateway.routeRequest(
        "/v1/chat/completions",
        model,
        {
          messages,
          max_tokens,
          temperature,
          stream,
        },
        userAddress,
      )

      if (stream) {
        res.writeHead(200, {
          "Content-Type": "text/plain",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        })
        res.write(`data: ${JSON.stringify(result)}\n\n`)
        res.write("data: [DONE]\n\n")
        res.end()
      } else {
        res.json(result)
      }
    } catch (error) {
      next(error)
    }
  },
)

// Code Completions
router.post(
  "/v1/code/completions",
  inferenceRateLimiter,
  validateRequest(schemas.codeCompletion),
  async (req, res, next) => {
    try {
      const { model, prompt, max_tokens, temperature } = req.body
      const userAddress = req.user?.walletAddress

      const result = await aiGateway.routeRequest(
        "/v1/completions",
        model,
        {
          prompt: `Complete this code:\n${prompt}`,
          max_tokens,
          temperature,
          stream: false,
        },
        userAddress,
      )

      res.json({
        id: result.id,
        object: "code_completion",
        choices: result.choices.map((choice) => ({
          text: choice.text,
          index: choice.index,
          finish_reason: choice.finish_reason,
        })),
      })
    } catch (error) {
      next(error)
    }
  },
)

// Image Generation
router.post(
  "/v1/images/generations",
  inferenceRateLimiter,
  validateRequest(schemas.imageGeneration),
  async (req, res, next) => {
    try {
      const { model, prompt, size, n } = req.body
      const userAddress = req.user?.walletAddress

      const result = await aiGateway.routeRequest(
        "/v1/images/generations",
        model,
        {
          prompt,
          size: size || "1024x1024",
          n: n || 1,
        },
        userAddress,
      )

      // Upload generated images to IPFS
      if (result.data && result.data.length > 0) {
        for (let i = 0; i < result.data.length; i++) {
          if (result.data[i].url && !result.data[i].url.startsWith("ipfs://")) {
            try {
              // Download image and upload to IPFS
              const imageResponse = await fetch(result.data[i].url)
              const imageBuffer = await imageResponse.arrayBuffer()
              const ipfsHash = await ipfsService.uploadBuffer(
                Buffer.from(imageBuffer),
                `generated-image-${Date.now()}.png`,
              )
              result.data[i].url = `ipfs://${ipfsHash}`
            } catch (ipfsError) {
              console.warn("IPFS upload failed:", ipfsError.message)
            }
          }
        }
      }

      res.json(result)
    } catch (error) {
      next(error)
    }
  },
)

// Text-to-Speech
router.post("/v1/audio/speech", inferenceRateLimiter, validateRequest(schemas.textToSpeech), async (req, res, next) => {
  try {
    const { model, text, voice } = req.body
    const userAddress = req.user?.walletAddress

    const result = await aiGateway.routeRequest(
      "/v1/audio/speech",
      model,
      {
        text,
        voice: voice || "default",
      },
      userAddress,
    )

    // If result contains audio data, upload to IPFS
    if (result.url && !result.url.startsWith("ipfs://")) {
      try {
        const audioResponse = await fetch(result.url)
        const audioBuffer = await audioResponse.arrayBuffer()
        const ipfsHash = await ipfsService.uploadBuffer(Buffer.from(audioBuffer), `tts-${Date.now()}.mp3`)
        result.url = `ipfs://${ipfsHash}`
      } catch (ipfsError) {
        console.warn("IPFS upload failed:", ipfsError.message)
      }
    }

    res.json(result)
  } catch (error) {
    next(error)
  }
})

// Speech-to-Text
router.post("/v1/audio/transcriptions", upload.single("file"), inferenceRateLimiter, async (req, res, next) => {
  try {
    if (!req.file) {
      throw new APIError("Audio file is required", 400)
    }

    const { model } = req.body
    const userAddress = req.user?.walletAddress

    // Upload audio file to temporary storage or process directly
    const result = await aiGateway.routeRequest(
      "/v1/audio/transcriptions",
      model,
      {
        file: req.file.buffer,
        filename: req.file.originalname,
      },
      userAddress,
    )

    res.json(result)
  } catch (error) {
    next(error)
  }
})

// Get Available Models
router.get("/v1/models", async (req, res, next) => {
  try {
    const models = await aiGateway.getAvailableModels()
    res.json({
      object: "list",
      data: models,
    })
  } catch (error) {
    next(error)
  }
})

// Health Check
router.get("/health", async (req, res) => {
  try {
    const models = await aiGateway.getAvailableModels()
    const totalModels = Object.values(models).reduce((sum, arr) => sum + arr.length, 0)

    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        localai: models.text.some((m) => m.provider === "localai"),
        ollama: models.text.some((m) => m.provider === "ollama"),
        xnodes: models.text.some((m) => m.provider === "xnodes"),
      },
      totalModels,
    })
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      error: error.message,
    })
  }
})

export default router
