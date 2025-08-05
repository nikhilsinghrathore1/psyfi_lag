"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { useApp } from "@/components/app-provider"
import { useWeb3 } from "@/components/web3-provider"
import {
  Search,
  Grid,
  List,
  TrendingUp,
  Star,
  Eye,
  Heart,
  ShoppingCart,
  Zap,
  SlidersHorizontal,
  ArrowUpDown,
  Plus,
  Verified,
  Clock,
  DollarSign,
} from "lucide-react"
import Image from "next/image"

export function MarketplaceComponent() {
  const { aiModels, nftItems, searchModels, buyNFT, rentModel } = useApp()
  const { isConnected } = useWeb3()

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All Categories")
  const [selectedType, setSelectedType] = useState("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = useState("trending")
  const [showFilters, setShowFilters] = useState(false)
  const [priceRange, setPriceRange] = useState([0, 10])
  const [onlyVerified, setOnlyVerified] = useState(false)
  const [onlyRentable, setOnlyRentable] = useState(false)

  const categories = [
    "All Categories",
    "Language Models",
    "Image Generation",
    "Code Generation",
    "Audio Processing",
    "Video Generation",
    "Data Analysis",
  ]

  const types = [
    { value: "all", label: "All Types" },
    { value: "model", label: "AI Models" },
    { value: "prompt", label: "Prompts" },
    { value: "output", label: "Outputs" },
  ]

  const sortOptions = [
    { value: "trending", label: "Trending" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "newest", label: "Newest" },
    { value: "rating", label: "Highest Rated" },
    { value: "popular", label: "Most Popular" },
  ]

  // Combine AI models and NFT items for marketplace display
  const allItems = [
    ...aiModels.map((model) => ({
      ...model,
      type: "model" as const,
      likes: Math.floor(Math.random() * 500) + 100,
      views: model.downloads,
      isListed: true,
      creator: model.creator,
      image: model.image,
      price: model.price,
      name: model.name,
      description: model.description,
      category: model.category,
    })),
    ...nftItems,
  ]

  const filteredItems = allItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = selectedCategory === "All Categories" || item.category === selectedCategory
    const matchesType = selectedType === "all" || item.type === selectedType
    const matchesVerified = !onlyVerified || Math.random() > 0.5 // Mock verification
    const matchesRentable = !onlyRentable || ("isRental" in item && item.isRental)

    return matchesSearch && matchesCategory && matchesType && matchesVerified && matchesRentable
  })

  const handleBuyItem = async (itemId: string) => {
    try {
      if (nftItems.find((nft) => nft.id === itemId)) {
        await buyNFT(itemId)
      } else {
        const model = aiModels.find((m) => m.id === itemId)
        if (model?.isRental) {
          await rentModel(itemId, "1 hour")
        } else {
          // Handle model purchase
          console.log("Purchasing model:", itemId)
        }
      }
    } catch (error) {
      console.error("Purchase failed:", error)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">NFT Marketplace</h1>
          <p className="text-muted-foreground">Discover and trade AI models, prompts, and outputs as NFTs</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            {showFilters ? "Hide" : "Show"} Filters
          </Button>
          <Button className="gradient-bg">
            <Plus className="h-4 w-4 mr-2" />
            List Your NFT
          </Button>
        </div>
      </div>

      {/* Search and Quick Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search AI models, prompts, creators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-2">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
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

              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {types.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* View Mode Toggle */}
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
          </div>
        </CardContent>
      </Card>

      {/* Advanced Filters */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Advanced Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Price Range */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Price Range (ETH): {priceRange[0]} - {priceRange[1]}
                </label>
                <Slider value={priceRange} onValueChange={setPriceRange} max={10} min={0} step={0.1} className="mt-2" />
              </div>

              {/* Checkboxes */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox id="verified" checked={onlyVerified} onCheckedChange={setOnlyVerified} />
                  <label htmlFor="verified" className="text-sm font-medium">
                    Verified creators only
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="rentable" checked={onlyRentable} onCheckedChange={setOnlyRentable} />
                  <label htmlFor="rentable" className="text-sm font-medium">
                    Rentable models only
                  </label>
                </div>
              </div>

              {/* Additional Filters */}
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Clock className="h-4 w-4 mr-2" />
                  Recently Listed
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Trending This Week
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">1,234</div>
            <div className="text-sm text-muted-foreground">Total Items</div>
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

      {/* Marketplace Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All Items</TabsTrigger>
          <TabsTrigger value="models">AI Models</TabsTrigger>
          <TabsTrigger value="prompts">Prompts</TabsTrigger>
          <TabsTrigger value="outputs">Outputs</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {/* Results Header */}
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">Showing {filteredItems.length} results</p>
            <Button variant="outline" size="sm">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Sort by {sortOptions.find((opt) => opt.value === sortBy)?.label}
            </Button>
          </div>

          {/* Items Grid/List */}
          <div
            className={`grid gap-6 ${
              viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
            }`}
          >
            {filteredItems.map((item) => (
              <Card key={item.id} className="group hover:shadow-lg transition-all nft-card-glow">
                <div className="aspect-video overflow-hidden rounded-t-lg relative">
                  <Image
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    width={300}
                    height={200}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute top-3 left-3 flex space-x-2">
                    <Badge variant="secondary" className="text-xs">
                      {item.type}
                    </Badge>
                    {Math.random() > 0.7 && (
                      <Badge className="bg-blue-500 text-white text-xs">
                        <Verified className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="absolute top-3 right-3">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 bg-black/20 hover:bg-black/40">
                      <Heart className="h-4 w-4 text-white" />
                    </Button>
                  </div>
                </div>

                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <h3 className="font-semibold text-lg line-clamp-1">{item.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                      <p className="text-xs text-muted-foreground">by {item.creator}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{"rating" in item ? item.rating : "4.5"}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{item.views}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="h-4 w-4" />
                      <span>{item.likes}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <div>
                      <div className="font-bold text-primary text-lg">{item.price}</div>
                      {"isRental" in item && item.isRental && (
                        <div className="text-xs text-muted-foreground">Rental available</div>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="gradient-bg"
                        onClick={() => handleBuyItem(item.id)}
                        disabled={!isConnected}
                      >
                        {"isRental" in item && item.isRental ? "Rent" : "Buy"}
                        <ShoppingCart className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No items found</p>
              <p>Try adjusting your search criteria or filters</p>
            </div>
          )}
        </TabsContent>

        {/* Other tabs would have similar content filtered by type */}
        <TabsContent value="models">
          <div className="text-center py-12 text-muted-foreground">
            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>AI Models will appear here</p>
          </div>
        </TabsContent>

        <TabsContent value="prompts">
          <div className="text-center py-12 text-muted-foreground">
            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Prompts will appear here</p>
          </div>
        </TabsContent>

        <TabsContent value="outputs">
          <div className="text-center py-12 text-muted-foreground">
            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>AI Outputs will appear here</p>
          </div>
        </TabsContent>

        <TabsContent value="trending">
          <div className="text-center py-12 text-muted-foreground">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Trending items will appear here</p>
          </div>
        </TabsContent>
      </Tabs>

      {!isConnected && (
        <Card className="border-yellow-500/20 bg-yellow-500/5">
          <CardContent className="p-6 text-center">
            <p className="text-yellow-600 mb-4">Connect your wallet to buy, sell, and rent NFTs on the marketplace</p>
            <Button className="gradient-bg">
              <DollarSign className="h-4 w-4 mr-2" />
              Connect Wallet
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
