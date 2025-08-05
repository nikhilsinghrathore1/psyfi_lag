import axios from "axios"

const AI_GATEWAY_URL = "http://localhost:5000/api/v1/ai-gateway"

async function testAIIntegration() {
  console.log("🧪 Testing Alx AI Integration...\n")

  const tests = [
    {
      name: "Text Completion (Ollama)",
      endpoint: "/v1/completions",
      data: {
        model: "llama-2-7b-chat",
        prompt: "Explain blockchain technology in simple terms.",
        max_tokens: 100,
        temperature: 0.7,
      },
    },
    {
      name: "Chat Completion (LocalAI)",
      endpoint: "/v1/chat/completions",
      data: {
        model: "llama-2-7b-chat",
        messages: [
          { role: "system", content: "You are a helpful AI assistant." },
          { role: "user", content: "What is the future of decentralized AI?" },
        ],
        max_tokens: 150,
        temperature: 0.6,
      },
    },
    {
      name: "Code Generation",
      endpoint: "/v1/code/completions",
      data: {
        model: "code-llama",
        prompt: "Write a Python function to calculate fibonacci numbers",
        max_tokens: 200,
      },
    },
    {
      name: "Image Generation",
      endpoint: "/v1/images/generations",
      data: {
        model: "stable-diffusion-xl",
        prompt: "A futuristic AI laboratory with holographic displays",
        size: "1024x1024",
      },
    },
    {
      name: "Text-to-Speech",
      endpoint: "/v1/audio/speech",
      data: {
        model: "bark-tts",
        text: "Welcome to the Alx decentralized AI platform.",
        voice: "default",
      },
    },
  ]

  for (const test of tests) {
    try {
      console.log(`🔄 Testing ${test.name}...`)
      const startTime = Date.now()

      const response = await axios.post(`${AI_GATEWAY_URL}${test.endpoint}`, test.data, {
        timeout: 60000,
        headers: {
          "Content-Type": "application/json",
        },
      })

      const duration = Date.now() - startTime
      console.log(`✅ ${test.name} - Success (${duration}ms)`)
      console.log(`   Response: ${JSON.stringify(response.data).substring(0, 100)}...\n`)
    } catch (error) {
      console.log(`❌ ${test.name} - Failed`)
      console.log(`   Error: ${error.response?.data?.message || error.message}\n`)
    }
  }

  // Test model discovery
  try {
    console.log("🔄 Testing Model Discovery...")
    const response = await axios.get(`${AI_GATEWAY_URL}/v1/models`)
    console.log(`✅ Model Discovery - Success`)
    console.log(`   Available models: ${JSON.stringify(response.data, null, 2)}\n`)
  } catch (error) {
    console.log(`❌ Model Discovery - Failed`)
    console.log(`   Error: ${error.message}\n`)
  }

  // Test health check
  try {
    console.log("🔄 Testing Health Check...")
    const response = await axios.get(`${AI_GATEWAY_URL}/health`)
    console.log(`✅ Health Check - Success`)
    console.log(`   Status: ${JSON.stringify(response.data, null, 2)}\n`)
  } catch (error) {
    console.log(`❌ Health Check - Failed`)
    console.log(`   Error: ${error.message}\n`)
  }

  console.log("🎉 AI Integration testing complete!")
}

// Run tests
testAIIntegration().catch(console.error)
