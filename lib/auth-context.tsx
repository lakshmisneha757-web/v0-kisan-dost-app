"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

export type Language = "telugu" | "hindi" | "english"

interface User {
  name: string
  phone: string
  language: Language
}

interface AuthContextType {
  user: User | null
  language: Language
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
  setLanguage: (lang: Language) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [language, setLanguageState] = useState<Language>("telugu")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check localStorage for existing session
    const savedUser = localStorage.getItem("kisan-dost-user")
    const savedLanguage = localStorage.getItem("kisan-dost-language") as Language
    
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    if (savedLanguage) {
      setLanguageState(savedLanguage)
    }
    setIsLoading(false)
  }, [])

  const login = (userData: User) => {
    setUser(userData)
    setLanguageState(userData.language)
    localStorage.setItem("kisan-dost-user", JSON.stringify(userData))
    localStorage.setItem("kisan-dost-language", userData.language)
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("kisan-dost-user")
  }

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("kisan-dost-language", lang)
    if (user) {
      const updatedUser = { ...user, language: lang }
      setUser(updatedUser)
      localStorage.setItem("kisan-dost-user", JSON.stringify(updatedUser))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-emerald-50">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      language, 
      isAuthenticated: !!user, 
      login, 
      logout,
      setLanguage 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

// Translation helper
export const translations = {
  telugu: {
    welcome: "కిసాన్ దోస్త్‌కు స్వాగతం",
    subtitle: "మీ డిజిటల్ వ్యవసాయ సహాయకుడు",
    enterName: "మీ పేరు నమోదు చేయండి",
    enterPhone: "మీ ఫోన్ నంబర్ నమోదు చేయండి",
    sendOtp: "OTP పంపండి",
    verifyOtp: "OTP ధృవీకరించండి",
    enterOtp: "OTP నమోదు చేయండి",
    selectLanguage: "భాష ఎంచుకోండి",
    resendOtp: "OTP మళ్ళీ పంపండి",
    getStarted: "ప్రారంభించండి",
    home: "హోమ్",
    chat: "చాట్",
    crops: "పంటలు",
    market: "మార్కెట్",
    calendar: "క్యాలెండర్",
    greeting: "నమస్కారం",
    askAnything: "వ్యవసాయం గురించి ఏదైనా అడగండి",
    typeQuestion: "మీ ప్రశ్న టైప్ చేయండి...",
    thinking: "ఆలోచిస్తున్నాను...",
    quickQuestions: "త్వరిత ప్రశ్నలు",
    myCrops: "నా పంటలు",
    viewAll: "అన్ని చూడండి",
    todaysTasks: "ఈరోజు పనులు",
    marketPrices: "మార్కెట్ ధరలు",
    enableNotifications: "నోటిఫికేషన్లు ప్రారంభించండి",
    notificationsEnabled: "నోటిఫికేషన్లు ప్రారంభించబడ్డాయి",
  },
  hindi: {
    welcome: "किसान दोस्त में आपका स्वागत है",
    subtitle: "आपका डिजिटल कृषि सहायक",
    enterName: "अपना नाम दर्ज करें",
    enterPhone: "अपना फोन नंबर दर्ज करें",
    sendOtp: "OTP भेजें",
    verifyOtp: "OTP सत्यापित करें",
    enterOtp: "OTP दर्ज करें",
    selectLanguage: "भाषा चुनें",
    resendOtp: "OTP पुनः भेजें",
    getStarted: "शुरू करें",
    home: "होम",
    chat: "चैट",
    crops: "फसलें",
    market: "मार्केट",
    calendar: "कैलेंडर",
    greeting: "नमस्ते",
    askAnything: "खेती के बारे में कुछ भी पूछें",
    typeQuestion: "अपना प्रश्न टाइप करें...",
    thinking: "सोच रहा हूं...",
    quickQuestions: "त्वरित प्रश्न",
    myCrops: "मेरी फसलें",
    viewAll: "सभी देखें",
    todaysTasks: "आज के काम",
    marketPrices: "मंडी भाव",
    enableNotifications: "सूचनाएं सक्षम करें",
    notificationsEnabled: "सूचनाएं सक्षम हैं",
  },
  english: {
    welcome: "Welcome to Kisan Dost",
    subtitle: "Your Digital Farming Assistant",
    enterName: "Enter your name",
    enterPhone: "Enter your phone number",
    sendOtp: "Send OTP",
    verifyOtp: "Verify OTP",
    enterOtp: "Enter OTP",
    selectLanguage: "Select Language",
    resendOtp: "Resend OTP",
    getStarted: "Get Started",
    home: "Home",
    chat: "Chat",
    crops: "Crops",
    market: "Market",
    calendar: "Calendar",
    greeting: "Hello",
    askAnything: "Ask anything about farming",
    typeQuestion: "Type your question...",
    thinking: "Thinking...",
    quickQuestions: "Quick Questions",
    myCrops: "My Crops",
    viewAll: "View All",
    todaysTasks: "Today's Tasks",
    marketPrices: "Market Prices",
    enableNotifications: "Enable Notifications",
    notificationsEnabled: "Notifications Enabled",
  }
}

export function useTranslation() {
  const { language } = useAuth()
  return translations[language]
}
