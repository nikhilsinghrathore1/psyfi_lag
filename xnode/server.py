from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import asyncio
import httpx
import json
import logging
import os
from datetime import datetime
import uvicorn

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Alx Xnode Server", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class CompletionRequest(BaseModel):
    model: str
    prompt: str
    max_tokens: Optional[int] = 500
    temperature: Optional[float] = 0.7
    top_p: Optional[float] = 1.0
    stream: Optional[bool] = False

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatCompletionRequest(BaseModel):
    model: str
    messages: List[ChatMessage]
    max_tokens: Optional[int] = 500
    temperature: Optional[float] = 0.7
    stream: Optional[bool] = False

class ImageGenerationRequest(BaseModel):
    model: str
    prompt: str
    size: Optional[str] = "1024x1024"
    n: Optional[int] = 1

class TTSRequest(BaseModel):
    model: str
    text: str
    voice: Optional[str] = "default"

class NodeInfo(BaseModel):
    id: str
    url: str
    models: List[str]
    reputation: Optional[float] = 0.0
    latency: Optional[float] = 0.0
    status: Optional[str] = "online"

class DiscoveryResponse(BaseModel):
    nodes: List[NodeInfo]

# Global state
node_registry: Dict[str, NodeInfo] = {}
model_capabilities = {
    "llama-2-7b-chat": {"type": "text", "provider": "ollama"},
    "mistral-7b": {"type": "text", "provider": "ollama"},
    "stable-diffusion-xl": {"type": "image", "provider": "diffusers"},
    "whisper-large": {"type": "audio", "provider": "whisper"},
    "bark-tts": {"type": "audio", "provider": "bark"}
}

@app.on_startup
async def startup_event():
    """Initialize the Xnode server"""
    logger.info("Starting Alx Xnode Server...")
    
    # Register this node in the network
    node_id = os.getenv("NODE_ID", f"xnode-{datetime.now().timestamp()}")
    node_url = os.getenv("NODE_URL", "http://localhost:9000")
    
    node_info = NodeInfo(
        id=node_id,
        url=node_url,
        models=list(model_capabilities.keys()),
        reputation=1.0,
        latency=50.0,
        status="online"
    )
    
    node_registry[node_id] = node_info
    logger.info(f"Node {node_id} registered with {len(model_capabilities)} models")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "models_available": len(model_capabilities),
        "node_id": list(node_registry.keys())[0] if node_registry else None
    }

@app.get("/discover")
async def discover_nodes(model: Optional[str] = None):
    """Discover available nodes for a specific model"""
    available_nodes = []
    
    for node_id, node_info in node_registry.items():
        if model is None or model in node_info.models:
            available_nodes.append(node_info)
    
    return DiscoveryResponse(nodes=available_nodes)

@app.get("/models")
async def get_models():
    """Get available models on this node"""
    models = []
    for model_id, capabilities in model_capabilities.items():
        models.append({
            "id": model_id,
            "name": model_id,
            "type": capabilities["type"],
            "provider": capabilities["provider"]
        })
    
    return {"models": models}

@app.post("/v1/completions")
async def create_completion(request: CompletionRequest):
    """Text completion endpoint"""
    try:
        if request.model not in model_capabilities:
            raise HTTPException(status_code=404, detail=f"Model {request.model} not found")
        
        # Simulate AI inference (replace with actual model calls)
        await asyncio.sleep(1)  # Simulate processing time
        
        response_text = f"This is a simulated response from {request.model} for prompt: '{request.prompt[:50]}...'"
        
        return {
            "id": f"cmpl-{datetime.now().timestamp()}",
            "object": "text_completion",
            "model": request.model,
            "choices": [{
                "text": response_text,
                "index": 0,
                "finish_reason": "stop"
            }],
            "usage": {
                "prompt_tokens": len(request.prompt.split()),
                "completion_tokens": len(response_text.split()),
                "total_tokens": len(request.prompt.split()) + len(response_text.split())
            }
        }
    
    except Exception as e:
        logger.error(f"Completion error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/v1/chat/completions")
async def create_chat_completion(request: ChatCompletionRequest):
    """Chat completion endpoint"""
    try:
        if request.model not in model_capabilities:
            raise HTTPException(status_code=404, detail=f"Model {request.model} not found")
        
        # Get the last user message
        last_message = request.messages[-1] if request.messages else None
        if not last_message:
            raise HTTPException(status_code=400, detail="No messages provided")
        
        # Simulate AI inference
        await asyncio.sleep(1)
        
        response_text = f"This is a simulated chat response from {request.model} to: '{last_message.content[:50]}...'"
        
        return {
            "id": f"chatcmpl-{datetime.now().timestamp()}",
            "object": "chat.completion",
            "model": request.model,
            "choices": [{
                "index": 0,
                "message": {
                    "role": "assistant",
                    "content": response_text
                },
                "finish_reason": "stop"
            }],
            "usage": {
                "prompt_tokens": sum(len(msg.content.split()) for msg in request.messages),
                "completion_tokens": len(response_text.split()),
                "total_tokens": sum(len(msg.content.split()) for msg in request.messages) + len(response_text.split())
            }
        }
    
    except Exception as e:
        logger.error(f"Chat completion error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/v1/images/generations")
async def create_image(request: ImageGenerationRequest):
    """Image generation endpoint"""
    try:
        if request.model not in model_capabilities:
            raise HTTPException(status_code=404, detail=f"Model {request.model} not found")
        
        if model_capabilities[request.model]["type"] != "image":
            raise HTTPException(status_code=400, detail=f"Model {request.model} is not an image generation model")
        
        # Simulate image generation
        await asyncio.sleep(3)  # Image generation takes longer
        
        # Return placeholder image URL (in production, this would be actual generated images)
        image_url = f"https://picsum.photos/{request.size.replace('x', '/')}?random={datetime.now().timestamp()}"
        
        return {
            "id": f"imggen-{datetime.now().timestamp()}",
            "object": "image_generation",
            "data": [{
                "url": image_url
            }] * request.n
        }
    
    except Exception as e:
        logger.error(f"Image generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/v1/audio/speech")
async def create_speech(request: TTSRequest):
    """Text-to-speech endpoint"""
    try:
        if request.model not in model_capabilities:
            raise HTTPException(status_code=404, detail=f"Model {request.model} not found")
        
        # Simulate TTS processing
        await asyncio.sleep(2)
        
        # Return placeholder audio URL (in production, this would be actual generated audio)
        audio_url = f"https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
        
        return {
            "url": audio_url
        }
    
    except Exception as e:
        logger.error(f"TTS error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/v1/audio/transcriptions")
async def create_transcription(file: bytes, model: str):
    """Speech-to-text endpoint"""
    try:
        if model not in model_capabilities:
            raise HTTPException(status_code=404, detail=f"Model {model} not found")
        
        # Simulate STT processing
        await asyncio.sleep(2)
        
        # Return placeholder transcription (in production, this would be actual transcription)
        transcription = "This is a simulated transcription of the uploaded audio file."
        
        return {
            "text": transcription
        }
    
    except Exception as e:
        logger.error(f"STT error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=9000,
        reload=True,
        log_level="info"
    )
