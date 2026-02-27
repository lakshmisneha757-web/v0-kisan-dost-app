"use client"

import { useState } from "react"
import { Sprout, Phone, User, Globe, ChevronRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth, Language } from "@/lib/auth-context"
import { cn } from "@/lib/utils"

type Step = "language" | "name" | "phone" | "otp"

const languages = [
  { id: "telugu" as Language, name: "తెలుగు", nameEn: "Telugu" },
  { id: "hindi" as Language, name: "हिंदी", nameEn: "Hindi" },
  { id: "english" as Language, name: "English", nameEn: "English" },
]

export function LoginPage() {
  const { login } = useAuth()
  const [step, setStep] = useState<Step>("language")
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("telugu")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState(["", "", "", ""])
  const [isLoading, setIsLoading] = useState(false)
  const [otpSent, setOtpSent] = useState(false)

  const getTexts = () => {
    switch (selectedLanguage) {
      case "telugu":
        return {
          welcome: "కిసాన్ దోస్త్‌కు స్వాగతం",
          subtitle: "మీ డిజిటల్ వ్యవసాయ సహాయకుడు",
          selectLanguage: "మీ భాష ఎంచుకోండి",
          enterName: "మీ పేరు నమోదు చేయండి",
          enterPhone: "మీ ఫోన్ నంబర్ నమోదు చేయండి",
          sendOtp: "OTP పంపండి",
          verifyOtp: "OTP ధృవీకరించండి",
          enterOtp: "SMS ద్వారా వచ్చిన OTP నమోదు చేయండి",
          resendOtp: "OTP మళ్ళీ పంపండి",
          next: "తదుపరి",
          otpSent: "OTP పంపబడింది",
          namePlaceholder: "ఉదా: లక్ష్మి స్నేహ",
          phonePlaceholder: "10 అంకెల ఫోన్ నంబర్",
        }
      case "hindi":
        return {
          welcome: "किसान दोस्त में आपका स्वागत है",
          subtitle: "आपका डिजिटल कृषि सहायक",
          selectLanguage: "अपनी भाषा चुनें",
          enterName: "अपना नाम दर्ज करें",
          enterPhone: "अपना फोन नंबर दर्ज करें",
          sendOtp: "OTP भेजें",
          verifyOtp: "OTP सत्यापित करें",
          enterOtp: "SMS के माध्यम से प्राप्त OTP दर्ज करें",
          resendOtp: "OTP पुनः भेजें",
          next: "आगे",
          otpSent: "OTP भेजा गया",
          namePlaceholder: "उदा: राम कुमार",
          phonePlaceholder: "10 अंकों का फोन नंबर",
        }
      default:
        return {
          welcome: "Welcome to Kisan Dost",
          subtitle: "Your Digital Farming Assistant",
          selectLanguage: "Select your language",
          enterName: "Enter your name",
          enterPhone: "Enter your phone number",
          sendOtp: "Send OTP",
          verifyOtp: "Verify OTP",
          enterOtp: "Enter the OTP received via SMS",
          resendOtp: "Resend OTP",
          next: "Next",
          otpSent: "OTP Sent",
          namePlaceholder: "e.g., John Farmer",
          phonePlaceholder: "10-digit phone number",
        }
    }
  }

  const texts = getTexts()

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    
    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      nextInput?.focus()
    }
  }

  const handleSendOtp = async () => {
    setIsLoading(true)
    // Simulate OTP sending
    await new Promise(resolve => setTimeout(resolve, 1500))
    setOtpSent(true)
    setStep("otp")
    setIsLoading(false)
  }

  const handleVerifyOtp = async () => {
    setIsLoading(true)
    // Simulate OTP verification
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Login the user
    login({
      name,
      phone,
      language: selectedLanguage,
    })
    setIsLoading(false)
  }

  const handleNextFromName = () => {
    if (name.trim()) {
      setStep("phone")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-500 to-emerald-600 flex flex-col">
      {/* Header */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mb-6">
          <Sprout className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white text-center mb-2">
          {texts.welcome}
        </h1>
        <p className="text-white/80 text-center mb-8">{texts.subtitle}</p>
      </div>

      {/* Form Card */}
      <Card className="rounded-t-3xl rounded-b-none min-h-[50vh]">
        <CardContent className="p-6">
          {/* Language Selection Step */}
          {step === "language" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 text-center">
                {texts.selectLanguage}
              </h2>
              <div className="space-y-3">
                {languages.map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => setSelectedLanguage(lang.id)}
                    className={cn(
                      "w-full p-4 rounded-xl border-2 flex items-center justify-between transition-all",
                      selectedLanguage === lang.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Globe className={cn(
                        "w-5 h-5",
                        selectedLanguage === lang.id ? "text-emerald-600" : "text-gray-400"
                      )} />
                      <div className="text-left">
                        <p className="font-medium text-gray-800">{lang.name}</p>
                        <p className="text-sm text-gray-500">{lang.nameEn}</p>
                      </div>
                    </div>
                    {selectedLanguage === lang.id && (
                      <Check className="w-5 h-5 text-emerald-600" />
                    )}
                  </button>
                ))}
              </div>
              <Button
                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl"
                onClick={() => setStep("name")}
              >
                {texts.next}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}

          {/* Name Step */}
          {step === "name" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 text-center">
                {texts.enterName}
              </h2>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder={texts.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-14 pl-12 text-lg rounded-xl border-gray-200"
                />
              </div>
              <Button
                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl"
                onClick={handleNextFromName}
                disabled={!name.trim()}
              >
                {texts.next}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}

          {/* Phone Step */}
          {step === "phone" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 text-center">
                {texts.enterPhone}
              </h2>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="tel"
                  placeholder={texts.phonePlaceholder}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  className="h-14 pl-12 text-lg rounded-xl border-gray-200"
                />
              </div>
              <Button
                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl"
                onClick={handleSendOtp}
                disabled={phone.length !== 10 || isLoading}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {texts.sendOtp}
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}

          {/* OTP Step */}
          {step === "otp" && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-lg font-semibold text-gray-800">
                  {texts.verifyOtp}
                </h2>
                <p className="text-sm text-gray-500 mt-1">{texts.enterOtp}</p>
                <p className="text-sm text-emerald-600 mt-1">+91 {phone}</p>
              </div>
              
              <div className="flex justify-center gap-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    className="w-14 h-14 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
                  />
                ))}
              </div>

              <Button
                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl"
                onClick={handleVerifyOtp}
                disabled={otp.some(d => !d) || isLoading}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  texts.verifyOtp
                )}
              </Button>

              <button
                className="w-full text-sm text-emerald-600 hover:underline"
                onClick={handleSendOtp}
              >
                {texts.resendOtp}
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
