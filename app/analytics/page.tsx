import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { AnalyticsPage } from "@/components/analytics-page"

export default function Analytics() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <AnalyticsPage />
        </main>
      </div>
    </div>
  )
}
