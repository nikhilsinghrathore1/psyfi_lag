import { DatabaseService } from "../src/services/database.js"
import { logger } from "../src/utils/logger.js"

async function seedDatabase() {
  const dbService = new DatabaseService()

  try {
    await dbService.initialize()

    const User = dbService.getModel("User")
    const Model = dbService.getModel("Model")

    // Create sample users
    const sampleUsers = [
      {
        walletAddress: "0x1234567890123456789012345678901234567890",
        username: "alice_creator",
        email: "alice@example.com",
        bio: "AI researcher and model creator",
        isVerified: true,
        totalEarnings: 15.5,
        totalSales: 12,
        reputation: 850,
      },
      {
        walletAddress: "0x0987654321098765432109876543210987654321",
        username: "bob_developer",
        email: "bob@example.com",
        bio: "Full-stack developer building AI applications",
        isVerified: false,
        totalEarnings: 8.2,
        totalSales: 7,
        reputation: 420,
      },
    ]

    for (const userData of sampleUsers) {
      await User.findOrCreate({
        where: { walletAddress: userData.walletAddress },
        defaults: userData,
      })
    }

    // Create sample models
    const sampleModels = [
      {
        tokenId: "1",
        name: "GPT-4 Fine-tuned for Code",
        description: "A specialized version of GPT-4 fine-tuned for code generation and debugging",
        image: "QmSampleHash1",
        creatorAddress: "0x1234567890123456789012345678901234567890",
        modelWeightsIpfsHash: "QmModelWeights1",
        inferenceRequirements: {
          gpu: true,
          memory: "8GB",
          framework: "pytorch",
        },
        isListed: true,
        currentPrice: 2.5,
        category: "Code Generation",
        tags: ["gpt-4", "code", "programming"],
        rating: 4.8,
        usageCount: 156,
      },
      {
        tokenId: "2",
        name: "Stable Diffusion XL Custom",
        description: "Custom trained Stable Diffusion model for artistic image generation",
        image: "QmSampleHash2",
        creatorAddress: "0x0987654321098765432109876543210987654321",
        modelWeightsIpfsHash: "QmModelWeights2",
        inferenceRequirements: {
          gpu: true,
          memory: "12GB",
          framework: "diffusers",
        },
        isListed: true,
        currentPrice: 1.8,
        category: "Image Generation",
        tags: ["stable-diffusion", "art", "images"],
        rating: 4.6,
        usageCount: 89,
      },
    ]

    for (const modelData of sampleModels) {
      await Model.findOrCreate({
        where: { tokenId: modelData.tokenId },
        defaults: modelData,
      })
    }

    logger.info("Database seeded successfully")
    await dbService.close()
  } catch (error) {
    logger.error("Seeding failed:", error)
    process.exit(1)
  }
}

seedDatabase()
