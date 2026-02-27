"use client"

import { useState, useEffect } from "react"
import { Sparkles, MessageCircle, Brain, Zap, ChevronRight, Sprout } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AIWelcomeProps {
  onGetStarted: () => void
}

const features = [
  {
    icon: MessageCircle,
    title: "Smart Conversations",
    titleTe: "తెలివైన సంభాషణలు",
    titleHi: "स्मार्ट बातचीत",
    description: "Ask anything about farming in your language",
    descTe: "మీ భాషలో వ్యవసాయం గురించి ఏదైనా అడగండి",
    descHi: "अपनी भाषा में खेती के बारे में कुछ भी पूछें",
    color: "from-emerald-400 to-teal-500",
    bgColor: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    icon: Brain,
    title: "Instant Knowledge",
    titleTe: "తక్షణ జ్ఞానం",
    titleHi: "तुरंत ज्ञान",
    description: "Crop advice, market prices & weather updates",
    descTe: "పంట సలహా, మార్కెట్ ధరలు & వాతావరణ నవీకరణలు",
    descHi: "फसल सलाह, मंडी भाव और मौसम अपडेट",
    color: "from-teal-400 to-cyan-500",
    bgColor: "bg-teal-50",
    iconColor: "text-teal-600",
  },
  {
    icon: Zap,
    title: "AI Plant Doctor",
    titleTe: "AI మొక్కల డాక్టర్",
    titleHi: "AI प्लांट डॉक्टर",
    description: "Diagnose crop diseases with your camera",
    descTe: "మీ కెమెరాతో పంట వ్యాధులను గుర్తించండి",
    descHi: "अपने कैमरे से फसल रोगों का निदान करें",
    color: "from-amber-400 to-orange-500",
    bgColor: "bg-amber-50",
    iconColor: "text-amber-600",
  },
]

export function AIWelcome({ onGetStarted }: AIWelcomeProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [orbPulse, setOrbPulse] = useState(false)

  useEffect(() => {
    setIsVisible(true)
    const pulseInterval = setInterval(() => {
      setOrbPulse(prev => !prev)
    }, 2000)
    return () => clearInterval(pulseInterval)
  }, [])

  const totalSteps = 2 // 0: intro, 1: features

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentStep(prev => prev + 1)
        setIsVisible(true)
      }, 300)
    } else {
      onGetStarted()
    }
  }

  const handleSkip = () => {
    onGetStarted()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-600 via-emerald-700 to-emerald-900 flex flex-col relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-20 w-60 h-60 bg-emerald-400/10 rounded-full blur-3xl" />
        <div className="absolute top-40 -right-20 w-48 h-48 bg-teal-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 -left-10 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-emerald-300/10 rounded-full blur-3xl" />
      </div>

      {/* Skip Button */}
      <div className="relative z-10 flex justify-end p-4">
        <button
          onClick={handleSkip}
          className="text-white/60 text-sm font-medium hover:text-white/90 transition-colors px-3 py-1"
        >
          Skip
        </button>
      </div>

      {/* Content */}
      <div
        className={cn(
          "flex-1 flex flex-col items-center justify-center px-6 transition-all duration-500",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}
      >
        {currentStep === 0 && (
          <>
            {/* AI Orb */}
            <div className="relative mb-10">
              {/* Outer glow rings */}
              <div
                className={cn(
                  "absolute inset-0 rounded-full transition-all duration-[2000ms]",
                  orbPulse
                    ? "scale-[2.2] opacity-0"
                    : "scale-100 opacity-30"
                )}
                style={{
                  background: "radial-gradient(circle, rgba(52,211,153,0.4) 0%, transparent 70%)",
                  width: "120px",
                  height: "120px",
                  top: "-10px",
                  left: "-10px",
                }}
              />
              <div
                className={cn(
                  "absolute inset-0 rounded-full transition-all duration-[2000ms] delay-500",
                  orbPulse
                    ? "scale-[1.8] opacity-0"
                    : "scale-100 opacity-20"
                )}
                style={{
                  background: "radial-gradient(circle, rgba(45,212,191,0.3) 0%, transparent 70%)",
                  width: "120px",
                  height: "120px",
                  top: "-10px",
                  left: "-10px",
                }}
              />

              {/* Main orb */}
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-300 via-teal-400 to-cyan-400 flex items-center justify-center shadow-2xl shadow-emerald-400/30">
                <div className="absolute inset-1 rounded-full bg-gradient-to-br from-emerald-200/20 to-transparent" />
                <Sprout className="w-12 h-12 text-white relative z-10" strokeWidth={1.5} />
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl font-bold text-white text-center mb-3 text-balance">
              Kisan Dost AI
            </h1>
            <p className="text-emerald-200/80 text-center text-lg mb-2">
              Your Intelligent Farming Companion
            </p>
            <p className="text-emerald-300/60 text-center text-sm max-w-xs leading-relaxed">
              Powered by AI to help you grow better crops, get real-time market prices, and protect your farm
            </p>

            {/* Animated typing indicator */}
            <div className="flex items-center gap-1 mt-8 bg-white/10 rounded-full px-4 py-2">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span className="text-emerald-200 text-sm">AI-powered farming assistant</span>
              <div className="flex gap-0.5 ml-1">
                <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </>
        )}

        {currentStep === 1 && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-6">
              <Sparkles className="w-7 h-7 text-emerald-300" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">
              What I Can Do
            </h2>
            <p className="text-emerald-200/70 text-center text-sm mb-8">
              Everything you need for smart farming
            </p>

            <div className="w-full max-w-sm space-y-3">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div
                    key={index}
                    className={cn(
                      "bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-start gap-4 transition-all duration-500",
                      isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
                    )}
                    style={{ transitionDelay: `${index * 150}ms` }}
                  >
                    <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center shrink-0", feature.bgColor)}>
                      <Icon className={cn("w-5 h-5", feature.iconColor)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm">{feature.title}</p>
                      <p className="text-emerald-200/60 text-xs mt-0.5">{feature.titleTe}</p>
                      <p className="text-emerald-200/50 text-xs mt-1 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* Bottom section */}
      <div className="relative z-10 px-6 pb-10">
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === currentStep
                  ? "w-8 bg-white"
                  : i < currentStep
                    ? "w-1.5 bg-white/60"
                    : "w-1.5 bg-white/20"
              )}
            />
          ))}
        </div>

        {/* CTA Button */}
        <Button
          onClick={handleNext}
          className="w-full h-14 bg-white text-emerald-700 hover:bg-white/90 rounded-2xl text-base font-semibold shadow-lg shadow-black/10"
        >
          {currentStep === totalSteps - 1 ? "Get Started" : "Next"}
          <ChevronRight className="w-5 h-5 ml-1" />
        </Button>
      </div>
    </div>
  )
}
