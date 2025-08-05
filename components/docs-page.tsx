"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Search,
  BookOpen,
  Code,
  Zap,
  Shield,
  Coins,
  Users,
  ExternalLink,
  ChevronRight,
  FileText,
  Video,
  Github,
} from "lucide-react"

export function DocsPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const docCategories = [
    {
      title: "Getting Started",
      icon: BookOpen,
      description: "Learn the basics of the Alx platform",
      docs: [
        { title: "Platform Overview", type: "guide", readTime: "5 min" },
        { title: "Creating Your First AI Model", type: "tutorial", readTime: "15 min" },
        { title: "Wallet Setup", type: "guide", readTime: "8 min" },
        { title: "Understanding NFTs", type: "guide", readTime: "10 min" },
      ],
    },
    {
      title: "AI Studio",
      icon: Zap,
      description: "Master the AI Studio features",
      docs: [
        { title: "Model Selection Guide", type: "guide", readTime: "12 min" },
        { title: "Prompt Engineering Best Practices", type: "tutorial", readTime: "20 min" },
        { title: "Advanced Parameters", type: "reference", readTime: "8 min" },
        { title: "Output Formats", type: "reference", readTime: "6 min" },
      ],
    },
    {
      title: "Marketplace",
      icon: Coins,
      description: "Buy, sell, and trade AI models",
      docs: [
        { title: "Buying Your First Model", type: "tutorial", readTime: "10 min" },
        { title: "Listing Models for Sale", type: "guide", readTime: "15 min" },
        { title: "Rental System", type: "guide", readTime: "12 min" },
        { title: "Pricing Strategies", type: "guide", readTime: "18 min" },
      ],
    },
    {
      title: "DAO Governance",
      icon: Users,
      description: "Participate in platform governance",
      docs: [
        { title: "Understanding DAO", type: "guide", readTime: "10 min" },
        { title: "Voting Process", type: "tutorial", readTime: "8 min" },
        { title: "Creating Proposals", type: "guide", readTime: "15 min" },
        { title: "Token Staking", type: "tutorial", readTime: "12 min" },
      ],
    },
    {
      title: "Developer API",
      icon: Code,
      description: "Integrate with Alx programmatically",
      docs: [
        { title: "API Authentication", type: "reference", readTime: "5 min" },
        { title: "Model Endpoints", type: "reference", readTime: "10 min" },
        { title: "Webhook Integration", type: "tutorial", readTime: "20 min" },
        { title: "SDK Documentation", type: "reference", readTime: "15 min" },
      ],
    },
    {
      title: "Security",
      icon: Shield,
      description: "Keep your assets safe",
      docs: [
        { title: "Wallet Security", type: "guide", readTime: "12 min" },
        { title: "Smart Contract Audits", type: "reference", readTime: "8 min" },
        { title: "Best Practices", type: "guide", readTime: "15 min" },
        { title: "Reporting Issues", type: "guide", readTime: "5 min" },
      ],
    },
  ]

  const quickStart = [
    {
      step: 1,
      title: "Connect Your Wallet",
      description: "Connect MetaMask or another Web3 wallet to get started",
    },
    {
      step: 2,
      title: "Explore AI Models",
      description: "Browse the marketplace to discover AI models",
    },
    {
      step: 3,
      title: "Try the AI Studio",
      description: "Generate your first AI output using our studio",
    },
    {
      step: 4,
      title: "Mint Your First NFT",
      description: "Turn your AI output into a tradeable NFT",
    },
  ]

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "tutorial":
        return <Video className="h-4 w-4" />
      case "guide":
        return <BookOpen className="h-4 w-4" />
      case "reference":
        return <FileText className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const getTypeBadge = (type: string) => {
    const colors = {
      tutorial: "bg-blue-500/10 text-blue-500",
      guide: "bg-green-500/10 text-green-500",
      reference: "bg-purple-500/10 text-purple-500",
    }
    return colors[type as keyof typeof colors] || colors.reference
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Documentation</h1>
          <p className="text-muted-foreground">Learn how to use the Alx platform effectively</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Github className="h-4 w-4 mr-2" />
            GitHub
            <ExternalLink className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search documentation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-lg h-12"
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Start */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span>Quick Start Guide</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickStart.map((item) => (
              <div key={item.step} className="flex items-start space-x-3 p-4 bg-muted/20 rounded-lg">
                <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-sm">
                  {item.step}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Documentation Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {docCategories.map((category) => {
          const Icon = category.icon
          return (
            <Card key={category.title} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <span>{category.title}</span>
                </CardTitle>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {category.docs.map((doc) => (
                  <div
                    key={doc.title}
                    className="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center space-x-3">
                      {getTypeIcon(doc.type)}
                      <div>
                        <div className="font-medium text-sm group-hover:text-primary transition-colors">
                          {doc.title}
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="secondary" className={`text-xs ${getTypeBadge(doc.type)}`}>
                            {doc.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{doc.readTime}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Popular Articles */}
      <Card>
        <CardHeader>
          <CardTitle>Popular Articles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-4 bg-muted/20 rounded-lg">
                <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">How to Create Your First AI Model NFT</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Step-by-step guide to creating and minting your first AI model as an NFT
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      Tutorial
                    </Badge>
                    <span className="text-xs text-muted-foreground">25 min read</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-4 bg-muted/20 rounded-lg">
                <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Coins className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Understanding ALX Token Economics</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Learn about ALX tokenomics, staking rewards, and governance participation
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      Guide
                    </Badge>
                    <span className="text-xs text-muted-foreground">18 min read</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-4 bg-muted/20 rounded-lg">
                <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Security Best Practices</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Keep your wallet and assets secure with these essential security tips
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      Guide
                    </Badge>
                    <span className="text-xs text-muted-foreground">12 min read</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-4 bg-muted/20 rounded-lg">
                <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Code className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">API Integration Guide</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Integrate Alx AI models into your applications using our REST API
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      Reference
                    </Badge>
                    <span className="text-xs text-muted-foreground">30 min read</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Help & Support */}
      <Card>
        <CardHeader>
          <CardTitle>Need More Help?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
              <Users className="h-6 w-6" />
              <span className="text-sm">Join Community</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
              <ExternalLink className="h-6 w-6" />
              <span className="text-sm">Contact Support</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col space-y-2 bg-transparent">
              <Github className="h-6 w-6" />
              <span className="text-sm">Report Issue</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
