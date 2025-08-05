"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Wallet, TrendingUp, Eye, Edit, Share, Download, Plus, DollarSign } from "lucide-react"
import Image from "next/image"

const ownedModels = [
  {
    id: 1,
    name: "My Custom GPT",
    type: "AI Model",
    price: "1.5 ETH",
    earnings: "12.3 ETH",
    views: 2340,
    sales: 45,
    image: "/placeholder.svg?height=150&width=200",
    status: "listed",
  },
  {
    id: 2,
    name: "Art Generator Pro",
    type: "AI Model",
    price: "0.8 ETH",
    earnings: "8.7 ETH",
    views: 1890,
    sales: 32,
    image: "/placeholder.svg?height=150&width=200",
    status: "listed",
  },
]

const ownedOutputs = [
  {
    id: 1,
    name: "Abstract Digital Art #1",
    type: "AI Output",
    price: "0.1 ETH",
    model: "DALL-E 3",
    image: "/placeholder.svg?height=150&width=200",
    status: "listed",
  },
  {
    id: 2,
    name: "Generated Code Snippet",
    type: "AI Output",
    price: "0.05 ETH",
    model: "GPT-4",
    image: "/placeholder.svg?height=150&width=200",
    status: "unlisted",
  },
]

const rentedModels = [
  {
    id: 1,
    name: "Premium Text AI",
    type: "Rental",
    timeLeft: "2 days 14 hours",
    totalCost: "0.5 ETH",
    usage: "45%",
    image: "/placeholder.svg?height=150&width=200",
  },
]

export function MyAssets() {
  const [totalEarnings] = useState(21.0)
  const [totalSales] = useState(77)
  const [activeListings] = useState(12)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Assets</h1>
          <p className="text-muted-foreground">Manage your AI models, outputs, and rentals</p>
        </div>
        <Button className="gradient-bg">
          <Plus className="h-4 w-4 mr-2" />
          Create New Model
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{totalEarnings} ETH</div>
                <div className="text-sm text-muted-foreground">Total Earnings</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{totalSales}</div>
                <div className="text-sm text-muted-foreground">Total Sales</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Wallet className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{activeListings}</div>
                <div className="text-sm text-muted-foreground">Active Listings</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Eye className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">4.2K</div>
                <div className="text-sm text-muted-foreground">Total Views</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assets Tabs */}
      <Tabs defaultValue="models" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="models">My Models</TabsTrigger>
          <TabsTrigger value="outputs">AI Outputs</TabsTrigger>
          <TabsTrigger value="rentals">Rentals</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownedModels.map((model) => (
              <Card key={model.id} className="group hover:shadow-lg transition-all">
                <div className="aspect-video overflow-hidden rounded-t-lg">
                  <Image
                    src={model.image || "/placeholder.svg"}
                    alt={model.name}
                    width={200}
                    height={150}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{model.name}</h3>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {model.type}
                      </Badge>
                    </div>
                    <Badge variant={model.status === "listed" ? "default" : "secondary"} className="text-xs">
                      {model.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <div className="text-muted-foreground">Price</div>
                      <div className="font-medium text-primary">{model.price}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Earnings</div>
                      <div className="font-medium text-green-500">{model.earnings}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Views</div>
                      <div className="font-medium">{model.views}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Sales</div>
                      <div className="font-medium">{model.sales}</div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="outputs" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownedOutputs.map((output) => (
              <Card key={output.id} className="group hover:shadow-lg transition-all">
                <div className="aspect-video overflow-hidden rounded-t-lg">
                  <Image
                    src={output.image || "/placeholder.svg"}
                    alt={output.name}
                    width={200}
                    height={150}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{output.name}</h3>
                      <p className="text-xs text-muted-foreground">Generated by {output.model}</p>
                    </div>
                    <Badge variant={output.status === "listed" ? "default" : "secondary"} className="text-xs">
                      {output.status}
                    </Badge>
                  </div>

                  <div className="text-sm">
                    <div className="text-muted-foreground">Price</div>
                    <div className="font-medium text-primary">{output.price}</div>
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="rentals" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rentedModels.map((rental) => (
              <Card key={rental.id} className="group hover:shadow-lg transition-all">
                <div className="aspect-video overflow-hidden rounded-t-lg">
                  <Image
                    src={rental.image || "/placeholder.svg"}
                    alt={rental.name}
                    width={200}
                    height={150}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold">{rental.name}</h3>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {rental.type}
                    </Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time Left</span>
                      <span className="font-medium">{rental.timeLeft}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Cost</span>
                      <span className="font-medium text-primary">{rental.totalCost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Usage</span>
                      <span className="font-medium">{rental.usage}</span>
                    </div>
                  </div>

                  <Button className="w-full gradient-bg">Use Model</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Dashboard</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-12 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Analytics dashboard coming soon</p>
                <p className="text-sm">Track your model performance and earnings</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
