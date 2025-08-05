"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApp } from "@/components/app-provider"
import { useWeb3 } from "@/components/web3-provider"
import {
  Sparkles,
  Send,
  Download,
  Share,
  Zap,
  Code,
  ImageIcon,
  FileText,
  Music,
  Mic,
  Loader2,
  Copy,
  Play,
  Volume2,
  MicIcon,
  StopCircle,
} from "lucide-react"

interface AIModel {
  id: string
  name: string
  provider: "localai" | "ollama" | "xnodes"
  type: "text" | "image" | "audio" | "code"
  description?: string
}

interface ChatMessage {
  id: string
  role: "user" | "ai"
  content: string
  timestamp: Date
  modelUsed?: string
  type?: "text" | "image" | "code" | "audio"
  metadata?: any
}

export function AIStudioEnhanced() {
  const { mintNFT } = useApp()
  const { isConnected } = useWeb3()

  // State management
  const [availableModels, setAvailableModels] = useState<{
    text: AIModel[]
    image: AIModel[]
    audio: AIModel[]
    code: AIModel[]
  }>({ text: [], image: [], audio: [], code: [] })

  const [selectedModel, setSelectedModel] = useState("")
  const [activeTab, setActiveTab] = useState("text")
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])

  // AI Parameters
  const [temperature, setTemperature] = useState([0.7])
  const [maxTokens, setMaxTokens] = useState([1000])
  const [imageSize, setImageSize] = useState("1024x1024")
  const [voiceModel, setVoiceModel] = useState("default")

  // Audio states
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)

  // Load available models on component mount
  useEffect(() => {
    loadAvailableModels()
  }, [])

  const loadAvailableModels = async () => {
    try {
      const response = await fetch("/api/v1/ai-gateway/v1/models")
      const data = await response.json()
      setAvailableModels(data.data)

      // Set default model for each type
      if (data.data.text.length > 0) setSelectedModel(data.data.text[0].id)
    } catch (error) {
      console.error("Failed to load models:", error)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatHistory])

  // Text Generation
  const handleTextGeneration = async () => {
    if (!prompt.trim() || !selectedModel || !isConnected) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: prompt,
      timestamp: new Date(),
      type: "text",
    }

    setChatHistory((prev) => [...prev, userMessage])
    setIsGenerating(true)
    setPrompt("")

    try {
      const response = await fetch("/api/v1/ai-gateway/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [{ role: "user", content: prompt }],
          max_tokens: maxTokens[0],
          temperature: temperature[0],
        }),
      })

      const result = await response.json()

      if (result.choices && result.choices[0]) {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "ai",
          content: result.choices[0].message?.content || result.choices[0].text,
          timestamp: new Date(),
          modelUsed: selectedModel,
          type: "text",
        }
        setChatHistory((prev) => [...prev, aiMessage])
      }
    } catch (error) {
      console.error("Text generation failed:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  // Image Generation
  const handleImageGeneration = async () => {
    if (!prompt.trim() || !selectedModel || !isConnected) return

    setIsGenerating(true)

    try {
      const response = await fetch("/api/v1/ai-gateway/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          model: selectedModel,
          prompt: prompt,
          size: imageSize,
          n: 1,
        }),
      })

      const result = await response.json()

      if (result.data && result.data[0]) {
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          role: "ai",
          content: result.data[0].url,
          timestamp: new Date(),
          modelUsed: selectedModel,
          type: "image",
          metadata: { prompt: prompt, size: imageSize },
        }
        setChatHistory((prev) => [...prev, aiMessage])
      }
    } catch (error) {
      console.error("Image generation failed:", error)
    } finally {
      setIsGenerating(false)
      setPrompt("")
    }
  }

  // Code Generation
  const handleCodeGeneration = async () => {
    if (!prompt.trim() || !selectedModel || !isConnected) return

    setIsGenerating(true)

    try {
      const response = await fetch("/api/v1/ai-gateway/v1/code/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          model: selectedModel,
          prompt: prompt,
          max_tokens: maxTokens[0],
          temperature: temperature[0],
        }),
      })

      const result = await response.json()

      if (result.choices && result.choices[0]) {
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          role: "ai",
          content: result.choices[0].text,
          timestamp: new Date(),
          modelUsed: selectedModel,
          type: "code",
        }
        setChatHistory((prev) => [...prev, aiMessage])
      }
    } catch (error) {
      console.error("Code generation failed:", error)
    } finally {
      setIsGenerating(false)
      setPrompt("")
    }
  }

  // Text-to-Speech
  const handleTextToSpeech = async () => {
    if (!prompt.trim() || !selectedModel || !isConnected) return

    setIsGenerating(true)

    try {
      const response = await fetch("/api/v1/ai-gateway/v1/audio/speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          model: selectedModel,
          text: prompt,
          voice: voiceModel,
        }),
      })

      const result = await response.json()

      if (result.url) {
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          role: "ai",
          content: result.url,
          timestamp: new Date(),
          modelUsed: selectedModel,
          type: "audio",
          metadata: { text: prompt, voice: voiceModel },
        }
        setChatHistory((prev) => [...prev, aiMessage])
      }
    } catch (error) {
      console.error("TTS generation failed:", error)
    } finally {
      setIsGenerating(false)
      setPrompt("")
    }
  }

  // Speech-to-Text
  const handleSpeechToText = async (audioFile: File) => {
    if (!selectedModel || !isConnected) return

    setIsGenerating(true)

    try {
      const formData = new FormData()
      formData.append("file", audioFile)
      formData.append("model", selectedModel)

      const response = await fetch("/api/v1/ai-gateway/v1/audio/transcriptions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: formData,
      })

      const result = await response.json()

      if (result.text) {
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          role: "ai",
          content: result.text,
          timestamp: new Date(),
          modelUsed: selectedModel,
          type: "text",
          metadata: { transcription: true },
        }
        setChatHistory((prev) => [...prev, aiMessage])
      }
    } catch (error) {
      console.error("STT failed:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  // Audio Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      const chunks: BlobPart[] = []
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/wav" })
        setAudioBlob(blob)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error("Recording failed:", error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const playAudio = (url: string) => {
    if (audioRef.current) {
      audioRef.current.src = url.startsWith("ipfs://")
        ? url.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")
        : url
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const handleGenerate = () => {
    switch (activeTab) {
      case "text":
        handleTextGeneration()
        break
      case "image":
        handleImageGeneration()
        break
      case "code":
        handleCodeGeneration()
        break
      case "audio":
        handleTextToSpeech()
        break
    }
  }

  const getCurrentModels = () => {
    return availableModels[activeTab as keyof typeof availableModels] || []
  }

  const renderMessage = (message: ChatMessage) => {
    switch (message.type) {
      case "image":
        return (
          <div className="space-y-2">
            <img
              src={
                message.content.startsWith("ipfs://")
                  ? message.content.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")
                  : message.content
              }
              alt="Generated image"
              className="max-w-md rounded-lg"
            />
            {message.metadata?.prompt && (
              <p className="text-xs text-muted-foreground">Prompt: {message.metadata.prompt}</p>
            )}
          </div>
        )
      case "audio":
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => playAudio(message.content)}>
                <Play className="h-4 w-4 mr-2" />
                Play Audio
              </Button>
              <Volume2 className="h-4 w-4 text-muted-foreground" />
            </div>
            {message.metadata?.text && <p className="text-xs text-muted-foreground">Text: "{message.metadata.text}"</p>}
          </div>
        )
      case "code":
        return (
          <pre className="bg-muted p-3 rounded-lg overflow-x-auto text-sm">
            <code>{message.content}</code>
          </pre>
        )
      default:
        return <div className="text-sm whitespace-pre-wrap">{message.content}</div>
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Enhanced AI Studio</h1>
          <p className="text-muted-foreground">Multi-modal AI with LocalAI, Ollama & Xnodes</p>
        </div>
        <div className="flex space-x-2">
          <Badge variant="secondary">{getCurrentModels().length} models available</Badge>
          <Button className="gradient-bg">
            <Zap className="h-4 w-4 mr-2" />
            Upgrade Plan
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Model Selection & Settings */}
        <div className="lg:col-span-1 space-y-6">
          {/* AI Mode Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="text" className="flex items-center space-x-1">
                    <FileText className="h-4 w-4" />
                    <span>Text</span>
                  </TabsTrigger>
                  <TabsTrigger value="image" className="flex items-center space-x-1">
                    <ImageIcon className="h-4 w-4" />
                    <span>Image</span>
                  </TabsTrigger>
                </TabsList>
                <TabsList className="grid w-full grid-cols-2 mt-2">
                  <TabsTrigger value="code" className="flex items-center space-x-1">
                    <Code className="h-4 w-4" />
                    <span>Code</span>
                  </TabsTrigger>
                  <TabsTrigger value="audio" className="flex items-center space-x-1">
                    <Music className="h-4 w-4" />
                    <span>Audio</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Model Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Model Selection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Choose AI Model</Label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select a model" />
                  </SelectTrigger>
                  <SelectContent>
                    {getCurrentModels().map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            {model.provider}
                          </Badge>
                          <div>
                            <div className="font-medium">{model.name}</div>
                            {model.description && (
                              <div className="text-xs text-muted-foreground">{model.description}</div>
                            )}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Parameters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(activeTab === "text" || activeTab === "code") && (
                <>
                  <div>
                    <Label className="text-sm font-medium">Temperature: {temperature[0]}</Label>
                    <Slider
                      value={temperature}
                      onValueChange={setTemperature}
                      max={2}
                      min={0}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Max Tokens: {maxTokens[0]}</Label>
                    <Slider
                      value={maxTokens}
                      onValueChange={setMaxTokens}
                      max={4000}
                      min={100}
                      step={100}
                      className="mt-2"
                    />
                  </div>
                </>
              )}

              {activeTab === "image" && (
                <div>
                  <Label className="text-sm font-medium">Image Size</Label>
                  <Select value={imageSize} onValueChange={setImageSize}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="512x512">512x512</SelectItem>
                      <SelectItem value="1024x1024">1024x1024</SelectItem>
                      <SelectItem value="1024x768">1024x768</SelectItem>
                      <SelectItem value="768x1024">768x1024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {activeTab === "audio" && (
                <div>
                  <Label className="text-sm font-medium">Voice Model</Label>
                  <Select value={voiceModel} onValueChange={setVoiceModel}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Interface */}
        <div className="lg:col-span-3">
          <Card className="h-[calc(100vh-200px)] flex flex-col">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  {activeTab === "text" && <FileText className="h-5 w-5" />}
                  {activeTab === "image" && <ImageIcon className="h-5 w-5" />}
                  {activeTab === "code" && <Code className="h-5 w-5" />}
                  {activeTab === "audio" && <Music className="h-5 w-5" />}
                  <span>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Generation</span>
                </CardTitle>
                {selectedModel && (
                  <Badge variant="secondary">
                    {
                      availableModels[activeTab as keyof typeof availableModels]?.find((m) => m.id === selectedModel)
                        ?.name
                    }
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col space-y-4 p-0">
              {/* Chat Messages */}
              <ScrollArea className="flex-1 px-6">
                <div className="space-y-4 py-4">
                  {chatHistory.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <div className="text-center">
                        <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">Start creating with AI</p>
                        <p className="text-sm">Generate text, images, code, and audio with decentralized AI</p>
                      </div>
                    </div>
                  ) : (
                    chatHistory.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] ${
                            message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                          } rounded-lg p-4 space-y-2`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              {message.role === "ai" && (
                                <div className="h-6 w-6 bg-primary/10 rounded-full flex items-center justify-center">
                                  <Sparkles className="h-3 w-3 text-primary" />
                                </div>
                              )}
                              <span className="text-sm font-medium">{message.role === "user" ? "You" : "AI"}</span>
                              {message.type && (
                                <Badge variant="secondary" className="text-xs">
                                  {message.type}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => navigator.clipboard.writeText(message.content)}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                              {message.role === "ai" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => mintNFT(message.content, message.type || "text")}
                                >
                                  <Sparkles className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                          {renderMessage(message)}
                          <div className="text-xs opacity-70">{message.timestamp.toLocaleTimeString()}</div>
                        </div>
                      </div>
                    ))
                  )}

                  {isGenerating && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg p-4 max-w-[80%]">
                        <div className="flex items-center space-x-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-sm">AI is generating {activeTab}...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="flex-shrink-0 p-6 border-t">
                <div className="space-y-4">
                  {/* Audio Recording for STT */}
                  {activeTab === "audio" && (
                    <div className="flex items-center space-x-2 p-3 bg-muted/20 rounded-lg">
                      <MicIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Speech-to-Text</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={isRecording ? stopRecording : startRecording}
                        className={isRecording ? "bg-red-500 text-white" : ""}
                      >
                        {isRecording ? (
                          <>
                            <StopCircle className="h-4 w-4 mr-2" />
                            Stop Recording
                          </>
                        ) : (
                          <>
                            <Mic className="h-4 w-4 mr-2" />
                            Start Recording
                          </>
                        )}
                      </Button>
                      {audioBlob && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const file = new File([audioBlob], "recording.wav", { type: "audio/wav" })
                            handleSpeechToText(file)
                          }}
                        >
                          Transcribe
                        </Button>
                      )}
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Textarea
                      placeholder={`Enter your ${activeTab} prompt...`}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="flex-1 min-h-[80px] resize-none"
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault()
                          handleGenerate()
                        }
                      }}
                      disabled={!isConnected}
                    />
                    <div className="flex flex-col space-y-2">
                      <Button
                        onClick={handleGenerate}
                        disabled={isGenerating || !prompt.trim() || !selectedModel || !isConnected}
                        className="gradient-bg h-20"
                      >
                        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  {!isConnected && (
                    <div className="text-center p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                      <p className="text-sm text-yellow-600">Please connect your wallet to use the AI Studio</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center space-x-4">
                      <span>Press Enter to send, Shift+Enter for new line</span>
                      <span>Mode: {activeTab}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Hidden audio element for playback */}
      <audio
        ref={audioRef}
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file && file.type.startsWith("audio/")) {
            handleSpeechToText(file)
          }
        }}
      />
    </div>
  )
}
