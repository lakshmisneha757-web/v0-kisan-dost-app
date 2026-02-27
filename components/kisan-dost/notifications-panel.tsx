"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, Cloud, Sprout, Bell, Check } from "lucide-react"
import { Language } from "@/lib/auth-context"

interface NotificationsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  language: Language
}

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        notifications: "నోటిఫికేషన్లు",
        today: "ఈరోజు",
        yesterday: "నిన్న",
        markAllRead: "అన్నీ చదివినట్లు గుర్తించు",
        noNotifications: "కొత్త నోటిఫికేషన్లు లేవు",
      }
    case "hindi":
      return {
        notifications: "सूचनाएं",
        today: "आज",
        yesterday: "कल",
        markAllRead: "सभी पढ़ा हुआ चिह्नित करें",
        noNotifications: "कोई नई सूचनाएं नहीं",
      }
    default:
      return {
        notifications: "Notifications",
        today: "Today",
        yesterday: "Yesterday",
        markAllRead: "Mark all as read",
        noNotifications: "No new notifications",
      }
  }
}

const getNotifications = (language: Language) => {
  const notifications = {
    telugu: [
      { id: 1, type: "price", icon: TrendingUp, color: "text-green-600", bg: "bg-green-100", title: "టమాటో ధర పెరిగింది", message: "విజయవాడలో టమాటో ధర 15% పెరిగింది - ₹45/kg", time: "30 నిమిషాల క్రితం", unread: true },
      { id: 2, type: "weather", icon: Cloud, color: "text-blue-600", bg: "bg-blue-100", title: "వర్షం అంచనా", message: "రేపు మీ ప్రాంతంలో వర్షం పడే అవకాశం ఉంది", time: "2 గంటల క్రితం", unread: true },
      { id: 3, type: "price", icon: TrendingDown, color: "text-red-600", bg: "bg-red-100", title: "ఉల్లి ధర తగ్గింది", message: "గుంటూరులో ఉల్లి ధర 8% తగ్గింది - ₹28/kg", time: "5 గంటల క్రితం", unread: false },
      { id: 4, type: "crop", icon: Sprout, color: "text-emerald-600", bg: "bg-emerald-100", title: "నీరు పెట్టే సమయం", message: "మీ గోధుమ పొలానికి ఈరోజు నీరు పెట్టాలి", time: "నిన్న", unread: false },
    ],
    hindi: [
      { id: 1, type: "price", icon: TrendingUp, color: "text-green-600", bg: "bg-green-100", title: "टमाटर का भाव बढ़ा", message: "विजयवाड़ा में टमाटर का भाव 15% बढ़ा - ₹45/kg", time: "30 मिनट पहले", unread: true },
      { id: 2, type: "weather", icon: Cloud, color: "text-blue-600", bg: "bg-blue-100", title: "बारिश का अनुमान", message: "कल आपके क्षेत्र में बारिश होने की संभावना है", time: "2 घंटे पहले", unread: true },
      { id: 3, type: "price", icon: TrendingDown, color: "text-red-600", bg: "bg-red-100", title: "प्याज का भाव गिरा", message: "गुंटूर में प्याज का भाव 8% गिरा - ₹28/kg", time: "5 घंटे पहले", unread: false },
      { id: 4, type: "crop", icon: Sprout, color: "text-emerald-600", bg: "bg-emerald-100", title: "सिंचाई का समय", message: "आज आपके गेहूं के खेत में पानी देना है", time: "कल", unread: false },
    ],
    english: [
      { id: 1, type: "price", icon: TrendingUp, color: "text-green-600", bg: "bg-green-100", title: "Tomato price increased", message: "Tomato price up 15% in Vijayawada - Rs.45/kg", time: "30 mins ago", unread: true },
      { id: 2, type: "weather", icon: Cloud, color: "text-blue-600", bg: "bg-blue-100", title: "Rain forecast", message: "Rain expected in your area tomorrow", time: "2 hours ago", unread: true },
      { id: 3, type: "price", icon: TrendingDown, color: "text-red-600", bg: "bg-red-100", title: "Onion price dropped", message: "Onion price down 8% in Guntur - Rs.28/kg", time: "5 hours ago", unread: false },
      { id: 4, type: "crop", icon: Sprout, color: "text-emerald-600", bg: "bg-emerald-100", title: "Irrigation time", message: "Water your wheat field today", time: "Yesterday", unread: false },
    ],
  }
  return notifications[language]
}

export function NotificationsPanel({ open, onOpenChange, language }: NotificationsPanelProps) {
  const texts = getTexts(language)
  const notifications = getNotifications(language)
  const unreadCount = notifications.filter(n => n.unread).length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm mx-4 rounded-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Bell className="w-5 h-5" />
              {texts.notifications}
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </DialogTitle>
            <Button variant="ghost" size="sm" className="text-xs text-emerald-600">
              <Check className="w-3 h-3 mr-1" />
              {texts.markAllRead}
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto -mx-6 px-6 space-y-2 py-2">
          {notifications.map((notification) => {
            const Icon = notification.icon
            return (
              <div
                key={notification.id}
                className={`p-3 rounded-xl border ${notification.unread ? "bg-emerald-50/50 border-emerald-100" : "bg-white border-gray-100"}`}
              >
                <div className="flex gap-3">
                  <div className={`w-10 h-10 rounded-full ${notification.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${notification.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-medium text-gray-800 truncate">{notification.title}</h4>
                      {notification.unread && (
                        <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{notification.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}
