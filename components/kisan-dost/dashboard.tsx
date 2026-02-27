"use client"

import { Card, CardContent } from "@/components/ui/card"
import { 
  Sun, 
  Droplets, 
  Wind, 
  MessageCircle,
  Sprout,
  TrendingUp,
  Calendar,
  Bell,
  Settings,
  Cloud,
  Camera
} from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TabType } from "@/app/page"
import { Language } from "@/lib/auth-context"

interface DashboardProps {
  onNavigate: (tab: TabType) => void
  userName?: string
}

const getQuickActions = (language: Language) => {
  const labels = {
    telugu: {
      askKisan: "కిసాన్ దోస్తును అడగండి",
      plantDoctor: "మొక్కల డాక్టర్",
      myCrops: "నా పంటలు",
      market: "మార్కెట్ ధరలు",
      calendar: "వ్యవసాయ క్యాలెండర్",
      weather: "వాతావరణం",
    },
    hindi: {
      askKisan: "किसान दोस्त से पूछें",
      plantDoctor: "पौधा डॉक्टर",
      myCrops: "मेरी फसलें",
      market: "मंडी भाव",
      calendar: "कृषि कैलेंडर",
      weather: "मौसम",
    },
    english: {
      askKisan: "Ask Kisan Dost",
      plantDoctor: "Plant Doctor",
      myCrops: "My Crops",
      market: "Market Prices",
      calendar: "Farm Calendar",
      weather: "Weather",
    },
  }

  const l = labels[language]
  
  return [
    { id: "chat" as TabType, icon: MessageCircle, label: l.askKisan, labelEn: "Kisan Dost", bgColor: "bg-red-50", iconBg: "bg-red-100", textColor: "text-red-600" },
    { id: "chat" as TabType, icon: Camera, label: l.plantDoctor, labelEn: "Plant Doctor", bgColor: "bg-orange-50", iconBg: "bg-orange-100", textColor: "text-orange-600" },
    { id: "crops" as TabType, icon: Sprout, label: l.myCrops, labelEn: "Crops", bgColor: "bg-green-50", iconBg: "bg-green-100", textColor: "text-green-600" },
    { id: "market" as TabType, icon: TrendingUp, label: l.market, labelEn: "Market", bgColor: "bg-blue-50", iconBg: "bg-blue-100", textColor: "text-blue-600" },
    { id: "calendar" as TabType, icon: Calendar, label: l.calendar, labelEn: "Calendar", bgColor: "bg-purple-50", iconBg: "bg-purple-100", textColor: "text-purple-600" },
    { id: "home" as TabType, icon: Cloud, label: l.weather, labelEn: "Weather", bgColor: "bg-orange-50", iconBg: "bg-orange-100", textColor: "text-orange-500" },
  ]
}

const getGreeting = (language: Language) => {
  switch (language) {
    case "telugu": return "నమస్కారం"
    case "hindi": return "नमस्ते"
    default: return "Hello"
  }
}

const getHelpText = (language: Language) => {
  switch (language) {
    case "telugu": return "నేను మీకు ఎలా సహాయం చేయగలను?"
    case "hindi": return "मैं आपकी कैसे मदद कर सकता हूं?"
    default: return "How can I help you?"
  }
}

export function Dashboard({ onNavigate, userName = "Farmer" }: DashboardProps) {
  // Get language from localStorage (set during login)
  const language = (typeof window !== "undefined" ? localStorage.getItem("kisan-dost-language") : "telugu") as Language || "telugu"
  const quickActions = getQuickActions(language)
  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Green Header */}
      <div className="bg-emerald-500 text-white px-4 pt-4 pb-8 -mx-4 -mt-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm opacity-90">{getGreeting(language)}</p>
            <h1 className="text-xl font-semibold">{userName}</h1>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 h-9 w-9">
              <Bell className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 h-9 w-9">
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Weather Card */}
        <Card className="bg-emerald-400 border-0 shadow-none">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sun className="h-14 w-14 text-yellow-300" strokeWidth={1.5} />
                <div>
                  <p className="text-4xl font-bold text-white">32°C</p>
                  <p className="text-sm text-white/90">Sunny</p>
                </div>
              </div>
              <div className="text-right space-y-1">
                <div className="flex items-center justify-end gap-1.5 text-sm text-white/90">
                  <Droplets className="h-4 w-4" />
                  <span>65%</span>
                </div>
                <div className="flex items-center justify-end gap-1.5 text-sm text-white/90">
                  <Wind className="h-4 w-4" />
                  <span>12 km/h</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-white/80 mt-2">Andhra Pradesh, India</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content with rounded top */}
      <div className="flex-1 bg-white rounded-t-3xl -mt-4 px-4 pt-6 pb-4 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
        {/* How can I help you section */}
        <h2 className="text-lg font-semibold text-gray-800 mb-4">{getHelpText(language)}</h2>
        
        {/* Quick Actions Grid - 3 columns */}
        <div className="grid grid-cols-3 gap-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <Card
                key={index}
                className={`cursor-pointer border-0 shadow-sm hover:shadow-md transition-all active:scale-[0.98] ${action.bgColor}`}
                onClick={() => onNavigate(action.id)}
              >
                <CardContent className="p-3 flex flex-col items-center text-center gap-2">
                  <div className={`p-3 rounded-full ${action.iconBg}`}>
                    <Icon className={`h-6 w-6 ${action.textColor}`} />
                  </div>
                  <div>
                    <p className={`font-medium text-xs leading-tight ${action.textColor}`}>{action.label}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{action.labelEn}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
