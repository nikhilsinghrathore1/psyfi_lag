import { ethers } from "ethers"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"
import { DatabaseService } from "./database.js"

// Smart contract ABIs (simplified - you'll need the full ABIs)
const ALX_MODEL_NFT_ABI = [
  "event ModelMinted(uint256 indexed tokenId, address indexed creator, string metadataURI)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function balanceOf(address owner) view returns (uint256)",
]

const ALX_MARKETPLACE_ABI = [
  "event ModelListed(uint256 indexed tokenId, address indexed seller, uint256 price, uint8 listingType)",
  "event ModelSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price)",
  "event ModelRented(uint256 indexed tokenId, address indexed renter, uint256 duration, uint256 price)",
  "function checkAccess(uint256 tokenId, address user) view returns (bool)",
  "function getListingInfo(uint256 tokenId) view returns (tuple(address seller, uint256 price, uint8 listingType, bool isActive))",
]

const ALX_TOKEN_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
]

export class BlockchainService {
  constructor() {
    this.provider = null
    this.contracts = {}
    this.dbService = new DatabaseService()
    this.eventListeners = new Map()
  }

  async initialize() {
    try {
      // Initialize provider
      const rpcUrl = config.NODE_ENV === "production" ? config.POLYGON_RPC_URL : config.POLYGON_TESTNET_RPC_URL

      this.provider = new ethers.JsonRpcProvider(rpcUrl)

      // Test connection
      const network = await this.provider.getNetwork()
      logger.info(`Connected to blockchain network: ${network.name} (${network.chainId})`)

      // Initialize contracts
      await this.initializeContracts()

      // Start event listeners
      await this.startEventListeners()

      logger.info("Blockchain service initialized successfully")
    } catch (error) {
      logger.error("Failed to initialize blockchain service:", error)
      throw error
    }
  }

  async initializeContracts() {
    if (config.ALX_MODEL_NFT_ADDRESS) {
      this.contracts.modelNFT = new ethers.Contract(config.ALX_MODEL_NFT_ADDRESS, ALX_MODEL_NFT_ABI, this.provider)
    }

    if (config.ALX_MARKETPLACE_ADDRESS) {
      this.contracts.marketplace = new ethers.Contract(
        config.ALX_MARKETPLACE_ADDRESS,
        ALX_MARKETPLACE_ABI,
        this.provider,
      )
    }

    if (config.ALX_TOKEN_ADDRESS) {
      this.contracts.token = new ethers.Contract(config.ALX_TOKEN_ADDRESS, ALX_TOKEN_ABI, this.provider)
    }

    logger.info("Smart contracts initialized")
  }

  async startEventListeners() {
    if (!this.contracts.modelNFT || !this.contracts.marketplace) {
      logger.warn("Contracts not initialized, skipping event listeners")
      return
    }

    // Listen to ModelMinted events
    this.contracts.modelNFT.on("ModelMinted", async (tokenId, creator, metadataURI, event) => {
      try {
        await this.handleModelMinted(tokenId.toString(), creator, metadataURI, event)
      } catch (error) {
        logger.error("Error handling ModelMinted event:", error)
      }
    })

    // Listen to Transfer events
    this.contracts.modelNFT.on("Transfer", async (from, to, tokenId, event) => {
      try {
        await this.handleTransfer(from, to, tokenId.toString(), event)
      } catch (error) {
        logger.error("Error handling Transfer event:", error)
      }
    })

    // Listen to ModelListed events
    this.contracts.marketplace.on("ModelListed", async (tokenId, seller, price, listingType, event) => {
      try {
        await this.handleModelListed(tokenId.toString(), seller, price.toString(), listingType, event)
      } catch (error) {
        logger.error("Error handling ModelListed event:", error)
      }
    })

    // Listen to ModelSold events
    this.contracts.marketplace.on("ModelSold", async (tokenId, seller, buyer, price, event) => {
      try {
        await this.handleModelSold(tokenId.toString(), seller, buyer, price.toString(), event)
      } catch (error) {
        logger.error("Error handling ModelSold event:", error)
      }
    })

    logger.info("Event listeners started")
  }

  async handleModelMinted(tokenId, creator, metadataURI, event) {
    logger.info(`ModelMinted event: tokenId=${tokenId}, creator=${creator}`)

    try {
      // Fetch metadata from IPFS
      const metadata = await this.fetchMetadata(metadataURI)

      // Create model record in database
      const Model = this.dbService.getModel("Model")
      await Model.create({
        tokenId,
        name: metadata.name || `Model #${tokenId}`,
        description: metadata.description || "",
        image: metadata.image || "",
        creatorAddress: creator.toLowerCase(),
        modelWeightsIpfsHash: metadata.modelWeights || "",
        inferenceRequirements: metadata.inferenceRequirements || {},
        category: metadata.category || "uncategorized",
        tags: metadata.tags || [],
      })

      // Record transaction
      await this.recordTransaction({
        txHash: event.transactionHash,
        tokenId,
        toAddress: creator.toLowerCase(),
        transactionType: "mint",
        blockNumber: event.blockNumber,
      })

      logger.info(`Model ${tokenId} created in database`)
    } catch (error) {
      logger.error(`Error processing ModelMinted event for token ${tokenId}:`, error)
    }
  }

