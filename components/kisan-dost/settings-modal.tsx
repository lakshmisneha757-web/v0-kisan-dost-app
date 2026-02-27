"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth, Language } from "@/lib/auth-context"
import { Globe, Bell, Volume2, LogOut, User } from "lucide-react"

interface SettingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        settings: "సెట్టింగ్స్",
        profile: "ప్రొఫైల్",
        name: "పేరు",
        phone: "ఫోన్ నంబర్",
        language: "భాష",
        notifications: "నోటిఫికేషన్లు",
        marketAlerts: "మార్కెట్ ధర హెచ్చరికలు",
        weatherAlerts: "వాతావరణ హెచ్చరికలు",
        voiceAssistant: "వాయిస్ అసిస్టెంట్",
        autoSpeak: "స్వయంచాలకంగా మాట్లాడండి",
        logout: "లాగ్ అవుట్",
        save: "సేవ్ చేయండి",
      }
    case "hindi":
      return {
        settings: "सेटिंग्स",
        profile: "प्रोफ़ाइल",
        name: "नाम",
        phone: "फोन नंबर",
        language: "भाषा",
        notifications: "सूचनाएं",
        marketAlerts: "बाजार मूल्य अलर्ट",
        weatherAlerts: "मौसम अलर्ट",
        voiceAssistant: "वॉयस असिस्टेंट",
        autoSpeak: "ऑटो स्पीक",
        logout: "लॉग आउट",
        save: "सेव करें",
      }
    default:
      return {
        settings: "Settings",
        profile: "Profile",
        name: "Name",
        phone: "Phone Number",
        language: "Language",
        notifications: "Notifications",
        marketAlerts: "Market Price Alerts",
        weatherAlerts: "Weather Alerts",
        voiceAssistant: "Voice Assistant",
        autoSpeak: "Auto Speak Responses",
        logout: "Logout",
        save: "Save",
      }
  }
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const { user, language, setLanguage, logout } = useAuth()
  const texts = getTexts(language)
  
  const [marketAlerts, setMarketAlerts] = useState(true)
  const [weatherAlerts, setWeatherAlerts] = useState(true)
  const [autoSpeak, setAutoSpeak] = useState(true)

  const handleLanguageChange = (value: Language) => {
    setLanguage(value)
    localStorage.setItem("kisan-dost-language", value)
  }

  const handleLogout = () => {
    logout()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm mx-4 rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-gray-800">
            {texts.settings}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Profile Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
              <User className="w-4 h-4" />
              {texts.profile}
            </div>
            <div className="bg-gray-50 rounded-xl p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{texts.name}</span>
                <span className="text-sm font-medium">{user?.name || "User"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{texts.phone}</span>
                <span className="text-sm font-medium">{user?.phone || "+91 XXXXXXXXXX"}</span>
              </div>
            </div>
          </div>

          {/* Language Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
              <Globe className="w-4 h-4" />
              {texts.language}
            </div>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="telugu">తెలుగు (Telugu)</SelectItem>
                <SelectItem value="hindi">हिंदी (Hindi)</SelectItem>
                <SelectItem value="english">English</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notifications Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
              <Bell className="w-4 h-4" />
              {texts.notifications}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="market-alerts" className="text-sm">{texts.marketAlerts}</Label>
                <Switch 
                  id="market-alerts" 
                  checked={marketAlerts} 
                  onCheckedChange={setMarketAlerts}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="weather-alerts" className="text-sm">{texts.weatherAlerts}</Label>
                <Switch 
                  id="weather-alerts" 
                  checked={weatherAlerts} 
                  onCheckedChange={setWeatherAlerts}
                />
              </div>
            </div>
          </div>

          {/* Voice Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
              <Volume2 className="w-4 h-4" />
              {texts.voiceAssistant}
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-speak" className="text-sm">{texts.autoSpeak}</Label>
              <Switch 
                id="auto-speak" 
                checked={autoSpeak} 
                onCheckedChange={setAutoSpeak}
              />
            </div>
          </div>

          {/* Logout Button */}
          <Button 
            variant="outline" 
            className="w-full text-red-600 border-red-200 hover:bg-red-50"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            {texts.logout}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
