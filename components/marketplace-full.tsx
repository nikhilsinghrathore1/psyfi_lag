"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Grid, List, TrendingUp, Star, Eye, Heart, ShoppingCart, Zap } from "lucide-react"
import Image from "next/image"

const featuredModels = [
  {
    id: 1,
    name: "DeepSeek Coder V3",
    description: "Advanced code generation model",
    price: "2.5 ETH",
    creator: "0x1234...5678",
    category: "Code Generation",
    image: "/placeholder.svg?height=200&width=300",
    likes: 234,
    views: 1520,
    rating: 4.8,
    isRental: false,
  },
  {
    id: 2,
    name: "ArtisticAI Pro",
    description: "Professional art generation model",
    price: "0.1 ETH/hour",
    creator: "0xabcd...efgh",
    category: "Art Generation",
    image: "/placeholder.svg?height=200&width=300",
    likes: 456,
    views: 2340,
    rating: 4.9,
    isRental: true,
  },
  {
    id: 3,
    name: "TextMaster Ultra",
    description: "Advanced text generation and analysis",
    price: "1.8 ETH",
    creator: "0x9876...5432",
    category: "Text Generation",
    image: "/placeholder.svg?height=200&width=300",
    likes: 189,
    views: 890,
    rating: 4.7,
    isRental: false,
  },
  {
    id: 4,
    name: "VoiceClone AI",
    description: "High-quality voice synthesis",
    price: "0.05 ETH/minute",
    creator: "0xfedc...ba98",
    category: "Audio Generation",
    image: "/placeholder.svg?height=200&width=300",
    likes: 312,
    views: 1680,
    rating: 4.6,
    isRental: true,
  },
]

const categories = [
  "All Categories",
  "Code Generation",
  "Art Generation",
  "Text Generation",
  "Audio Generation",
  "Image Processing",
  "Data Analysis",
]

export function MarketplaceFull() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All Categories")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = useState("trending")

  const filteredModels = featuredModels.filter((model) => {
    const matchesSearch =
      model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "All Categories" || model.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">NFT Marketplace</h1>
          <p className="text-muted-foreground">Discover and trade AI models as NFTs</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          <Button className="gradient-bg">
            <Zap className="h-4 w-4 mr-2" />
            List Your Model
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search AI models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="trending">Trending</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex border rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Marketplace Tabs */}
      <Tabs defaultValue="featured" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="featured">Featured</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
          <TabsTrigger value="new">New Releases</TabsTrigger>
          <TabsTrigger value="my-rentals">My Rentals</TabsTrigger>
        </TabsList>

        <TabsContent value="featured" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">1,234</div>
                <div className="text-sm text-muted-foreground">Total Models</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">456</div>
                <div className="text-sm text-muted-foreground">Active Creators</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">789 ETH</div>
                <div className="text-sm text-muted-foreground">Total Volume</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">2.1 ETH</div>
                <div className="text-sm text-muted-foreground">Floor Price</div>
              </CardContent>
            </Card>
          </div>

          {/* Models Grid */}
          <div
            className={`grid gap-6 ${
              viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
            }`}
          >
            {filteredModels.map((model) => (
              <Card key={model.id} className="group hover:shadow-lg transition-all nft-card-glow">
                <div className="aspect-video overflow-hidden rounded-t-lg">
                  <Image
                    src={model.image || "/placeholder.svg"}
                    alt={model.name}
                    width={300}
                    height={200}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">{model.name}</h3>
                      <p className="text-sm text-muted-foreground">{model.description}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {model.category}
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{model.rating}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{model.views}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="h-4 w-4" />
                      <span>{model.likes}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-primary">{model.price}</div>
                      <div className="text-xs text-muted-foreground">by {model.creator}</div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" className="gradient-bg">
                        {model.isRental ? "Rent" : "Buy"}
                        <ShoppingCart className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trending">
          <div className="text-center py-12 text-muted-foreground">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Trending models will appear here</p>
          </div>
        </TabsContent>

        <TabsContent value="new">
          <div className="text-center py-12 text-muted-foreground">
            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>New releases will appear here</p>
          </div>
        </TabsContent>

        <TabsContent value="my-rentals">
          <div className="text-center py-12 text-muted-foreground">
            <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Your rented models will appear here</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
