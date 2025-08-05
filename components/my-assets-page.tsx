"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useApp } from "@/components/app-provider"
import { useWeb3 } from "@/components/web3-provider"
import {
  Wallet,
  TrendingUp,
  Eye,
  Edit,
  Share,
  Download,
  Plus,
  DollarSign,
  BarChart3,
  Clock,
  Heart,
  ShoppingBag,
  Upload,
  Settings,
  Copy,
  ExternalLink,
} from "lucide-react"
import Image from "next/image"

export default function MyAssetsComponent() {
  const { userStats, myNFTs, aiModels } = useApp()
  const { isConnected, account } = useWeb3()

  const [selectedAsset, setSelectedAsset] = useState<any>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
  })

  // Mock data for owned models and rentals
  const ownedModels = [
    {
      id: "owned-1",
      name: "My Custom GPT",
      type: "AI Model",
      price: "1.5 ETH",
      earnings: "12.3 ETH",
      views: 2340,
      sales: 45,
      image: "/placeholder.svg?height=150&width=200&text=Custom+GPT",
      status: "listed",
      category: "Language Models",
      description: "A fine-tuned language model for creative writing",
      createdAt: "2024-01-15",
      lastSale: "2024-01-20",
    },
    {
      id: "owned-2",
      name: "Art Generator Pro",
      type: "AI Model",
      price: "0.8 ETH",
      earnings: "8.7 ETH",
      views: 1890,
      sales: 32,
      image: "/placeholder.svg?height=150&width=200&text=Art+Gen",
      status: "listed",
      category: "Image Generation",
      description: "Advanced image generation model",
      createdAt: "2024-01-10",
      lastSale: "2024-01-18",
    },
  ]

  const ownedOutputs = [
    {
      id: "output-1",
      name: "Abstract Digital Art #1",
      type: "AI Output",
      price: "0.1 ETH",
      model: "DALL-E 3",
      image: "/placeholder.svg?height=150&width=200&text=Abstract+Art",
      status: "listed",
      category: "Digital Art",
      description: "Unique abstract digital artwork",
      createdAt: "2024-01-22",
      views: 156,
      likes: 23,
    },
    {
      id: "output-2",
      name: "Generated Code Snippet",
      type: "AI Output",
      price: "0.05 ETH",
      model: "GPT-4",
      image: "/placeholder.svg?height=150&width=200&text=Code",
      status: "unlisted",
      category: "Code",
      description: "Optimized algorithm implementation",
      createdAt: "2024-01-21",
      views: 89,
      likes: 12,
    },
  ]

  const rentedModels = [
    {
      id: "rental-1",
      name: "Premium Text AI",
      type: "Rental",
      timeLeft: "2 days 14 hours",
      totalCost: "0.5 ETH",
      usage: "45%",
      image: "/placeholder.svg?height=150&width=200&text=Premium+AI",
      rentedAt: "2024-01-20",
      expiresAt: "2024-01-25",
    },
  ]

  const handleEditAsset = (asset: any) => {
    setSelectedAsset(asset)
    setEditForm({
      name: asset.name,
      description: asset.description,
      price: asset.price,
      category: asset.category,
    })
    setIsEditDialogOpen(true)
  }

  const handleSaveEdit = () => {
    // Handle save logic
    console.log("Saving asset:", editForm)
    setIsEditDialogOpen(false)
  }

  const handleCreateAsset = () => {
    // Handle create logic
    console.log("Creating new asset")
    setIsCreateDialogOpen(false)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  if (!isConnected) {
    return (
      <div className="p-6">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <Wallet className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Connect Your Wallet</h2>
            <p className="text-muted-foreground mb-4">Please connect your wallet to view and manage your assets</p>
            <Button className="gradient-bg">
              <Wallet className="h-4 w-4 mr-2" />
              Connect Wallet
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">My Assets</h1>
          <p className="text-muted-foreground">Manage your AI models, outputs, and rentals</p>
          <p className="text-sm text-muted-foreground mt-1">
            Connected: {account?.slice(0, 6)}...{account?.slice(-4)}
          </p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-bg">
                <Plus className="h-4 w-4 mr-2" />
                Create New Asset
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Asset</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
                    <Upload className="h-6 w-6" />
                    <span className="text-sm">Upload Model</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
                    <Plus className="h-6 w-6" />
                    <span className="text-sm">Mint Output</span>
                  </Button>
                </div>
                <Button onClick={handleCreateAsset} className="w-full gradient-bg">
                  Continue
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{userStats.totalEarnings} ETH</div>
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
                <div className="text-2xl font-bold">{userStats.totalSales}</div>
                <div className="text-sm text-muted-foreground">Total Sales</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{userStats.activeListings}</div>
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
                <div className="text-2xl font-bold">{userStats.totalViews.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Total Views</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assets Tabs */}
      <Tabs defaultValue="models" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="models">My Models</TabsTrigger>
          <TabsTrigger value="outputs">AI Outputs</TabsTrigger>
          <TabsTrigger value="rentals">Rentals</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">My AI Models ({ownedModels.length})</h2>
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Upload New Model
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownedModels.map((model) => (
              <Card key={model.id} className="group hover:shadow-lg transition-all">
                <div className="aspect-video overflow-hidden rounded-t-lg relative">
                  <Image
                    src={model.image || "/placeholder.svg"}
                    alt={model.name}
                    width={200}
                    height={150}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant={model.status === "listed" ? "default" : "secondary"} className="text-xs">
                      {model.status}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{model.name}</h3>
                      <p className="text-sm text-muted-foreground">{model.description}</p>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {model.category}
                      </Badge>
                    </div>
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
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={() => handleEditAsset(model)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <BarChart3 className="h-4 w-4" />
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
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">AI Outputs ({ownedOutputs.length})</h2>
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Mint New Output
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownedOutputs.map((output) => (
              <Card key={output.id} className="group hover:shadow-lg transition-all">
                <div className="aspect-video overflow-hidden rounded-t-lg relative">
                  <Image
                    src={output.image || "/placeholder.svg"}
                    alt={output.name}
                    width={200}
                    height={150}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant={output.status === "listed" ? "default" : "secondary"} className="text-xs">
                      {output.status}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{output.name}</h3>
                      <p className="text-sm text-muted-foreground">{output.description}</p>
                      <p className="text-xs text-muted-foreground">Generated by {output.model}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{output.views}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="h-4 w-4" />
                      <span>{output.likes}</span>
                    </div>
                    <div className="font-medium text-primary">{output.price}</div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={() => handleEditAsset(output)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="rentals" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Active Rentals ({rentedModels.length})</h2>
            <Button variant="outline">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Browse Rentals
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rentedModels.map((rental) => (
              <Card key={rental.id} className="group hover:shadow-lg transition-all">
                <div className="aspect-video overflow-hidden rounded-t-lg relative">
                  <Image
                    src={rental.image || "/placeholder.svg"}
                    alt={rental.name}
                    width={200}
                    height={150}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-blue-500 text-white text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      Active
                    </Badge>
                  </div>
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
                      <span className="font-medium text-orange-500">{rental.timeLeft}</span>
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

                  <div className="flex space-x-2">
                    <Button className="flex-1 gradient-bg">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Use Model
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Analytics Dashboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Earnings Chart Placeholder */}
              <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">Earnings chart will appear here</p>
                  <p className="text-sm text-muted-foreground">Track your model performance and revenue</p>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-500">+24%</div>
                    <div className="text-sm text-muted-foreground">This Month</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-500">156</div>
                    <div className="text-sm text-muted-foreground">New Views</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-500">12</div>
                    <div className="text-sm text-muted-foreground">New Sales</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Account Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label>Creator Profile</Label>
                  <Input placeholder="Your creator name" className="mt-2" />
                </div>
                <div>
                  <Label>Bio</Label>
                  <Textarea placeholder="Tell us about yourself..." className="mt-2" />
                </div>
                <div>
                  <Label>Website</Label>
                  <Input placeholder="https://your-website.com" className="mt-2" />
                </div>
                <div className="flex items-center space-x-2">
                  <Label>Wallet Address</Label>
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(account || "")}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
                <Input value={account || ""} readOnly className="font-mono text-sm" />
              </div>

              <div className="flex space-x-2">
                <Button className="gradient-bg">Save Changes</Button>
                <Button variant="outline">Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Asset Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Asset</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Price</Label>
              <Input
                value={editForm.price}
                onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                value={editForm.category}
                onValueChange={(value) => setEditForm({ ...editForm, category: value })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Language Models">Language Models</SelectItem>
                  <SelectItem value="Image Generation">Image Generation</SelectItem>
                  <SelectItem value="Code Generation">Code Generation</SelectItem>
                  <SelectItem value="Audio Processing">Audio Processing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleSaveEdit} className="flex-1 gradient-bg">
                Save Changes
              </Button>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
