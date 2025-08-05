import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { MarketplaceComponent } from "@/components/marketplace-page"

export default function Marketplace() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <MarketplaceComponent />
        </main>
      </div>
    </div>
  )
}
