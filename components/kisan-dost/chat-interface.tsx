"use client"

import { useEffect, useRef, useState } from "react"
import { Send, Sprout, User, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useAuth, Language } from "@/lib/auth-context"
import { useChat } from "@ai-sdk/react"

const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: "telugu", label: "తెలుగు" },
  { value: "hindi", label: "हिंदी" },
  { value: "english", label: "English" },
]

export function ChatInterface() {
  const { language, setLanguage } = useAuth()
  const [showLangMenu, setShowLangMenu] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    status,
  } = useChat({
    api: "/api/chat",
    body: { language },
  })

  const isLoading =
    status === "submitted" || status === "streaming"

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const getMessageText = (parts: any[]) => {
    if (!parts) return ""
    return parts
      .filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("")
  }

  const currentLangLabel =
    LANGUAGE_OPTIONS.find((o) => o.value === language)?.label ?? "English"

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] -mx-4 -mt-4">

      {/* Header */}
      <header className="bg-emerald-500 text-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sprout className="w-6 h-6" />
            <h1 className="font-semibold text-lg">
              Kisan Dost AI
            </h1>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="bg-white/20 px-3 py-1 rounded-full text-sm"
            >
              {currentLangLabel}
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 bg-white text-black rounded shadow">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setLanguage(opt.value)
                      setShowLangMenu(false)
                    }}
                    className="block w-full px-4 py-2 text-left hover:bg-gray-100"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
        <div className="space-y-4 max-w-lg mx-auto">

          {messages.map((msg) => {
            const text = getMessageText(msg.parts)

            return (
              <div
                key={msg.id}
                className={cn(
                  "flex gap-2",
                  msg.role === "user" && "flex-row-reverse"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    msg.role === "user"
                      ? "bg-emerald-100"
                      : "bg-emerald-500"
                  )}
                >
                  {msg.role === "user" ? (
                    <User className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Sprout className="w-4 h-4 text-white" />
                  )}
                </div>

                <Card
                  className={cn(
                    "px-3 py-2 max-w-[80%]",
                    msg.role === "user"
                      ? "bg-emerald-500 text-white"
                      : "bg-white"
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {text}
                  </p>
                </Card>
              </div>
            )
          })}

          {isLoading && (
            <div className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                <Sprout className="w-4 h-4 text-white" />
              </div>
              <Card className="px-3 py-2 bg-white">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Thinking...
                </div>
              </Card>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t bg-white px-4 py-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={handleInputChange}
            placeholder="Type your question..."
            className="flex-1 px-4 py-2 rounded-full border focus:outline-none focus:ring-2 focus:ring-emerald-500"
            disabled={isLoading}
          />

          <Button
            type="submit"
            size="icon"
            className="rounded-full w-10 h-10 bg-emerald-500"
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}