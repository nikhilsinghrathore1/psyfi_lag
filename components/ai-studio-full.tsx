"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sparkles, Send, Download, Share, Settings, Zap, Code, ImageIcon, FileText, Music } from "lucide-react"

const aiModels = [
  { id: "gpt-4", name: "GPT-4 Turbo", type: "text", price: "0.01 ALX/token" },
  { id: "claude-3", name: "Claude 3 Opus", type: "text", price: "0.015 ALX/token" },
  { id: "dall-e-3", name: "DALL-E 3", type: "image", price: "0.5 ALX/image" },
  { id: "stable-diffusion", name: "Stable Diffusion XL", type: "image", price: "0.2 ALX/image" },
  { id: "whisper", name: "Whisper Large", type: "audio", price: "0.1 ALX/minute" },
]

export function AIStudioFull() {
  const [selectedModel, setSelectedModel] = useState("")
  const [prompt, setPrompt] = useState("")
  const [response, setResponse] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "ai"; content: string }>>([])

  const handleGenerate = async () => {
    if (!prompt.trim() || !selectedModel) return

    setIsGenerating(true)
    const newMessage = { role: "user" as const, content: prompt }
    setChatHistory((prev) => [...prev, newMessage])

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = `This is a response from ${aiModels.find((m) => m.id === selectedModel)?.name}. In production, this would connect to your decentralized AI models via OpenxAI Xnodes.`
      setChatHistory((prev) => [...prev, { role: "ai", content: aiResponse }])
      setResponse(aiResponse)
      setPrompt("")
      setIsGenerating(false)
    }, 2000)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Studio</h1>
          <p className="text-muted-foreground">Create with uncensored AI models</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button className="gradient-bg">
            <Zap className="h-4 w-4 mr-2" />
            Upgrade
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model Selection & Controls */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Model Selection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Choose AI Model</label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  {aiModels.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      <div className="flex items-center space-x-2">
                        {model.type === "text" && <FileText className="h-4 w-4" />}
                        {model.type === "image" && <ImageIcon className="h-4 w-4" />}
                        {model.type === "audio" && <Music className="h-4 w-4" />}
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

            {selectedModel && (
              <div className="p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary">{aiModels.find((m) => m.id === selectedModel)?.type}</Badge>
                  <Badge variant="outline" className="text-primary">
                    Decentralized
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">Running on OpenxAI Xnodes - Censorship resistant</p>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="font-medium text-sm">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" />
                  Export
                </Button>
                <Button variant="outline" size="sm">
                  <Share className="h-4 w-4 mr-1" />
                  Share
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chat Interface */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Code className="h-5 w-5" />
              <span>AI Chat Interface</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="chat" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="chat">Chat</TabsTrigger>
                <TabsTrigger value="playground">Playground</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>

              <TabsContent value="chat" className="space-y-4">
                {/* Chat History */}
                <div className="h-96 overflow-y-auto border rounded-lg p-4 space-y-4 bg-muted/5">
                  {chatHistory.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <div className="text-center">
                        <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Start a conversation with AI</p>
                        <p className="text-sm">Your prompts and responses are private and uncensored</p>
                      </div>
                    </div>
                  ) : (
                    chatHistory.map((message, index) => (
                      <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[80%] p-3 rounded-lg ${
                            message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                  {isGenerating && (
                    <div className="flex justify-start">
                      <div className="bg-muted p-3 rounded-lg">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                          <div
                            className="w-2 h-2 bg-primary rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-primary rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="flex space-x-2">
                  <Textarea
                    placeholder="Enter your prompt..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="flex-1 min-h-[60px]"
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleGenerate()
                      }
                    }}
                  />
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim() || !selectedModel}
                    className="gradient-bg self-end"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                {response && (
                  <div className="flex justify-end">
                    <Button size="sm" className="gradient-bg">
                      <Sparkles className="h-4 w-4 mr-2" />
                      Mint Response as NFT
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="playground">
                <div className="text-center py-12 text-muted-foreground">
                  <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Advanced playground features coming soon</p>
                </div>
              </TabsContent>

              <TabsContent value="history">
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Chat history will appear here</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
