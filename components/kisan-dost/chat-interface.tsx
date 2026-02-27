"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Send, Mic, Sprout, User, Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const quickQuestions = [
  "ఈ సీజన్‌లో ఏ పంటలు పండించాలి?",
  "పురుగుల నుండి పంటలను ఎలా రక్షించాలి?",
  "గోధుమకు నీరు పెట్టడానికి మంచి సమయం ఏది?",
  "ప్రస్తుత ఉల్లి ధరలు ఎంత?",
]

export function ChatInterface() {
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const isLoading = status === "streaming" || status === "submitted"

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput("")
  }

  const handleQuickQuestion = (question: string) => {
    if (isLoading) return
    sendMessage({ text: question })
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] -mx-4 -mt-4">
      {/* Header */}
      <header className="bg-emerald-500 text-white px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">కిసాన్ దోస్త్ AI</h1>
            <p className="text-xs text-white/80">వ్యవసాయం గురించి ఏదైనా అడగండి</p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
        <div className="max-w-lg mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">నమస్కారం, రైతు!</h2>
              <p className="text-gray-500 mb-6">
                నేను మీ డిజిటల్ వ్యవసాయ సహాయకుడిని. పంటలు, వాతావరణం, 
                మార్కెట్ ధరలు లేదా ఏదైనా వ్యవసాయ సలహా గురించి నన్ను అడగండి.
              </p>
              
              {/* Quick Questions */}
              <div className="space-y-2">
                <p className="text-sm text-gray-500 mb-3">త్వరిత ప్రశ్నలు:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {quickQuestions.map((question, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="text-xs bg-white border-gray-200 text-gray-700"
                      onClick={() => handleQuickQuestion(question)}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                      message.role === "user"
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-emerald-500 text-white"
                    )}
                  >
                    {message.role === "user" ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Sprout className="w-4 h-4" />
                    )}
                  </div>
                  <Card
                    className={cn(
                      "px-4 py-3 max-w-[80%] shadow-sm",
                      message.role === "user"
                        ? "bg-emerald-500 text-white border-0"
                        : "bg-white border-gray-200"
                    )}
                  >
                    <div className="text-sm whitespace-pre-wrap">
                      {message.parts.map((part, index) => {
                        if (part.type === "text") {
                          return <span key={index}>{part.text}</span>
                        }
                        return null
                      })}
                    </div>
                  </Card>
                </div>
              ))}
              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                    <Sprout className="w-4 h-4" />
                  </div>
                  <Card className="px-4 py-3 bg-white border-gray-200 shadow-sm">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>ఆలోచిస్తున్నాను...</span>
                    </div>
                  </Card>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white px-4 py-3">
        <div className="max-w-lg mx-auto">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="మీ ప్రశ్న టైప్ చేయండి..."
                className="w-full px-4 py-3 pr-12 rounded-full border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <Mic className="w-5 h-5" />
              </Button>
            </div>
            <Button
              type="submit"
              size="icon"
              className="rounded-full w-12 h-12 bg-emerald-500 hover:bg-emerald-600"
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
