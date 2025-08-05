import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Web3Provider } from "@/components/web3-provider"
import { AppProvider } from "@/components/app-provider"
import { AnalyticsProvider } from "@/components/analytics-provider"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Alx - Decentralized AI Studio & NFT Marketplace",
  description: "Your AI, Your Rules — No Middlemen. Create, own, and monetize AI models as NFTs.",
  icons: {
    icon: "/logo-alx.png",
  },
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <Web3Provider>
            <AppProvider>
              <AnalyticsProvider>
                <Suspense fallback={null}>
                  {children}
                  <Toaster />
                </Suspense>
              </AnalyticsProvider>
            </AppProvider>
          </Web3Provider>
        </ThemeProvider>
      </body>
    </html>
  )
}
