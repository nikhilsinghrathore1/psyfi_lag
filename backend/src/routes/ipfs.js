import express from "express"
import multer from "multer"
import sharp from "sharp"
import { IPFSService } from "../services/ipfs.js"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"
import { APIError } from "../middleware/errorHandler.js"

const router = express.Router()
const ipfsService = new IPFSService()

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.MAX_FILE_SIZE,
  },
  fileFilter: (req, file, cb) => {
    // Allow images, JSON, and model files
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/json",
      "application/octet-stream",
      "text/plain",
    ]

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new APIError("File type not allowed", 400), false)
    }
  },
})

// Upload file to IPFS
router.post("/upload", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new APIError("No file provided", 400)
    }

    let fileBuffer = req.file.buffer
    let filename = req.file.originalname

    // Optimize images
    if (req.file.mimetype.startsWith("image/")) {
      try {
        fileBuffer = await sharp(fileBuffer)
          .resize(1024, 1024, {
            fit: "inside",
            withoutEnlargement: true,
          })
          .jpeg({ quality: 85 })
          .toBuffer()

        filename = filename.replace(/\.[^/.]+$/, ".jpg")
      } catch (imageError) {
        logger.warn("Image optimization failed:", imageError)
        // Continue with original file
      }
    }

    // Upload to IPFS
    const result = await ipfsService.uploadFile(fileBuffer, filename, {
      uploadedBy: req.user.walletAddress,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    })

    logger.info(`File uploaded to IPFS by ${req.user.walletAddress}: ${result.ipfsHash}`)

    res.json({
      status: "success",
      ipfsHash: result.ipfsHash,
      gatewayUrl: result.gatewayUrl,
      size: result.size,
    })
  } catch (error) {
    next(error)
  }
})

// Upload JSON metadata
router.post("/upload-json", async (req, res, next) => {
  try {
    const { data, filename } = req.body

    if (!data) {
      throw new APIError("No JSON data provided", 400)
    }

    const result = await ipfsService.uploadJSON(data, filename)

    logger.info(`JSON uploaded to IPFS by ${req.user.walletAddress}: ${result.ipfsHash}`)

    res.json({
      status: "success",
      ipfsHash: result.ipfsHash,
      gatewayUrl: result.gatewayUrl,
      size: result.size,
    })
  } catch (error) {
    next(error)
  }
})

// Pin existing hash
router.post("/pin/:hash", async (req, res, next) => {
  try {
    const { hash } = req.params
    const { name, metadata } = req.body

    const result = await ipfsService.pinByHash(hash, {
      name,
      ...metadata,
      pinnedBy: req.user.walletAddress,
    })

    logger.info(`Hash pinned by ${req.user.walletAddress}: ${hash}`)

    res.json({
      status: "success",
      data: result,
    })
  } catch (error) {
    next(error)
  }
})

// Get file info
router.get("/info/:hash", async (req, res, next) => {
  try {
    const { hash } = req.params

    const info = await ipfsService.getFileInfo(hash)

    if (!info) {
      throw new APIError("File not found", 404)
    }

    res.json({
      status: "success",
      data: info,
    })
  } catch (error) {
    next(error)
  }
})

// Fetch content from IPFS
router.get("/fetch/:hash", async (req, res, next) => {
  try {
    const { hash } = req.params

    const content = await ipfsService.fetchFromIPFS(hash)

    res.json({
      status: "success",
      data: content,
    })
  } catch (error) {
    next(error)
  }
})

export default router
