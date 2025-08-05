"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useToast } from "@/hooks/use-toast"

interface Web3ContextType {
  account: string | null
  isConnected: boolean
  isConnecting: boolean
  balance: string
  alxBalance: string
  networkId: number
  connect: () => Promise<void>
  disconnect: () => void
  switchNetwork: (networkId: number) => Promise<void>
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined)

export function Web3Provider({ children }: { children: ReactNode }) {
  const { toast } = useToast()
  const [account, setAccount] = useState<string | null>(null)
  const [balance, setBalance] = useState("0")
  const [alxBalance, setAlxBalance] = useState("0")
  const [networkId, setNetworkId] = useState(137) // Polygon mainnet
  const [isConnecting, setIsConnecting] = useState(false)

  const connect = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        setIsConnecting(true)
        toast({
          title: "Connecting Wallet...",
          description: "Please approve the connection in your wallet",
        })

        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        })

        setAccount(accounts[0])
        setBalance("1.234") // Mock balance
        setAlxBalance("5000") // Mock ALX balance

        toast({
          title: "Wallet Connected!",
          description: `Connected to ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`,
        })
      } catch (error) {
        console.error("Failed to connect wallet:", error)
        toast({
          title: "Connection Failed",
          description: "Failed to connect to your wallet",
          variant: "destructive",
        })
      } finally {
        setIsConnecting(false)
      }
    } else {
      toast({
        title: "Wallet Not Found",
        description: "Please install MetaMask or another Web3 wallet",
        variant: "destructive",
      })
    }
  }

  const disconnect = () => {
    setAccount(null)
    setBalance("0")
    setAlxBalance("0")
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected",
    })
  }

  const switchNetwork = async (targetNetworkId: number) => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: `0x${targetNetworkId.toString(16)}` }],
        })
        setNetworkId(targetNetworkId)
        toast({
          title: "Network Switched",
          description: `Switched to network ${targetNetworkId}`,
        })
      } catch (error) {
        console.error("Failed to switch network:", error)
        toast({
          title: "Network Switch Failed",
          description: "Failed to switch network",
          variant: "destructive",
        })
      }
    }
  }

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      // Check if already connected
      window.ethereum.request({ method: "eth_accounts" }).then((accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0])
          setBalance("1.234")
          setAlxBalance("5000")
        }
      })

      // Listen for account changes
      window.ethereum.on("accountsChanged", (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0])
        } else {
          disconnect()
        }
      })

      // Listen for network changes
      window.ethereum.on("chainChanged", (chainId: string) => {
        setNetworkId(Number.parseInt(chainId, 16))
      })
    }
  }, [])

  return (
    <Web3Context.Provider
      value={{
        account,
        isConnected: !!account,
        isConnecting,
        balance,
        alxBalance,
        networkId,
        connect,
        disconnect,
        switchNetwork,
      }}
    >
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const context = useContext(Web3Context)
  if (context === undefined) {
    throw new Error("useWeb3 must be used within a Web3Provider")
  }
  return context
}
