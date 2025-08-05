"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  Users,
  MessageCircle,
  Heart,
  Share,
  Plus,
  Search,
  TrendingUp,
  Award,
  Calendar,
  MapPin,
  ExternalLink,
  Github,
  Twitter,
  Globe,
} from "lucide-react"

export function CommunityPage() {
  const [newPost, setNewPost] = useState("")

  const communityStats = [
    { label: "Total Members", value: "12,456", icon: Users },
    { label: "Active Discussions", value: "234", icon: MessageCircle },
    { label: "Models Shared", value: "1,890", icon: TrendingUp },
    { label: "Community Events", value: "45", icon: Calendar },
  ]

  const topCreators = [
    {
      id: 1,
      name: "Alex Chen",
      username: "@alexchen",
      avatar: "/placeholder.svg?height=40&width=40",
      models: 23,
      followers: 1234,
      verified: true,
      specialty: "Language Models",
    },
    {
      id: 2,
      name: "Sarah Kim",
      username: "@sarahkim",
      avatar: "/placeholder.svg?height=40&width=40",
      models: 18,
      followers: 987,
      verified: true,
      specialty: "Image Generation",
    },
    {
      id: 3,
      name: "Marcus Johnson",
      username: "@marcusj",
      avatar: "/placeholder.svg?height=40&width=40",
      models: 15,
      followers: 756,
      verified: false,
      specialty: "Code Generation",
    },
  ]

  const discussions = [
    {
      id: 1,
      title: "Best practices for fine-tuning language models",
      author: "Alex Chen",
      avatar: "/placeholder.svg?height=32&width=32",
      replies: 23,
      likes: 45,
      timestamp: "2 hours ago",
      tags: ["fine-tuning", "language-models", "best-practices"],
    },
    {
      id: 2,
      title: "New DALL-E 3 integration - feedback needed",
      author: "Sarah Kim",
      avatar: "/placeholder.svg?height=32&width=32",
      replies: 18,
      likes: 32,
      timestamp: "4 hours ago",
      tags: ["dall-e", "integration", "feedback"],
    },
    {
      id: 3,
      title: "Code generation model comparison study",
      author: "Marcus Johnson",
      avatar: "/placeholder.svg?height=32&width=32",
      replies: 12,
      likes: 28,
      timestamp: "6 hours ago",
      tags: ["code-generation", "comparison", "study"],
    },
  ]

  const events = [
    {
      id: 1,
      title: "AI Model Showcase",
      date: "Jan 25, 2024",
      time: "2:00 PM UTC",
      type: "Virtual",
      attendees: 234,
      description: "Showcase your latest AI models and get feedback from the community",
    },
    {
      id: 2,
      title: "Decentralized AI Workshop",
      date: "Jan 30, 2024",
      time: "6:00 PM UTC",
      type: "Virtual",
      attendees: 156,
      description: "Learn about building and deploying decentralized AI applications",
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Community</h1>
          <p className="text-muted-foreground">Connect with creators, share knowledge, and collaborate</p>
        </div>
        <div className="flex space-x-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="gradient-bg">
                <Plus className="h-4 w-4 mr-2" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Post</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Textarea
                  placeholder="Share your thoughts, ask questions, or showcase your work..."
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="min-h-[120px]"
                />
                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      Add Image
                    </Button>
                    <Button variant="outline" size="sm">
                      Add Link
                    </Button>
                  </div>
                  <Button className="gradient-bg">Post</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {communityStats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardContent className="p-6 text-center">
                <Icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Discussions */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="discussions" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="discussions">Discussions</TabsTrigger>
              <TabsTrigger value="showcase">Showcase</TabsTrigger>
              <TabsTrigger value="events">Events</TabsTrigger>
            </TabsList>

            <TabsContent value="discussions" className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search discussions..." className="pl-10" />
                </div>
                <Button variant="outline">Filter</Button>
              </div>

              {discussions.map((discussion) => (
                <Card key={discussion.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <Avatar>
                        <AvatarImage src={discussion.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{discussion.author[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-lg">{discussion.title}</h3>
                          <span className="text-sm text-muted-foreground">{discussion.timestamp}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">by {discussion.author}</p>
                        <div className="flex flex-wrap gap-2">
                          {discussion.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="h-4 w-4" />
                            <span>{discussion.replies} replies</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Heart className="h-4 w-4" />
                            <span>{discussion.likes} likes</span>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Share className="h-4 w-4 mr-1" />
                            Share
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="showcase">
              <div className="text-center py-12 text-muted-foreground">
                <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Model Showcase</p>
                <p className="text-sm">Community members showcase their latest AI models</p>
              </div>
            </TabsContent>

            <TabsContent value="events">
              <div className="space-y-4">
                {events.map((event) => (
                  <Card key={event.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-lg">{event.title}</h3>
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {event.date} at {event.time}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MapPin className="h-4 w-4" />
                              <span>{event.type}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" />
                              <span>{event.attendees} attending</span>
                            </div>
                          </div>
                        </div>
                        <Button className="gradient-bg">Join Event</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Top Creators */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5" />
                <span>Top Creators</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {topCreators.map((creator) => (
                <div key={creator.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src={creator.avatar || "/placeholder.svg"} />
                      <AvatarFallback>{creator.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center space-x-1">
                        <span className="font-medium">{creator.name}</span>
                        {creator.verified && (
                          <Badge variant="secondary" className="text-xs">
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">{creator.specialty}</div>
                      <div className="text-xs text-muted-foreground">
                        {creator.models} models • {creator.followers} followers
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Follow
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Community Guidelines */}
          <Card>
            <CardHeader>
              <CardTitle>Community Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start space-x-2">
                <div className="h-2 w-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <span>Be respectful and constructive in discussions</span>
              </div>
              <div className="flex items-start space-x-2">
                <div className="h-2 w-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <span>Share knowledge and help others learn</span>
              </div>
              <div className="flex items-start space-x-2">
                <div className="h-2 w-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <span>Follow intellectual property guidelines</span>
              </div>
              <div className="flex items-start space-x-2">
                <div className="h-2 w-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <span>Report inappropriate content</span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Github className="h-4 w-4 mr-2" />
                GitHub Repository
                <ExternalLink className="h-4 w-4 ml-auto" />
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Twitter className="h-4 w-4 mr-2" />
                Twitter Community
                <ExternalLink className="h-4 w-4 ml-auto" />
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Globe className="h-4 w-4 mr-2" />
                Documentation
                <ExternalLink className="h-4 w-4 ml-auto" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
