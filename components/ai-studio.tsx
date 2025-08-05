"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Send, Sparkles, Code, X } from "lucide-react"

export function AIStudio() {
  const [prompt, setPrompt] = useState("")
  const [response, setResponse] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    setIsGenerating(true)
    // Simulate AI response
    setTimeout(() => {
      setResponse(
        `AI Response to: "${prompt}"\n\nThis is a simulated AI response. In the actual implementation, this would connect to your AI models via LocalAI/Ollama or OpenxAI Xnodes.`,
      )
      setIsGenerating(false)
    }, 2000)
  }

  const mintAsNFT = () => {
    // Implement NFT minting logic
    console.log("Minting output as NFT...")
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span>AI Studio</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col space-y-4">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">AI Chat</label>
            <div className="relative">
              <Input
                placeholder="Enter your prompt..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="pr-12"
                onKeyPress={(e) => e.key === "Enter" && handleGenerate()}
              />
              <Button
                size="sm"
                className="absolute right-1 top-1 h-8 w-8 p-0"
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Chat Display */}
          <div className="bg-muted/20 rounded-lg p-4 min-h-[120px] border">
            <div className="flex items-center space-x-2 mb-2">
              <Code className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Chat</span>
              <Badge variant="secondary" className="text-xs">
                AI/yon.and(tu)you
              </Badge>
              <Button variant="ghost" size="sm" className="ml-auto h-6 w-6 p-0">
                <X className="h-3 w-3" />
              </Button>
            </div>
            {prompt && (
              <div className="text-sm text-muted-foreground mb-2">
                <strong>You:</strong> {prompt}
              </div>
            )}
            {isGenerating && <div className="text-sm text-primary animate-pulse">AI is generating response...</div>}
          </div>

          {/* AI Response */}
          {response && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">AI Response</label>
              <div className="ai-response-glow rounded-lg p-4">
                <Textarea value={response} readOnly className="min-h-[100px] bg-transparent border-none resize-none" />
                <div className="flex justify-end mt-2">
                  <Button size="sm" onClick={mintAsNFT} className="gradient-bg">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Mint as NFT
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
