import axios from "axios"
import FormData from "form-data"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"
import { APIError } from "../middleware/errorHandler.js"

export class IPFSService {
  constructor() {
    this.pinataApiKey = config.PINATA_API_KEY
    this.pinataSecretKey = config.PINATA_SECRET_KEY
    this.gateway = config.IPFS_GATEWAY
  }

  async uploadFile(fileBuffer, filename, metadata = {}) {
    try {
      const formData = new FormData()
      formData.append("file", fileBuffer, filename)

      const pinataMetadata = JSON.stringify({
        name: filename,
        keyvalues: {
          ...metadata,
          uploadedAt: new Date().toISOString(),
        },
      })
      formData.append("pinataMetadata", pinataMetadata)

      const pinataOptions = JSON.stringify({
        cidVersion: 1,
      })
      formData.append("pinataOptions", pinataOptions)

      const response = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
        headers: {
          ...formData.getHeaders(),
          pinata_api_key: this.pinataApiKey,
          pinata_secret_api_key: this.pinataSecretKey,
        },
        maxContentLength: Number.POSITIVE_INFINITY,
        maxBodyLength: Number.POSITIVE_INFINITY,
      })

      const ipfsHash = response.data.IpfsHash
      const gatewayUrl = `${this.gateway}${ipfsHash}`

      logger.info(`File uploaded to IPFS: ${ipfsHash}`)

      return {
        ipfsHash,
        gatewayUrl,
        size: response.data.PinSize,
      }
    } catch (error) {
      logger.error("IPFS upload error:", error.response?.data || error.message)
      throw new APIError("Failed to upload file to IPFS", 500)
    }
  }

  async uploadJSON(jsonData, filename = "metadata.json") {
    try {
      const jsonString = JSON.stringify(jsonData, null, 2)
      const buffer = Buffer.from(jsonString, "utf8")

      return await this.uploadFile(buffer, filename, {
        type: "json",
        contentType: "application/json",
      })
    } catch (error) {
      logger.error("IPFS JSON upload error:", error)
      throw new APIError("Failed to upload JSON to IPFS", 500)
    }
  }

  async pinByHash(ipfsHash, metadata = {}) {
    try {
      const response = await axios.post(
        "https://api.pinata.cloud/pinning/pinByHash",
        {
          hashToPin: ipfsHash,
          pinataMetadata: {
            name: metadata.name || ipfsHash,
            keyvalues: {
              ...metadata,
              pinnedAt: new Date().toISOString(),
            },
          },
        },
        {
          headers: {
            pinata_api_key: this.pinataApiKey,
            pinata_secret_api_key: this.pinataSecretKey,
          },
        },
      )

      logger.info(`Hash pinned to IPFS: ${ipfsHash}`)
      return response.data
    } catch (error) {
      logger.error("IPFS pin error:", error.response?.data || error.message)
      throw new APIError("Failed to pin hash to IPFS", 500)
    }
  }

  async unpinFile(ipfsHash) {
    try {
      await axios.delete(`https://api.pinata.cloud/pinning/unpin/${ipfsHash}`, {
        headers: {
          pinata_api_key: this.pinataApiKey,
          pinata_secret_api_key: this.pinataSecretKey,
        },
      })

      logger.info(`File unpinned from IPFS: ${ipfsHash}`)
    } catch (error) {
      logger.error("IPFS unpin error:", error.response?.data || error.message)
      throw new APIError("Failed to unpin file from IPFS", 500)
    }
  }

  async getFileInfo(ipfsHash) {
    try {
      const response = await axios.get(`https://api.pinata.cloud/data/pinList?hashContains=${ipfsHash}`, {
        headers: {
          pinata_api_key: this.pinataApiKey,
          pinata_secret_api_key: this.pinataSecretKey,
        },
      })

      return response.data.rows[0] || null
    } catch (error) {
      logger.error("IPFS file info error:", error.response?.data || error.message)
      return null
    }
  }

  async fetchFromIPFS(ipfsHash) {
    try {
      const response = await axios.get(`${this.gateway}${ipfsHash}`, {
        timeout: 10000,
      })
      return response.data
    } catch (error) {
      logger.error("IPFS fetch error:", error.message)
      throw new APIError("Failed to fetch from IPFS", 500)
    }
  }

  getGatewayUrl(ipfsHash) {
    return `${this.gateway}${ipfsHash}`
  }
}
