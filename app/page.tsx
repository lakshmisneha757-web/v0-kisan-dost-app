"use client"

import { useState } from "react"
import { Dashboard } from "@/components/kisan-dost/dashboard"
import { ChatInterface } from "@/components/kisan-dost/chat-interface"
import { CropPlanning } from "@/components/kisan-dost/crop-planning"
import { MarketPrices } from "@/components/kisan-dost/market-prices"
import { BottomNav } from "@/components/kisan-dost/bottom-nav"

export type TabType = "home" | "chat" | "crops" | "market"

export default function KisanDostApp() {
  const [activeTab, setActiveTab] = useState<TabType>("home")

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 pb-20 overflow-auto">
        {activeTab === "home" && <Dashboard onNavigate={setActiveTab} />}
        {activeTab === "chat" && <ChatInterface />}
        {activeTab === "crops" && <CropPlanning />}
        {activeTab === "market" && <MarketPrices />}
      </main>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
