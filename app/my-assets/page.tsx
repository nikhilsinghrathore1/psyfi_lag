import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import MyAssetsComponent from "@/components/my-assets-page"

export default function MyAssetsPage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <MyAssetsComponent />
        </main>
      </div>
    </div>
  )
}
