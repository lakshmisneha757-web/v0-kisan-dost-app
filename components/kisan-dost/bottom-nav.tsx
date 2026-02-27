"use client"

import { Home, MessageCircle, Sprout, TrendingUp } from "lucide-react"
import type { TabType } from "@/app/page"
import { cn } from "@/lib/utils"

interface BottomNavProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
}

const navItems = [
  { id: "home" as const, label: "Home", labelHi: "होम", icon: Home },
  { id: "chat" as const, label: "Ask AI", labelHi: "पूछें", icon: MessageCircle },
  { id: "crops" as const, label: "Crops", labelHi: "फसल", icon: Sprout },
  { id: "market" as const, label: "Market", labelHi: "मंडी", icon: TrendingUp },
]

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">
      <div className="flex items-center justify-around py-2 px-4 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
