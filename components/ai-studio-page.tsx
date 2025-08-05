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
import { useApp } from "@/components/app-provider"
import { useWeb3 } from "@/components/web3-provider"
import {
  Sparkles,
  Send,
  Download,
  Share,
  Settings,
  Zap,
  Code,
  ImageIcon,
  FileText,
  Music,
  Video,
  Upload,
  Mic,
  Camera,
  Loader2,
  Copy,
  Heart,
} from "lucide-react"

interface ChatMessage {
  id: string
  role: "user" | "ai"
  content: string
  timestamp: Date
  modelUsed?: string
  type?: "text" | "image" | "code" | "audio"
}

export function AIStudioPage() {
  const { aiModels, generateAIResponse, mintNFT } = useApp()
  const { isConnected } = useWeb3()

  const [selectedModel, setSelectedModel] = useState("")
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])
  const [temperature, setTemperature] = useState([0.7])
  const [maxTokens, setMaxTokens] = useState([1000])
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [inputType, setInputType] = useState<"text" | "image" | "audio">("text")

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatHistory])

  const handleGenerate = async () => {
    if (!prompt.trim() || !selectedModel || !isConnected) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: prompt,
      timestamp: new Date(),
    }

    setChatHistory((prev) => [...prev, userMessage])
    setIsGenerating(true)
    setPrompt("")

    try {
      const response = await generateAIResponse(prompt, selectedModel)
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: response,
        timestamp: new Date(),
        modelUsed: selectedModel,
        type: aiModels.find((m) => m.id === selectedModel)?.type || "text",
      }
      setChatHistory((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("Generation failed:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleMintNFT = async (content: string) => {
    try {
      await mintNFT(content, "output")
    } catch (error) {
      console.error("Minting failed:", error)
    }
  }

  const handleFileUpload = () => {
    fileInputRef.current?.click()
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const selectedModelData = aiModels.find((m) => m.id === selectedModel)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">AI Studio</h1>
          <p className="text-muted-foreground">Create with uncensored, decentralized AI models</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => setShowAdvanced(!showAdvanced)}>
            <Settings className="h-4 w-4 mr-2" />
            {showAdvanced ? "Hide" : "Show"} Advanced
          </Button>
          <Button className="gradient-bg">
            <Zap className="h-4 w-4 mr-2" />
            Upgrade Plan
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Model Selection & Settings */}
        <div className="lg:col-span-1 space-y-6">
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
                    {aiModels.map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        <div className="flex items-center space-x-2">
                          {model.type === "text" && <FileText className="h-4 w-4" />}
                          {model.type === "image" && <ImageIcon className="h-4 w-4" />}
                          {model.type === "audio" && <Music className="h-4 w-4" />}
                          {model.type === "code" && <Code className="h-4 w-4" />}
                          {model.type === "video" && <Video className="h-4 w-4" />}
                          <div>
                            <div className="font-medium">{model.name}</div>
                            <div className="text-xs text-muted-foreground">{model.price}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedModelData && (
                <div className="p-3 bg-muted/20 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{selectedModelData.type}</Badge>
                    <Badge variant="outline" className="text-primary">
                      Decentralized
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{selectedModelData.description}</p>
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="text-muted-foreground">Rating:</span>
                    <div className="flex items-center">
                      <Sparkles className="h-3 w-3 text-yellow-400 mr-1" />
                      <span>{selectedModelData.rating}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Advanced Settings */}
          {showAdvanced && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Advanced Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
                  <p className="text-xs text-muted-foreground mt-1">Controls randomness in responses</p>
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
                  <p className="text-xs text-muted-foreground mt-1">Maximum response length</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Input Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Input Type</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={inputType === "text" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setInputType("text")}
                  className="flex flex-col h-16"
                >
                  <FileText className="h-4 w-4 mb-1" />
                  <span className="text-xs">Text</span>
                </Button>
                <Button
                  variant={inputType === "image" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setInputType("image")}
                  className="flex flex-col h-16"
                >
                  <ImageIcon className="h-4 w-4 mb-1" />
                  <span className="text-xs">Image</span>
                </Button>
                <Button
                  variant={inputType === "audio" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setInputType("audio")}
                  className="flex flex-col h-16"
                >
                  <Music className="h-4 w-4 mb-1" />
                  <span className="text-xs">Audio</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-3">
          <Card className="h-[calc(100vh-200px)] flex flex-col">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Code className="h-5 w-5" />
                  <span>AI Chat Interface</span>
                </CardTitle>
                {selectedModelData && <Badge variant="secondary">Using {selectedModelData.name}</Badge>}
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
                        <p className="text-lg font-medium mb-2">Start a conversation with AI</p>
                        <p className="text-sm">Your prompts and responses are private and uncensored</p>
                      </div>
                    </div>
                  ) : (
                    chatHistory.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"} rounded-lg p-4 space-y-2`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              {message.role === "ai" && (
                                <div className="h-6 w-6 bg-primary/10 rounded-full flex items-center justify-center">
                                  <Sparkles className="h-3 w-3 text-primary" />
                                </div>
                              )}
                              <span className="text-sm font-medium">
                                {message.role === "user" ? "You" : selectedModelData?.name || "AI"}
                              </span>
                              {message.modelUsed && (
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
                                onClick={() => copyToClipboard(message.content)}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                              {message.role === "ai" && (
                                <>
                                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                    <Heart className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0"
                                    onClick={() => handleMintNFT(message.content)}
                                  >
                                    <Sparkles className="h-3 w-3" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="text-sm whitespace-pre-wrap">{message.content}</div>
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
                          <span className="text-sm">AI is generating response...</span>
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
                  {inputType === "image" && (
                    <div className="flex items-center space-x-2 p-3 bg-muted/20 rounded-lg">
                      <Camera className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Image input mode</span>
                      <Button variant="outline" size="sm" onClick={handleFileUpload}>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Image
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          // Handle file upload
                          console.log("File uploaded:", e.target.files?.[0])
                        }}
                      />
                    </div>
                  )}

                  {inputType === "audio" && (
                    <div className="flex items-center space-x-2 p-3 bg-muted/20 rounded-lg">
                      <Mic className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Audio input mode</span>
                      <Button variant="outline" size="sm">
                        <Mic className="h-4 w-4 mr-2" />
                        Record Audio
                      </Button>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Textarea
                      placeholder={`Enter your ${inputType} prompt...`}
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
                      {selectedModelData && <span>Cost: {selectedModelData.price}</span>}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export Chat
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

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
              <Code className="h-6 w-6" />
              <span className="text-sm">Code Generation</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
              <ImageIcon className="h-6 w-6" />
              <span className="text-sm">Image Creation</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
              <FileText className="h-6 w-6" />
              <span className="text-sm">Text Analysis</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
              <Music className="h-6 w-6" />
              <span className="text-sm">Audio Processing</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
