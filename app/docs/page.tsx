import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { DocsPage } from "@/components/docs-page"

export default function Docs() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <DocsPage />
        </main>
      </div>
    </div>
  )
}
