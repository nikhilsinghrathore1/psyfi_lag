"use client"

import { useState, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApp } from "@/components/app-provider"
import {
  TrendingUp,
  Users,
  Zap,
  Star,
  Eye,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Code,
  ImageIcon,
  Music,
  FileText,
} from "lucide-react"
import Image from "next/image"

export function HomePage() {
  const { featuredModels, trendingModels, nftItems, userStats } = useApp()
  const [searchQuery, setSearchQuery] = useState("")
  const carouselRef = useRef<HTMLDivElement>(null)

  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 320
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      })
    }
  }

  const platformStats = [
    { label: "Total Models", value: "1,234", icon: Zap, change: "+12%" },
    { label: "Active Creators", value: "456", icon: Users, change: "+8%" },
    { label: "Total Volume", value: "789 ETH", icon: TrendingUp, change: "+24%" },
    { label: "NFTs Minted", value: "5,678", icon: Sparkles, change: "+15%" },
  ]

  const categories = [
    { name: "Language Models", icon: FileText, count: 234, color: "bg-blue-500" },
    { name: "Image Generation", icon: ImageIcon, count: 189, color: "bg-green-500" },
    { name: "Code Generation", icon: Code, count: 156, color: "bg-purple-500" },
    { name: "Audio Processing", icon: Music, count: 98, color: "bg-orange-500" },
  ]

  return (
    <div className="p-6 space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-purple-500/10 to-pink-500/10 p-8 md:p-12">
        <div className="relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              <span className="gradient-text">Decentralized AI</span>
              <br />
              Studio & Marketplace
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
              Create, own, and monetize AI models as NFTs. Your AI, Your Rules — No Middlemen.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="gradient-bg text-lg px-8">
                <Zap className="mr-2 h-5 w-5" />
                Start Creating
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 bg-transparent">
                <ShoppingBag className="mr-2 h-5 w-5" />
                Explore Marketplace
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
          <div className="w-full h-full bg-gradient-to-l from-primary to-transparent" />
        </div>
      </section>

      {/* Platform Stats */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {platformStats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm text-green-500 font-medium">{stat.change}</p>
                    </div>
                    <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Featured Content Carousel */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Featured AI Models</h2>
            <p className="text-muted-foreground">Discover the most popular AI models</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={() => scrollCarousel("left")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => scrollCarousel("right")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div ref={carouselRef} className="flex space-x-6 overflow-x-auto scrollbar-hide carousel-container pb-4">
          {featuredModels.map((model) => (
            <Card key={model.id} className="flex-shrink-0 w-80 nft-card-glow cursor-pointer group">
              <div className="aspect-video overflow-hidden rounded-t-lg">
                <Image
                  src={model.image || "/placeholder.svg"}
                  alt={model.name}
                  width={320}
                  height={180}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{model.name}</h3>
                    <p className="text-sm text-muted-foreground">{model.description}</p>
                  </div>
                  <Badge variant="secondary">{model.category}</Badge>
                </div>

                <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{model.rating}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Eye className="h-4 w-4" />
                    <span>{model.downloads}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-primary text-lg">{model.price}</div>
                    <div className="text-xs text-muted-foreground">by {model.creator}</div>
                  </div>
                  <Button className="gradient-bg">
                    {model.isRental ? "Rent" : "Buy"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Browse by Category</h2>
            <p className="text-muted-foreground">Find AI models by type</p>
          </div>
          <Button variant="outline">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => {
            const Icon = category.icon
            return (
              <Card key={index} className="hover:shadow-lg transition-all cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div
                      className={`h-12 w-12 ${category.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{category.name}</h3>
                      <p className="text-sm text-muted-foreground">{category.count} models</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Trending & Recent */}
      <section>
        <Tabs defaultValue="trending" className="w-full">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="trending">Trending</TabsTrigger>
              <TabsTrigger value="recent">Recent</TabsTrigger>
              <TabsTrigger value="popular">Popular</TabsTrigger>
            </TabsList>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </div>
          </div>

          <TabsContent value="trending" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trendingModels.map((model) => (
                <Card key={model.id} className="nft-card-glow cursor-pointer group">
                  <div className="aspect-video overflow-hidden rounded-t-lg relative">
                    <Image
                      src={model.image || "/placeholder.svg"}
                      alt={model.name}
                      width={300}
                      height={200}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-red-500 text-white">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        Trending
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold">{model.name}</h3>
                        <p className="text-sm text-muted-foreground">{model.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span>{model.rating}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{model.downloads}</span>
                        </div>
                      </div>
                      <div className="font-bold text-primary">{model.price}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recent">
            <div className="text-center py-12 text-muted-foreground">
              <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Recent models will appear here</p>
            </div>
          </TabsContent>

          <TabsContent value="popular">
            <div className="text-center py-12 text-muted-foreground">
              <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Popular models will appear here</p>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Call to Action */}
      <section className="bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-2xl p-8 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Create?</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Join thousands of creators building the future of decentralized AI. Start creating, sharing, and monetizing
          your AI models today.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="gradient-bg">
            <Zap className="mr-2 h-5 w-5" />
            Launch AI Studio
          </Button>
          <Button size="lg" variant="outline">
            Learn More
          </Button>
        </div>
      </section>
    </div>
  )
}
