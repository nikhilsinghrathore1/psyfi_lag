"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useApp } from "@/components/app-provider"
import { useWeb3 } from "@/components/web3-provider"
import {
  Vote,
  TrendingUp,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Coins,
  Calendar,
  Target,
  Gavel,
  PieChart,
  ArrowUp,
  ArrowDown,
  ExternalLink,
} from "lucide-react"

export function DAOComponent() {
  const { proposals, userStake, votingPower, voteOnProposal, stakeTokens } = useApp()
  const { isConnected, alxBalance } = useWeb3()

  const [isCreateProposalOpen, setIsCreateProposalOpen] = useState(false)
  const [isStakeDialogOpen, setIsStakeDialogOpen] = useState(false)
  const [stakeAmount, setStakeAmount] = useState("")
  const [newProposal, setNewProposal] = useState({
    title: "",
    description: "",
    category: "governance",
  })

  const handleVote = async (proposalId: string, vote: "for" | "against") => {
    try {
      await voteOnProposal(proposalId, vote)
    } catch (error) {
      console.error("Voting failed:", error)
    }
  }

  const handleStake = async () => {
    try {
      await stakeTokens(Number(stakeAmount))
      setIsStakeDialogOpen(false)
      setStakeAmount("")
    } catch (error) {
      console.error("Staking failed:", error)
    }
  }

  const handleCreateProposal = () => {
    console.log("Creating proposal:", newProposal)
    setIsCreateProposalOpen(false)
    setNewProposal({ title: "", description: "", category: "governance" })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-500"
      case "passed":
        return "bg-green-500"
      case "failed":
        return "bg-red-500"
      case "pending":
        return "bg-yellow-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Clock className="h-4 w-4" />
      case "passed":
        return <CheckCircle className="h-4 w-4" />
      case "failed":
        return <XCircle className="h-4 w-4" />
      case "pending":
        return <Calendar className="h-4 w-4" />
      default:
        return <Vote className="h-4 w-4" />
    }
  }

  if (!isConnected) {
    return (
      <div className="p-6">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <Vote className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Connect to Participate</h2>
            <p className="text-muted-foreground mb-4">Connect your wallet to participate in DAO governance</p>
            <Button className="gradient-bg">
              <Vote className="h-4 w-4 mr-2" />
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
          <h1 className="text-3xl font-bold gradient-text">DAO Governance</h1>
          <p className="text-muted-foreground">Participate in Alx ecosystem governance and decision making</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isStakeDialogOpen} onOpenChange={setIsStakeDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Coins className="h-4 w-4 mr-2" />
                Stake ALX
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Stake ALX Tokens</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Amount to Stake</Label>
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    value={stakeAmount}
                    onChange={(e) => setStakeAmount(e.target.value)}
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-1">Available: {alxBalance} ALX</p>
                </div>
                <div className="p-3 bg-muted/20 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Staking ALX tokens gives you voting power in governance decisions. Staked tokens earn rewards and
                    can be unstaked at any time.
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleStake} className="flex-1 gradient-bg">
                    Stake Tokens
                  </Button>
                  <Button variant="outline" onClick={() => setIsStakeDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isCreateProposalOpen} onOpenChange={setIsCreateProposalOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-bg">
                <Plus className="h-4 w-4 mr-2" />
                Create Proposal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Proposal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    placeholder="Proposal title"
                    value={newProposal.title}
                    onChange={(e) => setNewProposal({ ...newProposal, title: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Detailed description of your proposal..."
                    value={newProposal.description}
                    onChange={(e) => setNewProposal({ ...newProposal, description: e.target.value })}
                    className="mt-2 min-h-[120px]"
                  />
                </div>
                <div className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                  <p className="text-sm text-yellow-600">
                    <strong>Note:</strong> Creating a proposal requires a minimum stake of 1,000 ALX tokens. Your
                    current stake: {userStake.toLocaleString()} ALX
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleCreateProposal} className="flex-1 gradient-bg" disabled={userStake < 1000}>
                    Create Proposal
                  </Button>
                  <Button variant="outline" onClick={() => setIsCreateProposalOpen(false)}>
                    Cancel
                  </Button>
                </div>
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
              <Coins className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{userStake.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">ALX Staked</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Vote className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{votingPower.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Voting Power</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">12</div>
                <div className="text-sm text-muted-foreground">Proposals Voted</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">1,234</div>
                <div className="text-sm text-muted-foreground">Total Voters</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Governance Tabs */}
      <Tabs defaultValue="proposals" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="proposals">Proposals</TabsTrigger>
          <TabsTrigger value="treasury">Treasury</TabsTrigger>
          <TabsTrigger value="delegates">Delegates</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="proposals" className="space-y-4">
          {proposals.map((proposal) => (
            <Card key={proposal.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className={`${getStatusColor(proposal.status)} text-white`}>
                        {getStatusIcon(proposal.status)}
                        <span className="ml-1 capitalize">{proposal.status}</span>
                      </Badge>
                      <span className="text-sm text-muted-foreground">#{proposal.id}</span>
                      <Badge variant="outline" className="text-xs">
                        <Gavel className="h-3 w-3 mr-1" />
                        Governance
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">{proposal.title}</CardTitle>
                    <p className="text-muted-foreground">{proposal.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>Proposed by {proposal.proposer}</span>
                      <span>•</span>
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {proposal.timeLeft}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">Quorum</div>
                    <div className="font-medium">{((proposal.totalVotes / proposal.quorum) * 100).toFixed(1)}%</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <ArrowUp className="h-4 w-4 text-green-500" />
                      <span>For: {proposal.votesFor.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ArrowDown className="h-4 w-4 text-red-500" />
                      <span>Against: {proposal.votesAgainst.toLocaleString()}</span>
                    </div>
                  </div>
                  <Progress value={(proposal.votesFor / proposal.totalVotes) * 100} className="h-3" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Total Votes: {proposal.totalVotes.toLocaleString()}</span>
                    <span>Required: {proposal.quorum.toLocaleString()}</span>
                  </div>
                </div>

                {proposal.status === "active" && (
                  <div className="flex space-x-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      className="flex-1 border-green-500/20 hover:bg-green-500/10 bg-transparent"
                      onClick={() => handleVote(proposal.id, "for")}
                    >
                      <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                      Vote For
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 border-red-500/20 hover:bg-red-500/10 bg-transparent"
                      onClick={() => handleVote(proposal.id, "against")}
                    >
                      <XCircle className="h-4 w-4 mr-2 text-red-500" />
                      Vote Against
                    </Button>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {proposal.status !== "active" && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Final Result:</span>
                      <Badge variant={proposal.status === "passed" ? "default" : "destructive"}>
                        {proposal.status === "passed" ? "Passed" : "Failed"}
                      </Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="treasury">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Treasury Overview</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">2.5M ALX</div>
                  <div className="text-sm text-muted-foreground">Total Treasury Balance</div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Development Fund</span>
                    <span className="font-medium">40%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Marketing</span>
                    <span className="font-medium">25%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Community Rewards</span>
                    <span className="font-medium">20%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reserve</span>
                    <span className="font-medium">15%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>Recent Allocations</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div>
                      <div className="font-medium">UI/UX Improvements</div>
                      <div className="text-sm text-muted-foreground">Development</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-primary">50K ALX</div>
                      <div className="text-xs text-muted-foreground">Approved</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div>
                      <div className="font-medium">Marketing Campaign</div>
                      <div className="text-sm text-muted-foreground">Marketing</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-primary">75K ALX</div>
                      <div className="text-xs text-muted-foreground">Pending</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="delegates">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Top Delegates</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-12 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Delegation System</p>
                <p className="text-sm">Delegate your voting power to trusted community members</p>
                <Button className="mt-4 gradient-bg">
                  <Vote className="h-4 w-4 mr-2" />
                  Become a Delegate
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Voting History</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Your Voting History</p>
                <p className="text-sm">Track your participation in governance decisions</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
