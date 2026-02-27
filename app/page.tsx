"use client"

import { useState, useEffect } from "react"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { AIWelcome } from "@/components/kisan-dost/ai-welcome"
import { LoginPage } from "@/components/kisan-dost/login-page"
import { Dashboard } from "@/components/kisan-dost/dashboard"
import { ChatInterface } from "@/components/kisan-dost/chat-interface"
import { MyCrops } from "@/components/kisan-dost/my-crops"
import { MarketPrices } from "@/components/kisan-dost/market-prices"
import { FarmCalendar } from "@/components/kisan-dost/farm-calendar"
import { PlantDoctor } from "@/components/kisan-dost/plant-doctor"
import { BottomNav } from "@/components/kisan-dost/bottom-nav"
import { FloatingAuraButton } from "@/components/kisan-dost/floating-aura-button"

export type TabType = "home" | "chat" | "crops" | "market" | "calendar" | "plant-doctor"

function AppContent() {
  const { isAuthenticated, user, language } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>("home")
  const [hasSeenWelcome, setHasSeenWelcome] = useState<boolean | null>(null)

  useEffect(() => {
    const seen = localStorage.getItem("kisan-dost-welcome-seen")
    setHasSeenWelcome(!!seen)
  }, [])

  // Loading state
  if (hasSeenWelcome === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  // AI Welcome screen for first-time users
  if (!hasSeenWelcome) {
    return (
      <AIWelcome
        onGetStarted={() => {
          localStorage.setItem("kisan-dost-welcome-seen", "true")
          setHasSeenWelcome(true)
        }}
      />
    )
  }

  // Login screen
  if (!isAuthenticated) {
    return <LoginPage />
  }

  // Main app with floating Aura AI button
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-lg mx-auto">
      <main className="flex-1 pb-20 overflow-auto px-4 pt-4">
        {activeTab === "home" && <Dashboard onNavigate={setActiveTab} userName={user?.name} />}
        {activeTab === "chat" && <ChatInterface language={language} />}
        {activeTab === "crops" && <MyCrops language={language} />}
        {activeTab === "market" && <MarketPrices language={language} />}
        {activeTab === "calendar" && <FarmCalendar language={language} />}
        {activeTab === "plant-doctor" && <PlantDoctor language={language} />}
      </main>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} language={language} />

      {/* Floating Aura AI Assistant - available on all screens except chat */}
      {activeTab !== "chat" && <FloatingAuraButton language={language} />}
    </div>
  )
}

export default function KisanDostApp() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
