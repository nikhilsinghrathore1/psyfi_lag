import { Sequelize, DataTypes } from "sequelize"
import { config } from "../config/index.js"
import { logger } from "../utils/logger.js"

export class DatabaseService {
  constructor() {
    this.sequelize = new Sequelize(config.DATABASE_URL, {
      dialect: "postgres",
      logging: config.NODE_ENV === "development" ? (msg) => logger.debug(msg) : false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    })

    this.models = {}
    this.defineModels()
  }

  defineModels() {
    // Models table
    this.models.Model = this.sequelize.define(
      "Model",
      {
        tokenId: {
          type: DataTypes.STRING,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
        },
        image: {
          type: DataTypes.STRING,
        },
        creatorAddress: {
          type: DataTypes.STRING,
          allowNull: false,
          validate: {
            is: /^0x[a-fA-F0-9]{40}$/,
          },
        },
        modelWeightsIpfsHash: {
          type: DataTypes.STRING,
        },
        inferenceRequirements: {
          type: DataTypes.JSONB,
          defaultValue: {},
        },
        isListed: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        currentPrice: {
          type: DataTypes.DECIMAL(20, 8),
          defaultValue: 0,
        },
        rentalTerms: {
          type: DataTypes.JSONB,
          defaultValue: {},
        },
        category: {
          type: DataTypes.STRING,
        },
        tags: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          defaultValue: [],
        },
        rating: {
          type: DataTypes.DECIMAL(3, 2),
          defaultValue: 0,
        },
        usageCount: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        lastUsedAt: {
          type: DataTypes.DATE,
        },
      },
      {
        tableName: "models",
        timestamps: true,
        indexes: [
          { fields: ["creatorAddress"] },
          { fields: ["category"] },
          { fields: ["isListed"] },
          { fields: ["rating"] },
          { fields: ["createdAt"] },
        ],
      },
    )

    // Listings table
    this.models.Listing = this.sequelize.define(
      "Listing",
      {
        listingId: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        tokenId: {
          type: DataTypes.STRING,
          allowNull: false,
          references: {
            model: "models",
            key: "tokenId",
          },
        },
        sellerAddress: {
          type: DataTypes.STRING,
          allowNull: false,
          validate: {
            is: /^0x[a-fA-F0-9]{40}$/,
          },
        },
        price: {
          type: DataTypes.DECIMAL(20, 8),
          allowNull: false,
        },
        listingType: {
          type: DataTypes.ENUM("sale", "rental_hourly", "rental_daily"),
          allowNull: false,
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          defaultValue: true,
        },
        expiresAt: {
          type: DataTypes.DATE,
        },
      },
      {
        tableName: "listings",
        timestamps: true,
        indexes: [
          { fields: ["tokenId"] },
          { fields: ["sellerAddress"] },
          { fields: ["isActive"] },
          { fields: ["listingType"] },
        ],
      },
    )

    // Transactions table
    this.models.Transaction = this.sequelize.define(
      "Transaction",
      {
        transactionId: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        txHash: {
          type: DataTypes.STRING,
          unique: true,
        },
        tokenId: {
          type: DataTypes.STRING,
          references: {
            model: "models",
            key: "tokenId",
          },
        },
        fromAddress: {
          type: DataTypes.STRING,
          validate: {
            is: /^0x[a-fA-F0-9]{40}$/,
          },
        },
        toAddress: {
          type: DataTypes.STRING,
          validate: {
            is: /^0x[a-fA-F0-9]{40}$/,
          },
        },
        transactionType: {
          type: DataTypes.ENUM("mint", "sale", "rental", "transfer"),
          allowNull: false,
        },
        amount: {
          type: DataTypes.DECIMAL(20, 8),
        },
        blockNumber: {
          type: DataTypes.INTEGER,
        },
        gasUsed: {
          type: DataTypes.INTEGER,
        },
        status: {
          type: DataTypes.ENUM("pending", "confirmed", "failed"),
          defaultValue: "pending",
        },
      },
      {
        tableName: "transactions",
        timestamps: true,
        indexes: [
          { fields: ["txHash"] },
          { fields: ["tokenId"] },
          { fields: ["fromAddress"] },
          { fields: ["toAddress"] },
          { fields: ["transactionType"] },
          { fields: ["status"] },
        ],
      },
    )

