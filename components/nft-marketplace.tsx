"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ShoppingBag, Eye, Heart } from "lucide-react"
import Image from "next/image"

const nftModels = [
  {
    id: 1,
    name: "AI Model Outputs",
    price: "$273,000",
    image: "/placeholder.svg?height=120&width=120",
    creator: "DeepMind",
    category: "Neural Network",
  },
  {
    id: 2,
    name: "AI Model Outputs",
    price: "$243,000",
    image: "/placeholder.svg?height=120&width=120",
    creator: "OpenAI",
    category: "Image Generation",
  },
  {
    id: 3,
    name: "AI Model Outputs",
    price: "$184,000",
    image: "/placeholder.svg?height=120&width=120",
    creator: "Anthropic",
    category: "Code Generation",
  },
]

const marketplaceCategories = [
  { name: "AI Circle", icon: "🤖" },
  { name: "Rotgde", icon: "🔄" },
  { name: "Uity Fogus", icon: "🎯" },
  { name: "Thaer", icon: "⚡" },
]

export function NFTMarketplace() {
  return (
    <div className="space-y-6">
      {/* NFT Models Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>NFT Models</span>
            <Badge variant="secondary">Featured</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nftModels.map((model) => (
              <div
                key={model.id}
                className="nft-card-glow rounded-lg p-4 bg-card border border-border hover:border-primary/50 transition-all cursor-pointer group"
              >
                <div className="aspect-square rounded-lg overflow-hidden mb-3 bg-gradient-to-br from-primary/20 to-secondary/20">
                  <Image
                    src={model.image || "/placeholder.svg"}
                    alt={model.name}
                    width={120}
                    height={120}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="font-medium text-sm">{model.name}</h3>
                  <p className="text-xs text-muted-foreground">{model.creator}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">{model.price}</span>
                    <div className="flex space-x-1">
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Heart className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Marketplace Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Marketplace</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {marketplaceCategories.map((category) => (
              <Button key={category.name} variant="outline" className="justify-start h-12 text-left bg-transparent">
                <span className="mr-3 text-lg">{category.icon}</span>
                <span className="text-sm">{category.name}</span>
              </Button>
            ))}
          </div>

          <div className="mt-6 p-4 bg-muted/20 rounded-lg border">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <ShoppingBag className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-sm">NFT Collections</h4>
                <p className="text-xs text-muted-foreground">Generated AI Secrades</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
