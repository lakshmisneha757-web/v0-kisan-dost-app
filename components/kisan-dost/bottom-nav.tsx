"use client"

import { Home, MessageCircle, Sprout, TrendingUp, Calendar } from "lucide-react"
import type { TabType } from "@/app/page"
import { cn } from "@/lib/utils"

interface BottomNavProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
}

const navItems = [
  { id: "home" as const, label: "హోమ్", icon: Home },
  { id: "chat" as const, label: "చాట్", icon: MessageCircle },
  { id: "crops" as const, label: "పంటలు", icon: Sprout },
  { id: "market" as const, label: "మార్కెట్", icon: TrendingUp },
  { id: "calendar" as const, label: "క్యాలెండర్", icon: Calendar },
]

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="flex items-center justify-around py-2 px-2 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all min-w-[60px]",
                isActive 
                  ? "text-emerald-600" 
                  : "text-gray-400 hover:text-gray-600"
              )}
            >
              <item.icon className={cn("w-6 h-6", isActive && "stroke-[2.5px]")} />
              <span className={cn(
                "text-[10px] font-medium",
                isActive && "font-semibold"
              )}>{item.label}</span>
              {isActive && (
                <div className="w-6 h-1 bg-emerald-500 rounded-full mt-0.5" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
