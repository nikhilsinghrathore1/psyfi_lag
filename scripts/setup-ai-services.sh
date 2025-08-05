#!/bin/bash

echo "🚀 Setting up Alx AI Services..."

# Create necessary directories
mkdir -p models xnode/models xnode/logs docker

# Download Ollama models
echo "📥 Downloading Ollama models..."
docker run --rm -v ollama_data:/root/.ollama ollama/ollama pull llama2:7b-chat
docker run --rm -v ollama_data:/root/.ollama ollama/ollama pull mistral:7b
docker run --rm -v ollama_data:/root/.ollama ollama/ollama pull codellama:7b

# Download LocalAI models
echo "📥 Downloading LocalAI models..."
mkdir -p models
cd models

# Download Llama 2 Chat model
wget -O llama-2-7b-chat.Q4_0.gguf https://huggingface.co/TheBloke/Llama-2-7B-Chat-GGUF/resolve/main/llama-2-7b-chat.Q4_0.gguf

# Download Whisper model
wget -O whisper-large-v3.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3.bin

cd ..

# Set up Python environment for Xnode
echo "🐍 Setting up Python environment for Xnode..."
cd xnode
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..

# Build and start services
echo "🐳 Building and starting Docker services..."
docker-compose -f docker-compose.ai.yml up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Test services
echo "🧪 Testing AI services..."

# Test LocalAI
echo "Testing LocalAI..."
curl -X POST http://localhost:8080/v1/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "llama-2-7b-chat", "prompt": "Hello, how are you?", "max_tokens": 50}'

echo -e "\n"

# Test Ollama
echo "Testing Ollama..."
curl -X POST http://localhost:11434/api/generate \
  -H "Content-Type: application/json" \
  -d '{"model": "llama2:7b-chat", "prompt": "Hello, how are you?", "stream": false}'

echo -e "\n"

# Test Xnode
echo "Testing Xnode..."
curl -X POST http://localhost:9000/v1/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "llama-2-7b-chat", "prompt": "Hello, how are you?", "max_tokens": 50}'

echo -e "\n✅ AI Services setup complete!"
echo "🌐 Services available at:"
echo "  - LocalAI: http://localhost:8080"
echo "  - Ollama: http://localhost:11434"
echo "  - Xnode: http://localhost:9000"
echo "  - AI Gateway: http://localhost:5000"
echo "  - Redis: localhost:6379"
