"use client"

import { useState } from "react"
import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { AuraChat } from "./aura-chat"
import type { Language } from "@/lib/auth-context"

interface FloatingAuraButtonProps {
  language: Language
}

export function FloatingAuraButton({ language }: FloatingAuraButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={cn(
            "fixed z-50 bottom-24 right-4 w-14 h-14 rounded-full",
            "bg-gradient-to-br from-emerald-500 to-teal-500",
            "flex items-center justify-center",
            "shadow-lg shadow-emerald-500/30",
            "hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-105",
            "active:scale-95 transition-all duration-200"
          )}
          aria-label="Open Aura AI Assistant"
        >
          <Sparkles className="w-6 h-6 text-white" />
          {/* Pulse ring */}
          <span className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping" style={{ animationDuration: "3s" }} />
        </button>
      )}

      {/* Chat overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm p-4 pb-0">
          <div
            className={cn(
              "w-full max-w-md animate-in slide-in-from-bottom-4 duration-300",
              "mb-0"
            )}
          >
            <AuraChat
              mode="floating"
              language={language}
              onClose={() => setIsOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  )
}
