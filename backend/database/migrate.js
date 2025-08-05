import { DatabaseService } from "../src/services/database.js"
import { logger } from "../src/utils/logger.js"

async function runMigrations() {
  const dbService = new DatabaseService()

  try {
    await dbService.initialize()

    // Force sync in development (be careful in production)
    if (process.env.NODE_ENV === "development") {
      await dbService.sequelize.sync({ force: false, alter: true })
      logger.info("Database migrations completed successfully")
    } else {
      // In production, use proper migrations
      logger.info("Production migrations should be handled separately")
    }

    await dbService.close()
  } catch (error) {
    logger.error("Migration failed:", error)
    process.exit(1)
  }
}

runMigrations()