    // Users table
    this.models.User = this.sequelize.define(
      "User",
      {
        walletAddress: {
          type: DataTypes.STRING,
          primaryKey: true,
          validate: {
            is: /^0x[a-fA-F0-9]{40}$/,
          },
        },
        username: {
          type: DataTypes.STRING,
          unique: true,
        },
        email: {
          type: DataTypes.STRING,
          validate: {
            isEmail: true,
          },
        },
        profileImage: {
          type: DataTypes.STRING,
        },
        bio: {
          type: DataTypes.TEXT,
        },
        website: {
          type: DataTypes.STRING,
        },
        twitter: {
          type: DataTypes.STRING,
        },
        github: {
          type: DataTypes.STRING,
        },
        isVerified: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        totalEarnings: {
          type: DataTypes.DECIMAL(20, 8),
          defaultValue: 0,
        },
        totalSales: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        reputation: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        lastActiveAt: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        tableName: "users",
        timestamps: true,
        indexes: [
          { fields: ["username"] },
          { fields: ["isVerified"] },
          { fields: ["totalEarnings"] },
          { fields: ["reputation"] },
        ],
      },
    )

    // Analytics table
    this.models.Analytics = this.sequelize.define(
      "Analytics",
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        eventType: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        userAddress: {
          type: DataTypes.STRING,
          validate: {
            is: /^0x[a-fA-F0-9]{40}$/,
          },
        },
        modelId: {
          type: DataTypes.STRING,
        },
        metadata: {
          type: DataTypes.JSONB,
          defaultValue: {},
        },
        ipAddress: {
          type: DataTypes.STRING,
        },
        userAgent: {
          type: DataTypes.STRING,
        },
      },
      {
        tableName: "analytics",
        timestamps: true,
        indexes: [
          { fields: ["eventType"] },
          { fields: ["userAddress"] },
          { fields: ["modelId"] },
          { fields: ["createdAt"] },
        ],
      },
    )

    // Define associations
    this.defineAssociations()
  }

  defineAssociations() {
    const { Model, Listing, Transaction, User, Analytics } = this.models

    // Model associations
    Model.hasMany(Listing, { foreignKey: "tokenId", as: "listings" })
    Model.hasMany(Transaction, { foreignKey: "tokenId", as: "transactions" })
    Model.belongsTo(User, { foreignKey: "creatorAddress", targetKey: "walletAddress", as: "creator" })

    // Listing associations
    Listing.belongsTo(Model, { foreignKey: "tokenId", as: "model" })
    Listing.belongsTo(User, { foreignKey: "sellerAddress", targetKey: "walletAddress", as: "seller" })

    // Transaction associations
    Transaction.belongsTo(Model, { foreignKey: "tokenId", as: "model" })
    Transaction.belongsTo(User, { foreignKey: "fromAddress", targetKey: "walletAddress", as: "fromUser" })
    Transaction.belongsTo(User, { foreignKey: "toAddress", targetKey: "walletAddress", as: "toUser" })

    // User associations
    User.hasMany(Model, { foreignKey: "creatorAddress", sourceKey: "walletAddress", as: "createdModels" })
    User.hasMany(Listing, { foreignKey: "sellerAddress", sourceKey: "walletAddress", as: "listings" })
    User.hasMany(Analytics, { foreignKey: "userAddress", sourceKey: "walletAddress", as: "analytics" })

    // Analytics associations
    Analytics.belongsTo(User, { foreignKey: "userAddress", targetKey: "walletAddress", as: "user" })
    Analytics.belongsTo(Model, { foreignKey: "modelId", as: "model" })
  }

  async initialize() {
    try {
      await this.sequelize.authenticate()
      logger.info("Database connection established successfully")

      // Sync models in development
      if (config.NODE_ENV === "development") {
        await this.sequelize.sync({ alter: true })
        logger.info("Database models synchronized")
      }
    } catch (error) {
      logger.error("Unable to connect to database:", error)
      throw error
    }
  }

  async close() {
    await this.sequelize.close()
    logger.info("Database connection closed")
  }

  getModel(modelName) {
    return this.models[modelName]
  }

  async transaction(callback) {
    return await this.sequelize.transaction(callback)
  }
}
