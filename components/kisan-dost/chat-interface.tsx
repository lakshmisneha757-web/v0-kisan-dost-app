"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Send, Mic, MicOff, Sprout, User, Loader2, Sparkles, Volume2, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useAuth, Language } from "@/lib/auth-context"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { useState } from "react";

const speak = (text: string) => {
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "te-IN";
  window.speechSynthesis.speak(speech);
};

const startVoiceInput = function () {
  const SpeechRecognition =
    window.SpeechRecognition ||
    (window as any).webkitSpeechRecognition;

  const recognition = new SpeechRecognition();
  recognition.lang = "te-IN";

  recognition.start();

  recognition.onresult = (event: any) => {
    const voiceText =
      event.results[0][0].transcript;

    const inputBox =
      document.querySelector("input");

    if (inputBox)
      (inputBox as HTMLInputElement).value =
        voiceText;
  };
};

const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: "telugu", label: "తెలుగు" },
  { value: "hindi", label: "हिंदी" },
  { value: "english", label: "English" },
]

const getQuickQuestions = (language: Language) => {
  switch (language) {
    case "telugu":
      return [
        "ఈ సీజన్‌లో ఏ పంటలు పండించాలి?",
        "పురుగుల నుండి పంటలను ఎలా రక్షించాలి?",
        "నీరు ఎప్పుడు పెట్టాలి?",
        "ఉల్లి ధరలు ఎంత?",
      ]
    case "hindi":
      return [
        "इस सीजन में कौन सी फसल उगाएं?",
        "कीटों से फसल कैसे बचाएं?",
        "पानी कब देना चाहिए?",
        "प्याज का भाव क्या है?",
      ]
    default:
      return [
        "Which crops to grow this season?",
        "How to protect crops from pests?",
        "When should I water my crops?",
        "What are current onion prices?",
      ]
  }
}

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        title: "కిసాన్ దోస్త్ AI",
        subtitle: "వ్యవసాయం గురించి అడగండి",
        greeting: "నమస్కారం రైతు!",
        welcomeText: "నేను మీ వ్యవసాయ సహాయకుడిని. పంటలు, మార్కెట్ ధరలు, పురుగుమందులు గురించి అడగండి.",
        quickQuestions: "త్వరిత ప్రశ్నలు:",
        placeholder: "మీ ప్రశ్న టైప్ చేయండి...",
        thinking: "ఆలోచిస్తున్నాను...",
        listening: "వింటున్నాను...",
        speakNow: "మాట్లాడండి",
        listen: "వినండి",
        language: "భాష",
      }
    case "hindi":
      return {
        title: "किसान दोस्त AI",
        subtitle: "खेती के बारे में पूछें",
        greeting: "नमस्ते किसान भाई!",
        welcomeText: "मैं आपका कृषि सहायक हूं। फसलों, बाजार भाव, कीटनाशकों के बारे में पूछें।",
        quickQuestions: "त्वरित प्रश्न:",
        placeholder: "अपना प्रश्न टाइप करें...",
        thinking: "सोच रहा हूं...",
        listening: "सुन रहा हूं...",
        speakNow: "बोलें",
        listen: "सुनें",
        language: "भाषा",
      }
    default:
      return {
        title: "Kisan Dost AI",
        subtitle: "Ask about farming",
        greeting: "Hello Farmer!",
        welcomeText: "I am your farming assistant. Ask me about crops, market prices, pest control, and more.",
        quickQuestions: "Quick Questions:",
        placeholder: "Type your question...",
        thinking: "Thinking...",
        listening: "Listening...",
        speakNow: "Speak now",
        listen: "Listen",
        language: "Language",
      }
  }
}

