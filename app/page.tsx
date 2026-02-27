"use client"

import { useState } from "react"
import { Dashboard } from "@/components/kisan-dost/dashboard"
import { ChatInterface } from "@/components/kisan-dost/chat-interface"
import { MyCrops } from "@/components/kisan-dost/my-crops"
import { MarketPrices } from "@/components/kisan-dost/market-prices"
import { FarmCalendar } from "@/components/kisan-dost/farm-calendar"
import { BottomNav } from "@/components/kisan-dost/bottom-nav"

export type TabType = "home" | "chat" | "crops" | "market" | "calendar"

export default function KisanDostApp() {
  const [activeTab, setActiveTab] = useState<TabType>("home")

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-lg mx-auto">
      <main className="flex-1 pb-20 overflow-auto px-4 pt-4">
        {activeTab === "home" && <Dashboard onNavigate={setActiveTab} />}
        {activeTab === "chat" && <ChatInterface />}
        {activeTab === "crops" && <MyCrops />}
        {activeTab === "market" && <MarketPrices />}
        {activeTab === "calendar" && <FarmCalendar />}
      </main>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
