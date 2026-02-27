"use client"

import { useState, useEffect } from "react"
import {
  Sparkles,
  MessageCircle,
  Brain,
  Zap,
  Mic,
  ChevronRight,
  Sprout,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AuraChat } from "./aura-chat"

interface AIWelcomeProps {
  onGetStarted: () => void
}

const features = [
  {
    icon: MessageCircle,
    title: "Smart Conversations",
    titleTe: "తెలివైన సంభాషణలు",
    titleHi: "स्मार्ट बातचीत",
    description: "Chat in Telugu, Hindi or English with voice support",
    color: "from-emerald-400 to-teal-500",
    bgColor: "bg-emerald-950/40",
    iconColor: "text-emerald-400",
  },
  {
    icon: Mic,
    title: "Voice Recognition",
    titleTe: "వాయిస్ గుర్తింపు",
    titleHi: "वॉइस पहचान",
    description: "Speak your questions - no typing needed",
    color: "from-teal-400 to-cyan-500",
    bgColor: "bg-teal-950/40",
    iconColor: "text-teal-400",
  },
  {
    icon: Brain,
    title: "Instant Knowledge",
    titleTe: "తక్షణ జ్ఞానం",
    titleHi: "तुरंत ज्ञान",
    description: "Crop advice, market prices & weather updates",
    color: "from-cyan-400 to-sky-500",
    bgColor: "bg-cyan-950/40",
    iconColor: "text-cyan-400",
  },
  {
    icon: Zap,
    title: "AI Plant Doctor",
    titleTe: "AI మొక్కల డాక్టర్",
    titleHi: "AI प्लांट डॉक्टर",
    description: "Diagnose crop diseases with your camera",
    color: "from-amber-400 to-orange-500",
    bgColor: "bg-amber-950/40",
    iconColor: "text-amber-400",
  },
]

export function AIWelcome({ onGetStarted }: AIWelcomeProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [orbPulse, setOrbPulse] = useState(false)
  const [showChat, setShowChat] = useState(false)

  useEffect(() => {
    setIsVisible(true)
    const pulseInterval = setInterval(() => {
      setOrbPulse((prev) => !prev)
    }, 2000)
    return () => clearInterval(pulseInterval)
  }, [])

  const totalSteps = 3 // 0: intro, 1: features, 2: try chat

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentStep((prev) => prev + 1)
        setIsVisible(true)
      }, 300)
    } else {
      onGetStarted()
    }
  }

  const handleSkip = () => {
    onGetStarted()
  }

  // If user chose to try the AI chat
  if (showChat) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col">
        <AuraChat
          mode="fullscreen"
          language="english"
          onClose={() => setShowChat(false)}
        />
        {/* Continue button at the very bottom outside the chat */}
        <div className="px-4 py-3 bg-gray-950 border-t border-gray-800">
          <Button
            onClick={onGetStarted}
            className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-semibold"
          >
            Continue to App
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 flex flex-col relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-20 w-60 h-60 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute top-40 -right-20 w-48 h-48 bg-teal-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-40 -left-10 w-40 h-40 bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      {/* Skip Button */}
      <div className="relative z-10 flex justify-end p-4">
        <button
          onClick={handleSkip}
          className="text-gray-500 text-sm font-medium hover:text-gray-300 transition-colors px-3 py-1"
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
        {/* Step 0: Intro with AI Orb */}
        {currentStep === 0 && (
          <>
            <div className="relative mb-10">
              {/* Pulse rings */}
              <div
                className={cn(
                  "absolute rounded-full transition-all duration-[2000ms]",
                  orbPulse ? "scale-[2.2] opacity-0" : "scale-100 opacity-30"
                )}
                style={{
                  background: "radial-gradient(circle, rgba(52,211,153,0.3) 0%, transparent 70%)",
                  width: "120px",
                  height: "120px",
                  top: "-10px",
                  left: "-10px",
                }}
              />
              <div
                className={cn(
                  "absolute rounded-full transition-all duration-[2000ms] delay-500",
                  orbPulse ? "scale-[1.8] opacity-0" : "scale-100 opacity-20"
                )}
                style={{
                  background: "radial-gradient(circle, rgba(45,212,191,0.2) 0%, transparent 70%)",
                  width: "120px",
                  height: "120px",
                  top: "-10px",
                  left: "-10px",
                }}
              />

              {/* Orb */}
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400 flex items-center justify-center shadow-2xl shadow-emerald-500/20">
                <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/10 to-transparent" />
                <Sprout className="w-12 h-12 text-white relative z-10" strokeWidth={1.5} />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-white text-center mb-3 text-balance">
              Kisan Dost AI
            </h1>
            <p className="text-emerald-400/80 text-center text-lg mb-2">
              Powered by Aura AI Assistant
            </p>
            <p className="text-gray-500 text-center text-sm max-w-xs leading-relaxed">
              Your intelligent farming companion with voice-powered AI chat in Telugu, Hindi & English
            </p>

            {/* Animated indicator */}
            <div className="flex items-center gap-1.5 mt-8 bg-gray-800/60 border border-gray-700/50 rounded-full px-4 py-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-gray-300 text-sm">AI-powered assistant</span>
              <div className="flex gap-0.5 ml-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </>
        )}

        {/* Step 1: Features */}
        {currentStep === 1 && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center mb-6">
              <Sparkles className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">What Aura Can Do</h2>
            <p className="text-gray-500 text-center text-sm mb-8">
              Everything you need for smart farming
            </p>

            <div className="w-full max-w-sm space-y-3">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div
                    key={index}
                    className={cn(
                      "bg-gray-800/40 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-4 flex items-start gap-4 transition-all duration-500",
                      isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
                    )}
                    style={{ transitionDelay: `${index * 120}ms` }}
                  >
                    <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center shrink-0", feature.bgColor)}>
                      <Icon className={cn("w-5 h-5", feature.iconColor)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm">{feature.title}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{feature.titleTe} | {feature.titleHi}</p>
                      <p className="text-gray-400 text-xs mt-1 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* Step 2: Try Aura Chat */}
        {currentStep === 2 && (
          <>
            <div className="relative mb-8">
              <div className="absolute inset-0 rounded-full bg-emerald-400/20 blur-xl animate-pulse" style={{ width: 80, height: 80, top: -8, left: -8 }} />
              <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">Try Aura Now</h2>
            <p className="text-gray-400 text-center text-sm max-w-xs mb-8 leading-relaxed">
              Chat with Aura AI before signing in. Ask anything about farming or try voice input!
            </p>

            <Button
              onClick={() => setShowChat(true)}
              className="w-full max-w-xs h-14 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-2xl text-base font-semibold shadow-lg shadow-emerald-500/20 mb-4"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Chat with Aura
            </Button>

            <button
              onClick={onGetStarted}
              className="text-gray-500 text-sm hover:text-gray-300 transition-colors"
            >
              Skip to sign in
            </button>
          </>
        )}
      </div>

      {/* Bottom nav */}
      <div className="relative z-10 px-6 pb-10">
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === currentStep
                  ? "w-8 bg-emerald-400"
                  : i < currentStep
                    ? "w-1.5 bg-emerald-400/60"
                    : "w-1.5 bg-gray-700"
              )}
            />
          ))}
        </div>

        {/* CTA */}
        {currentStep !== 2 && (
          <Button
            onClick={handleNext}
            className="w-full h-14 bg-white text-gray-900 hover:bg-gray-100 rounded-2xl text-base font-semibold shadow-lg"
          >
            {currentStep === 0 ? "Discover Features" : "Try Aura AI"}
            <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        )}
      </div>
    </div>
  )
}
