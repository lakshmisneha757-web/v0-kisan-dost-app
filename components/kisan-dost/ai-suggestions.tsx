"use client"

import { useState, useEffect } from "react"
import { Sparkles, ArrowRight, Droplets, Bug, TrendingUp, Sun } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Language } from "@/lib/auth-context"
import { cn } from "@/lib/utils"
import type { TabType } from "@/app/page"

interface AISuggestionsProps {
  language: Language
  onNavigate: (tab: TabType) => void
}

interface Suggestion {
  id: string
  icon: typeof Sparkles
  title: string
  description: string
  action: TabType
  actionLabel: string
  bgColor: string
  iconColor: string
  borderColor: string
}

const getSuggestions = (language: Language): Suggestion[] => {
  const now = new Date()
  const hour = now.getHours()
  const month = now.getMonth()

  // Season-aware suggestions
  const isRabi = month >= 9 || month <= 2
  const isKharif = month >= 5 && month <= 9
  const isMorning = hour >= 5 && hour < 12
  const isEvening = hour >= 16 && hour < 20

  const suggestions: Suggestion[] = []

  if (language === "telugu") {
    if (isMorning) {
      suggestions.push({
        id: "morning-water",
        icon: Droplets,
        title: "ఉదయం నీటిపారుదల",
        description: "ఈరోజు ఉదయం పంటలకు నీరు పెట్టడానికి మంచి సమయం. ఉష్ణోగ్రత తక్కువగా ఉంది.",
        action: "chat",
        actionLabel: "మరింత తెలుసుకోండి",
        bgColor: "bg-sky-50",
        iconColor: "text-sky-600",
        borderColor: "border-sky-100",
      })
    }
    if (isEvening) {
      suggestions.push({
        id: "evening-pest",
        icon: Bug,
        title: "సాయంత్రం పురుగుల తనిఖీ",
        description: "సాయంత్రం పురుగులు ఎక్కువగా సక్రియంగా ఉంటాయి. మీ పంటలను తనిఖీ చేయండి.",
        action: "plant-doctor",
        actionLabel: "మొక్కల డాక్టర్",
        bgColor: "bg-amber-50",
        iconColor: "text-amber-600",
        borderColor: "border-amber-100",
      })
    }
    suggestions.push({
      id: "market-trend",
      icon: TrendingUp,
      title: "మార్కెట్ ధరల నవీకరణ",
      description: isRabi
        ? "గోధుమ మరియు ఉల్లి ధరలు పెరుగుతున్నాయి. ఈ వారం మార్కెట్ ధోరణులు చూడండి."
        : "వరి మరియు పత్తి ధరలు మారుతున్నాయి. తాజా ధరలు చూడండి.",
      action: "market",
      actionLabel: "ధరలు చూడండి",
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      borderColor: "border-emerald-100",
    })
    suggestions.push({
      id: "season-tip",
      icon: Sun,
      title: isRabi ? "రబీ సీజన్ చిట్కా" : isKharif ? "ఖరీఫ్ సీజన్ చిట్కా" : "వేసవి చిట్కా",
      description: isRabi
        ? "గోధుమ, శనగ, ఆవాలు పంటలకు ఇది మంచి సమయం. నేల తయారీ ప్రారంభించండి."
        : isKharif
          ? "వరి, పత్తి, సోయాబీన్ పంటలకు సిద్ధంగా ఉండండి."
          : "పుచ్చ, దోసకాయ, మూంగ్ పండించడానికి మంచి సమయం.",
      action: "chat",
      actionLabel: "AI సలహా పొందండి",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
      borderColor: "border-orange-100",
    })
  } else if (language === "hindi") {
    if (isMorning) {
      suggestions.push({
        id: "morning-water",
        icon: Droplets,
        title: "सुबह की सिंचाई",
        description: "आज सुबह फसलों को पानी देने का अच्छा समय है। तापमान कम है।",
        action: "chat",
        actionLabel: "और जानें",
        bgColor: "bg-sky-50",
        iconColor: "text-sky-600",
        borderColor: "border-sky-100",
      })
    }
    if (isEvening) {
      suggestions.push({
        id: "evening-pest",
        icon: Bug,
        title: "शाम की कीट जांच",
        description: "शाम को कीट अधिक सक्रिय होते हैं। अपनी फसलों की जांच करें।",
        action: "plant-doctor",
        actionLabel: "प्लांट डॉक्टर",
        bgColor: "bg-amber-50",
        iconColor: "text-amber-600",
        borderColor: "border-amber-100",
      })
    }
    suggestions.push({
      id: "market-trend",
      icon: TrendingUp,
      title: "मंडी भाव अपडेट",
      description: isRabi
        ? "गेहूं और प्याज के भाव बढ़ रहे हैं। इस हफ्ते के रुझान देखें।"
        : "धान और कपास के भाव बदल रहे हैं। ताजा भाव देखें।",
      action: "market",
      actionLabel: "भाव देखें",
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      borderColor: "border-emerald-100",
    })
    suggestions.push({
      id: "season-tip",
      icon: Sun,
      title: isRabi ? "रबी सीजन टिप" : isKharif ? "खरीफ सीजन टिप" : "गर्मी की टिप",
      description: isRabi
        ? "गेहूं, चना, सरसों की फसलों के लिए अच्छा समय है।"
        : isKharif
          ? "धान, कपास, सोयाबीन की फसलों के लिए तैयार रहें।"
          : "तरबूज, खीरा, मूंग उगाने का अच्छा समय है।",
      action: "chat",
      actionLabel: "AI सलाह लें",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
      borderColor: "border-orange-100",
    })
  } else {
    if (isMorning) {
      suggestions.push({
        id: "morning-water",
        icon: Droplets,
        title: "Morning Irrigation",
        description: "Good time to water crops this morning. Temperature is low for better absorption.",
        action: "chat",
        actionLabel: "Learn More",
        bgColor: "bg-sky-50",
        iconColor: "text-sky-600",
        borderColor: "border-sky-100",
      })
    }
    if (isEvening) {
      suggestions.push({
        id: "evening-pest",
        icon: Bug,
        title: "Evening Pest Check",
        description: "Pests are more active in the evening. Check your crops for signs of damage.",
        action: "plant-doctor",
        actionLabel: "Plant Doctor",
        bgColor: "bg-amber-50",
        iconColor: "text-amber-600",
        borderColor: "border-amber-100",
      })
    }
    suggestions.push({
      id: "market-trend",
      icon: TrendingUp,
      title: "Market Price Update",
      description: isRabi
        ? "Wheat and onion prices are rising. Check this week's market trends."
        : "Rice and cotton prices are changing. See the latest rates.",
      action: "market",
      actionLabel: "View Prices",
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      borderColor: "border-emerald-100",
    })
    suggestions.push({
      id: "season-tip",
      icon: Sun,
      title: isRabi ? "Rabi Season Tip" : isKharif ? "Kharif Season Tip" : "Summer Tip",
      description: isRabi
        ? "Great time for wheat, chickpea, and mustard. Start soil preparation."
        : isKharif
          ? "Get ready for rice, cotton, and soybean season."
          : "Good time to grow watermelon, cucumber, and moong.",
      action: "chat",
      actionLabel: "Get AI Advice",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
      borderColor: "border-orange-100",
    })
  }

  return suggestions.slice(0, 3)
}