  async handleTransfer(from, to, tokenId, event) {
    logger.info(`Transfer event: from=${from}, to=${to}, tokenId=${tokenId}`)

    try {
      // Skip mint transactions (from zero address)
      if (from === ethers.ZeroAddress) {
        return
      }

      // Record transaction
      await this.recordTransaction({
        txHash: event.transactionHash,
        tokenId,
        fromAddress: from.toLowerCase(),
        toAddress: to.toLowerCase(),
        transactionType: "transfer",
        blockNumber: event.blockNumber,
      })

      logger.info(`Transfer recorded for token ${tokenId}`)
    } catch (error) {
      logger.error(`Error processing Transfer event for token ${tokenId}:`, error)
    }
  }

  async handleModelListed(tokenId, seller, price, listingType, event) {
    logger.info(`ModelListed event: tokenId=${tokenId}, seller=${seller}, price=${price}`)

    try {
      const Model = this.dbService.getModel("Model")
      const Listing = this.dbService.getModel("Listing")

      // Update model listing status
      await Model.update(
        {
          isListed: true,
          currentPrice: ethers.formatEther(price),
        },
        { where: { tokenId } },
      )

      // Create listing record
      const listingTypeMap = ["sale", "rental_hourly", "rental_daily"]
      await Listing.create({
        tokenId,
        sellerAddress: seller.toLowerCase(),
        price: ethers.formatEther(price),
        listingType: listingTypeMap[listingType] || "sale",
        isActive: true,
      })

      logger.info(`Listing created for token ${tokenId}`)
    } catch (error) {
      logger.error(`Error processing ModelListed event for token ${tokenId}:`, error)
    }
  }

  async handleModelSold(tokenId, seller, buyer, price, event) {
    logger.info(`ModelSold event: tokenId=${tokenId}, seller=${seller}, buyer=${buyer}, price=${price}`)

    try {
      const Model = this.dbService.getModel("Model")
      const Listing = this.dbService.getModel("Listing")
      const User = this.dbService.getModel("User")

      // Update model listing status
      await Model.update({ isListed: false }, { where: { tokenId } })

      // Deactivate listing
      await Listing.update({ isActive: false }, { where: { tokenId, sellerAddress: seller.toLowerCase() } })

      // Update seller stats
      await User.increment(
        {
          totalEarnings: ethers.formatEther(price),
          totalSales: 1,
        },
        { where: { walletAddress: seller.toLowerCase() } },
      )

      // Record transaction
      await this.recordTransaction({
        txHash: event.transactionHash,
        tokenId,
        fromAddress: seller.toLowerCase(),
        toAddress: buyer.toLowerCase(),
        transactionType: "sale",
        amount: ethers.formatEther(price),
        blockNumber: event.blockNumber,
      })

      logger.info(`Sale recorded for token ${tokenId}`)
    } catch (error) {
      logger.error(`Error processing ModelSold event for token ${tokenId}:`, error)
    }
  }

  async recordTransaction(transactionData) {
    const Transaction = this.dbService.getModel("Transaction")

    try {
      await Transaction.create({
        ...transactionData,
        status: "confirmed",
      })
    } catch (error) {
      if (error.name === "SequelizeUniqueConstraintError") {
        // Transaction already exists, update status
        await Transaction.update({ status: "confirmed" }, { where: { txHash: transactionData.txHash } })
      } else {
        throw error
      }
    }
  }

  async fetchMetadata(metadataURI) {
    try {
      // Handle IPFS URIs
      if (metadataURI.startsWith("ipfs://")) {
        const ipfsHash = metadataURI.replace("ipfs://", "")
        const response = await fetch(`${config.IPFS_GATEWAY}${ipfsHash}`)
        return await response.json()
      }

      // Handle HTTP URIs
      const response = await fetch(metadataURI)
      return await response.json()
    } catch (error) {
      logger.error("Error fetching metadata:", error)
      return {}
    }
  }

  async checkModelAccess(tokenId, userAddress) {
    try {
      if (!this.contracts.marketplace) {
        return false
      }

      return await this.contracts.marketplace.checkAccess(tokenId, userAddress)
    } catch (error) {
      logger.error("Error checking model access:", error)
      return false
    }
  }

  async getTokenOwner(tokenId) {
    try {
      if (!this.contracts.modelNFT) {
        return null
      }

      return await this.contracts.modelNFT.ownerOf(tokenId)
    } catch (error) {
      logger.error("Error getting token owner:", error)
      return null
    }
  }

  async getALXBalance(userAddress) {
    try {
      if (!this.contracts.token) {
        return "0"
      }

      const balance = await this.contracts.token.balanceOf(userAddress)
      return ethers.formatEther(balance)
    } catch (error) {
      logger.error("Error getting ALX balance:", error)
      return "0"
    }
  }

  async disconnect() {
    // Remove all event listeners
    if (this.contracts.modelNFT) {
      this.contracts.modelNFT.removeAllListeners()
    }
    if (this.contracts.marketplace) {
      this.contracts.marketplace.removeAllListeners()
    }

    logger.info("Blockchain service disconnected")
  }
}
