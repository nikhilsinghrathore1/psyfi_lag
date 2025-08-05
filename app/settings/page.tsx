import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { SettingsPage } from "@/components/settings-page"

export default function Settings() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <SettingsPage />
        </main>
      </div>
    </div>
  )
}
