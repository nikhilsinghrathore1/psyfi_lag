"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Vote, TrendingUp, Users, Clock, CheckCircle, XCircle, Plus, Coins } from "lucide-react"

const proposals = [
  {
    id: 1,
    title: "Reduce Marketplace Fees to 2%",
    description: "Proposal to reduce the current 2.5% marketplace fee to 2% to attract more creators",
    status: "active",
    votesFor: 12500,
    votesAgainst: 3200,
    totalVotes: 15700,
    quorum: 20000,
    timeLeft: "2 days",
    proposer: "0x1234...5678",
  },
  {
    id: 2,
    title: "Add Support for Video AI Models",
    description: "Integrate video generation AI models into the platform marketplace",
    status: "passed",
    votesFor: 18900,
    votesAgainst: 2100,
    totalVotes: 21000,
    quorum: 20000,
    timeLeft: "Ended",
    proposer: "0xabcd...efgh",
  },
  {
    id: 3,
    title: "Treasury Allocation for Marketing",
    description: "Allocate 100,000 ALX tokens from treasury for marketing initiatives",
    status: "failed",
    votesFor: 8500,
    votesAgainst: 14200,
    totalVotes: 22700,
    quorum: 20000,
    timeLeft: "Ended",
    proposer: "0x9876...5432",
  },
]

export function DAOGovernance() {
  const [userStake, setUserStake] = useState(5000)
  const [votingPower, setVotingPower] = useState(5000)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-500"
      case "passed":
        return "bg-green-500"
      case "failed":
        return "bg-red-500"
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
      default:
        return <Vote className="h-4 w-4" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">DAO Governance</h1>
          <p className="text-muted-foreground">Participate in Alx ecosystem governance</p>
        </div>
        <Button className="gradient-bg">
          <Plus className="h-4 w-4 mr-2" />
          Create Proposal
        </Button>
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
          <TabsTrigger value="staking">Staking</TabsTrigger>
          <TabsTrigger value="treasury">Treasury</TabsTrigger>
          <TabsTrigger value="delegates">Delegates</TabsTrigger>
        </TabsList>

        <TabsContent value="proposals" className="space-y-4">
          {proposals.map((proposal) => (
            <Card key={proposal.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className={`${getStatusColor(proposal.status)} text-white`}>
                        {getStatusIcon(proposal.status)}
                        <span className="ml-1 capitalize">{proposal.status}</span>
                      </Badge>
                      <span className="text-sm text-muted-foreground">#{proposal.id}</span>
                    </div>
                    <CardTitle className="text-xl">{proposal.title}</CardTitle>
                    <p className="text-muted-foreground">{proposal.description}</p>
                    <div className="text-sm text-muted-foreground">Proposed by {proposal.proposer}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">Time Left</div>
                    <div className="font-medium">{proposal.timeLeft}</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Votes For: {proposal.votesFor.toLocaleString()}</span>
                    <span>Votes Against: {proposal.votesAgainst.toLocaleString()}</span>
                  </div>
                  <Progress value={(proposal.votesFor / proposal.totalVotes) * 100} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Total Votes: {proposal.totalVotes.toLocaleString()}</span>
                    <span>Quorum: {proposal.quorum.toLocaleString()}</span>
                  </div>
                </div>

                {proposal.status === "active" && (
                  <div className="flex space-x-2">
                    <Button variant="outline" className="flex-1 bg-transparent">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Vote For
                    </Button>
                    <Button variant="outline" className="flex-1 bg-transparent">
                      <XCircle className="h-4 w-4 mr-2" />
                      Vote Against
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="staking">
          <Card>
            <CardHeader>
              <CardTitle>Stake ALX Tokens</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-12 text-muted-foreground">
                <Coins className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Staking interface coming soon</p>
                <p className="text-sm">Stake ALX tokens to earn rewards and voting power</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="treasury">
          <Card>
            <CardHeader>
              <CardTitle>Treasury Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-12 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Treasury dashboard coming soon</p>
                <p className="text-sm">View treasury balance and allocation proposals</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delegates">
          <Card>
            <CardHeader>
              <CardTitle>Delegate Voting Power</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-12 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Delegation interface coming soon</p>
                <p className="text-sm">Delegate your voting power to trusted community members</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
