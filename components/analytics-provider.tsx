"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface AnalyticsData {
  userEngagement: {
    dailyActiveUsers: number
    weeklyActiveUsers: number
    monthlyActiveUsers: number
    averageSessionDuration: number
    bounceRate: number
  }
  modelMetrics: {
    totalModels: number
    activeModels: number
    topPerformingModels: Array<{
      id: string
      name: string
      usage: number
      revenue: number
      rating: number
    }>
    categoryDistribution: Array<{
      category: string
      count: number
      percentage: number
    }>
  }
  marketplaceMetrics: {
    totalVolume: number
    totalTransactions: number
    averagePrice: number
    topSellers: Array<{
      address: string
      volume: number
      sales: number
    }>
    priceHistory: Array<{
      date: string
      price: number
      volume: number
    }>
  }
  revenueMetrics: {
    totalRevenue: number
    monthlyRevenue: number
    revenueGrowth: number
    revenueByCategory: Array<{
      category: string
      revenue: number
      percentage: number
    }>
  }
}

interface AnalyticsContextType {
  analytics: AnalyticsData
  trackEvent: (event: string, properties?: Record<string, any>) => void
  trackPageView: (page: string) => void
  trackModelUsage: (modelId: string, usage: string) => void
  trackTransaction: (type: string, amount: number, asset: string) => void
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined)

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    userEngagement: {
      dailyActiveUsers: 1247,
      weeklyActiveUsers: 5832,
      monthlyActiveUsers: 18456,
      averageSessionDuration: 24.5,
      bounceRate: 0.32,
    },
    modelMetrics: {
      totalModels: 1234,
      activeModels: 987,
      topPerformingModels: [
        { id: "gpt-4-turbo", name: "GPT-4 Turbo", usage: 15420, revenue: 38.5, rating: 4.9 },
        { id: "dall-e-3", name: "DALL-E 3 Pro", usage: 8930, revenue: 22.3, rating: 4.8 },
        { id: "whisper-large", name: "Whisper Large V3", usage: 5670, revenue: 15.2, rating: 4.7 },
      ],
      categoryDistribution: [
        { category: "Language Models", count: 456, percentage: 37 },
        { category: "Image Generation", count: 321, percentage: 26 },
        { category: "Code Generation", count: 234, percentage: 19 },
        { category: "Audio Processing", count: 123, percentage: 10 },
        { category: "Video Generation", count: 100, percentage: 8 },
      ],
    },
    marketplaceMetrics: {
      totalVolume: 789.5,
      totalTransactions: 3456,
      averagePrice: 0.228,
      topSellers: [
        { address: "0x1234...5678", volume: 45.2, sales: 123 },
        { address: "0xabcd...efgh", volume: 38.7, sales: 98 },
        { address: "0x9876...5432", volume: 32.1, sales: 87 },
      ],
      priceHistory: [
        { date: "2024-01-01", price: 0.15, volume: 12.3 },
        { date: "2024-01-02", price: 0.18, volume: 15.7 },
        { date: "2024-01-03", price: 0.22, volume: 18.9 },
        { date: "2024-01-04", price: 0.25, volume: 22.1 },
        { date: "2024-01-05", price: 0.23, volume: 19.8 },
      ],
    },
    revenueMetrics: {
      totalRevenue: 156.8,
      monthlyRevenue: 23.4,
      revenueGrowth: 0.24,
      revenueByCategory: [
        { category: "Model Sales", revenue: 89.2, percentage: 57 },
        { category: "Rentals", revenue: 34.5, percentage: 22 },
        { category: "Marketplace Fees", revenue: 23.1, percentage: 15 },
        { category: "Staking Rewards", revenue: 10.0, percentage: 6 },
      ],
    },
  })

  const trackEvent = (event: string, properties?: Record<string, any>) => {
    console.log("Analytics Event:", event, properties)
    // In production, send to analytics service
  }

  const trackPageView = (page: string) => {
    console.log("Page View:", page)
    // In production, send to analytics service
  }

  const trackModelUsage = (modelId: string, usage: string) => {
    console.log("Model Usage:", modelId, usage)
    // In production, update model usage metrics
  }

  const trackTransaction = (type: string, amount: number, asset: string) => {
    console.log("Transaction:", type, amount, asset)
    // In production, update transaction metrics
  }

  return (
    <AnalyticsContext.Provider
      value={{
        analytics,
        trackEvent,
        trackPageView,
        trackModelUsage,
        trackTransaction,
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  )
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext)
  if (context === undefined) {
    throw new Error("useAnalytics must be used within an AnalyticsProvider")
  }
  return context
}
