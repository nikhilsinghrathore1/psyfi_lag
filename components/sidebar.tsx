"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, Zap, Settings, ShoppingBag, Vote, Wallet, TrendingUp, Users, FileText } from "lucide-react"
import Image from "next/image"

const sidebarItems = [
  { name: "Home", href: "/", icon: Home, description: "Discover featured content" },
  { name: "AI Studio", href: "/studio", icon: Zap, description: "Create with AI" },
  { name: "Marketplace", href: "/marketplace", icon: ShoppingBag, description: "Buy & sell NFTs" },
  { name: "My Assets", href: "/my-assets", icon: Wallet, description: "Manage your collection" },
  { name: "DAO", href: "/dao", icon: Vote, description: "Governance & voting" },
  { name: "Analytics", href: "/analytics", icon: TrendingUp, description: "Track performance" },
  { name: "Community", href: "/community", icon: Users, description: "Connect with creators" },
  { name: "Docs", href: "/docs", icon: FileText, description: "Learn & guides" },
  { name: "Settings", href: "/settings", icon: Settings, description: "Account settings" },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-border">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="relative">
            <Image
              src="/logo-alx.png"
              alt="Alx Logo"
              width={40}
              height={40}
              className="rounded-lg group-hover:scale-105 transition-transform"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold gradient-text">Alx</h1>
            <p className="text-xs text-muted-foreground">Decentralized AI Studio</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {sidebarItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium transition-all group",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-colors",
                  isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground",
                )}
              />
              <div className="flex-1">
                <div className={cn("font-medium", isActive ? "text-primary-foreground" : "text-foreground")}>
                  {item.name}
                </div>
                <div className={cn("text-xs", isActive ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {item.description}
                </div>
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground text-center">
          <p>© 2024 Alx Platform</p>
          <p>Decentralized AI for All</p>
        </div>
      </div>
    </div>
  )
}