const getSectionTitle = (language: Language) => {
  switch (language) {
    case "telugu": return "AI సూచనలు"
    case "hindi": return "AI सुझाव"
    default: return "AI Suggestions"
  }
}

export function AISuggestions({ language, onNavigate }: AISuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setSuggestions(getSuggestions(language))
    const timer = setTimeout(() => setIsVisible(true), 200)
    return () => clearTimeout(timer)
  }, [language])

  if (suggestions.length === 0) return null

  return (
    <div className="mt-6">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
        <h3 className="text-sm font-semibold text-gray-700">{getSectionTitle(language)}</h3>
      </div>

      <div className="space-y-2.5">
        {suggestions.map((suggestion, index) => {
          const Icon = suggestion.icon
          return (
            <Card
              key={suggestion.id}
              className={cn(
                "border cursor-pointer hover:shadow-md transition-all duration-300 active:scale-[0.98]",
                suggestion.borderColor,
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
              )}
              style={{ transitionDelay: `${index * 100}ms` }}
              onClick={() => onNavigate(suggestion.action)}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", suggestion.bgColor)}>
                    <Icon className={cn("w-4.5 h-4.5", suggestion.iconColor)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm">{suggestion.title}</p>
                    <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{suggestion.description}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className={cn("text-xs font-medium", suggestion.iconColor)}>{suggestion.actionLabel}</span>
                      <ArrowRight className={cn("w-3 h-3", suggestion.iconColor)} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
