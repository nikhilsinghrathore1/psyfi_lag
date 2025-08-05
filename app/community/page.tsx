import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { CommunityPage } from "@/components/community-page"

export default function Community() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <CommunityPage />
        </main>
      </div>
    </div>
  )
}