export function ChatInterface() {
  const { language, setLanguage } = useAuth()
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [showLangMenu, setShowLangMenu] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  const texts = getTexts(language)
  const quickQuestions = getQuickQuestions(language)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const isLoading = status === "streaming" || status === "submitted"

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis
    }
  }, [])

  const speak = useCallback(
    (text: string) => {
      if (!synthRef.current || !text) return
      synthRef.current.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = language === "telugu" ? "te-IN" : language === "hindi" ? "hi-IN" : "en-US"
      utterance.rate = 0.9
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)
      synthRef.current.speak(utterance)
    },
    [language]
  )

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }, [])

  // Auto-speak last assistant message when streaming completes
  useEffect(() => {
    if (!autoSpeak || status !== "ready" || messages.length === 0) return
    const last = messages[messages.length - 1]
    if (last.role !== "assistant") return
    const textPart = last.parts?.find((p) => p.type === "text") as { type: "text"; text: string } | undefined
    if (textPart?.text) speak(textPart.text)
  }, [status, autoSpeak, messages, speak])

  // Re-init speech recognition when language changes
  useEffect(() => {
    if (typeof window === "undefined") return
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = language === "telugu" ? "te-IN" : language === "hindi" ? "hi-IN" : "en-US"
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      if (transcript) {
        sendMessage({ text: transcript }, { body: { language } })
        setInputValue("")
      }
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    recognitionRef.current = recognition
    return () => recognition.abort()
  }, [language, sendMessage])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || isLoading) return
    sendMessage({ text: inputValue.trim() }, { body: { language } })
    setInputValue("")
  }

  const toggleListening = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      recognitionRef.current.stop()
    } else {
      stopSpeaking()
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const getMessageText = (parts: { type: string; text?: string }[] | undefined) => {
    if (!parts) return ""
    return parts
      .filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join("")
  }

  const currentLangLabel = LANGUAGE_OPTIONS.find((o) => o.value === language)?.label ?? "తెలుగు"

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] -mx-4 -mt-4">
      {/* Header */}
      <header className="bg-emerald-500 text-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-semibold">{texts.title}</h1>
              <p className="text-xs text-white/80">{texts.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Language selector */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu((v) => !v)}
                className="flex items-center gap-1 bg-white/20 hover:bg-white/30 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              >
                <span>{currentLangLabel}</span>
                <svg className="w-3 h-3 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {showLangMenu && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50 min-w-[120px]">
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setLanguage(opt.value)
                        setShowLangMenu(false)
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm transition-colors",
                        language === opt.value
                          ? "bg-emerald-50 text-emerald-700 font-semibold"
                          : "text-gray-700 hover:bg-gray-50"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auto-speak toggle */}
            <Button
              variant="ghost"
              size="icon"
              className={cn("text-white hover:bg-white/20 w-8 h-8", autoSpeak && "bg-white/20")}
              onClick={() => {
                stopSpeaking()
                setAutoSpeak(!autoSpeak)
              }}
            >
              {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Dismiss lang menu on outside click */}
      {showLangMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowLangMenu(false)} />
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
        <div className="space-y-4 max-w-lg mx-auto">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-lg font-semibold mb-2 text-gray-800">{texts.greeting}</h2>
              <p className="text-gray-500 text-sm mb-6">{texts.welcomeText}</p>
              <p className="text-xs text-gray-400 mb-3">{texts.quickQuestions}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {quickQuestions.map((q, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => sendMessage({ text: q }, { body: { language } })}
                    disabled={isLoading}
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const text = getMessageText(msg.parts as { type: string; text?: string }[])
                return (
                  <div
                    key={msg.id}
                    className={cn("flex gap-2", msg.role === "user" ? "flex-row-reverse" : "")}
                  >
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                        msg.role === "user" ? "bg-emerald-100" : "bg-emerald-500"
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
                          ? "bg-emerald-500 text-white border-0"
                          : "bg-white"
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">
                        {text || (isLoading ? "..." : "")}
                      </p>
                      {msg.role === "assistant" && text && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-1 h-6 text-xs text-gray-500 hover:text-emerald-600 p-0"
                          onClick={() => speak(text)}
                        >
                          <Volume2 className="w-3 h-3 mr-1" />
                          {texts.listen}
                        </Button>
                      )}
                    </Card>
                  </div>
                )
              })}

              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                    <Sprout className="w-4 h-4 text-white" />
                  </div>
                  <Card className="px-3 py-2 bg-white">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {texts.thinking}
                    </div>
                  </Card>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Listening Indicator */}
      {isListening && (
        <div className="bg-red-50 px-4 py-2 text-center">
          <div className="flex items-center justify-center gap-2 text-red-600 text-sm">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            {texts.listening} — {texts.speakNow}
          </div>
        </div>
      )}

      {/* Input */}
      {/* ---------------- CHAT INPUT SECTION ---------------- */}

      <div className="flex gap-2 p-3 border-t">

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Aura about farming..."
          className="flex-1 border rounded px-3 py-2"
        />

        {/* 🎤 VOICE BUTTON */}
        <button
          onClick={() => startVoiceInput()}
          className="bg-green-600 text-white px-3 rounded"
        >
          🎤
        </button>

        {/* SEND BUTTON */}
        <button
          onClick={() => sendMessage(input)}
          className="bg-blue-600 text-white px-4 rounded"
        >
          Send
        </button>

      </div>
      <Button
        type="submit"
        size="icon"
        className="rounded-full w-10 h-10 bg-emerald-500 hover:bg-emerald-600"
        disabled={!inputValue.trim() || isLoading}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
      </Button>
    </form>
      </div >
    </div >
  )
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}
