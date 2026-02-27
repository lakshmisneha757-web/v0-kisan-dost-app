"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  Send,
  Mic,
  MicOff,
  X,
  Sparkles,
  User,
  Loader2,
  Volume2,
  VolumeX,
  Sprout,
  StopCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AuraChatProps {
  mode?: "fullscreen" | "floating"
  onClose?: () => void
  language?: "telugu" | "hindi" | "english"
  initialMessage?: string
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const getTexts = (lang: string) => {
  const texts: Record<string, Record<string, string>> = {
    telugu: {
      title: "Aura AI Assistant",
      subtitle: "మీ తెలివైన సహాయకుడు",
      placeholder: "ఏదైనా అడగండి...",
      thinking: "ఆలోచిస్తున్నాను...",
      listening: "వింటున్నాను...",
      tapToSpeak: "మాట్లాడటానికి నొక్కండి",
      greeting: "నమస్కారం! నేను Aura, మీ AI సహాయకుడిని.",
      greetingDesc: "వ్యవసాయం, వాతావరణం, మార్కెట్ ధరలు - ఏదైనా అడగండి. మీరు మాట్లాడి కూడా అడగవచ్చు!",
      voiceNotSupported: "వాయిస్ మద్దతు లేదు",
      suggestion1: "ఈ సీజన్‌లో ఏ పంటలు పండించాలి?",
      suggestion2: "పురుగుల నుండి ఎలా రక్షించాలి?",
      suggestion3: "నేటి వాతావరణం ఎలా ఉంది?",
      suggestion4: "ఉల్లి మార్కెట్ ధర ఎంత?",
    },
    hindi: {
      title: "Aura AI Assistant",
      subtitle: "आपका स्मार्ट सहायक",
      placeholder: "कुछ भी पूछें...",
      thinking: "सोच रहा हूं...",
      listening: "सुन रहा हूं...",
      tapToSpeak: "बोलने के लिए दबाएं",
      greeting: "नमस्ते! मैं Aura, आपका AI सहायक हूं।",
      greetingDesc: "खेती, मौसम, मंडी भाव - कुछ भी पूछें। आप बोलकर भी पूछ सकते हैं!",
      voiceNotSupported: "वॉइस समर्थित नहीं",
      suggestion1: "इस सीजन में कौन सी फसल उगाएं?",
      suggestion2: "कीटों से फसल कैसे बचाएं?",
      suggestion3: "आज का मौसम कैसा है?",
      suggestion4: "प्याज का बाजार भाव क्या है?",
    },
    english: {
      title: "Aura AI Assistant",
      subtitle: "Your Smart Companion",
      placeholder: "Ask me anything...",
      thinking: "Thinking...",
      listening: "Listening...",
      tapToSpeak: "Tap to speak",
      greeting: "Hello! I'm Aura, your AI assistant.",
      greetingDesc: "Ask about farming, weather, market prices - anything! You can also speak your questions.",
      voiceNotSupported: "Voice not supported",
      suggestion1: "Which crops to grow this season?",
      suggestion2: "How to protect from pests?",
      suggestion3: "What's today's weather like?",
      suggestion4: "What's the onion market price?",
    },
  }
  return texts[lang] || texts.english
}

export function AuraChat({ mode = "floating", onClose, language = "english", initialMessage }: AuraChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [hasVoiceSupport, setHasVoiceSupport] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState("")

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // Use refs to avoid stale closures in speech recognition callbacks
  const messagesRef = useRef<Message[]>([])
  const isLoadingRef = useRef(false)
  const autoSpeakRef = useRef(true)
  const pendingVoiceTextRef = useRef<string | null>(null)

  // Keep refs in sync with state
  useEffect(() => { messagesRef.current = messages }, [messages])
  useEffect(() => { isLoadingRef.current = isLoading }, [isLoading])
  useEffect(() => { autoSpeakRef.current = autoSpeak }, [autoSpeak])

  const texts = getTexts(language)
  const suggestions = [texts.suggestion1, texts.suggestion2, texts.suggestion3, texts.suggestion4]

  // Speak text using TTS
  const speak = useCallback((text: string) => {
    if (!synthRef.current || !text) return
    synthRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language === "telugu" ? "te-IN" : language === "hindi" ? "hi-IN" : "en-US"
    utterance.rate = 0.9
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    synthRef.current.speak(utterance)
  }, [language])

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }, [])

  // Core send function that reads from refs (no stale closure)
  const doSend = useCallback(async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isLoadingRef.current) return

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    }

    const allMessages = [...messagesRef.current, userMsg]
    setMessages(allMessages)
    setInput("")
    setIsLoading(true)

    const assistantId = `assistant-${Date.now()}`

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: allMessages.map((m) => ({ role: m.role, content: m.content })),
          language,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => "")
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No response body reader")

      const decoder = new TextDecoder()
      let fullContent = ""

      setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "", timestamp: new Date() }])

      let buffer = ""
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() || ""

        for (const line of lines) {
          const trimmedLine = line.trim()
          if (!trimmedLine) continue

          if (trimmedLine.startsWith("0:")) {
            try {
              const jsonContent = trimmedLine.substring(2)
              const textContent = JSON.parse(jsonContent)
              if (typeof textContent === "string") {
                fullContent += textContent
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: fullContent } : m))
                )
              }
            } catch {
              // Fallback: try raw string extraction
              const rawText = trimmedLine.substring(2)
              if (rawText.startsWith('"') && rawText.endsWith('"')) {
                const extracted = rawText.slice(1, -1).replace(/\\n/g, "\n").replace(/\\"/g, '"')
                fullContent += extracted
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: fullContent } : m))
                )
              }
            }
          }
        }
      }

      // Process any remaining buffer
      if (buffer.trim()) {
        const trimmedLine = buffer.trim()
        if (trimmedLine.startsWith("0:")) {
          try {
            const textContent = JSON.parse(trimmedLine.substring(2))
            if (typeof textContent === "string") {
              fullContent += textContent
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: fullContent } : m))
              )
            }
          } catch {
            // ignore
          }
        }
      }

      if (autoSpeakRef.current && fullContent) {
        speak(fullContent)
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return

      const errorMsg =
        language === "telugu"
          ? "క్షమించండి, తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి."
          : language === "hindi"
            ? "क्षमा करें, कुछ गलत हुआ। फिर से प्रयास करें।"
            : "Sorry, something went wrong. Please try again."

      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== assistantId)
        return [...filtered, { id: assistantId, role: "assistant", content: errorMsg, timestamp: new Date() }]
      })
    } finally {
      setIsLoading(false)
    }
  }, [language, speak])

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis
    }
  }, [])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === "undefined") return

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return

    setHasVoiceSupport(true)
    const recognition = new SR()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = language === "telugu" ? "te-IN" : language === "hindi" ? "hi-IN" : "en-US"

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = ""
      let finalText = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalText += transcript
        } else {
          interim += transcript
        }
      }
      setInterimTranscript(interim)
      if (finalText) {
        setInterimTranscript("")
        // Store in ref so it gets processed after state settles
        pendingVoiceTextRef.current = finalText
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
      setInterimTranscript("")
    }
    recognition.onend = () => {
      setIsListening(false)
      setInterimTranscript("")
    }

    recognitionRef.current = recognition

    return () => {
      recognition.abort()
    }
  }, [language])

  // Process pending voice text (avoids stale closure)
  useEffect(() => {
    if (pendingVoiceTextRef.current && !isLoading) {
      const text = pendingVoiceTextRef.current
      pendingVoiceTextRef.current = null
      doSend(text)
    }
  }, [isLoading, doSend])

  // Handle initial message
  useEffect(() => {
    if (initialMessage && messages.length === 0) {
      doSend(initialMessage)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage])

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, interimTranscript])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    doSend(input)
  }

  const toggleListening = () => {
    if (!recognitionRef.current) return

    if (isListening) {
      recognitionRef.current.stop()
    } else {
      stopSpeaking()
      setInterimTranscript("")
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch {
        // Recognition might already be running
        setIsListening(false)
      }
    }
  }

  const isFullscreen = mode === "fullscreen"

  return (
    <div
      className={cn(
        "flex flex-col bg-gradient-to-b from-gray-950 to-gray-900",
        isFullscreen ? "min-h-screen" : "h-[85vh] max-h-[700px] w-full max-w-md rounded-2xl shadow-2xl border border-gray-800 overflow-hidden"
      )}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-gray-950" />
          </div>
          <div>
            <h1 className="font-semibold text-white text-sm">{texts.title}</h1>
            <p className="text-xs text-gray-400">{texts.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-800",
              autoSpeak && "text-emerald-400"
            )}
            onClick={() => {
              stopSpeaking()
              setAutoSpeak(!autoSpeak)
            }}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-800"
              onClick={() => {
                stopSpeaking()
                if (recognitionRef.current && isListening) recognitionRef.current.stop()
                onClose()
              }}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="space-y-4 max-w-lg mx-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              {/* AI Orb */}
              <div className="relative mb-6">
                <div className="absolute rounded-full bg-emerald-400/20 blur-xl animate-pulse" style={{ width: 80, height: 80, top: -8, left: -8 }} />
                <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <Sprout className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-lg font-semibold text-white mb-1">{texts.greeting}</h2>
              <p className="text-gray-400 text-sm text-center max-w-xs mb-6 leading-relaxed">
                {texts.greetingDesc}
              </p>

              {/* Voice indicator */}
              {hasVoiceSupport && (
                <button
                  onClick={toggleListening}
                  className="flex items-center gap-2 bg-gray-800/80 border border-gray-700 rounded-full px-4 py-2 mb-6 hover:bg-gray-700/80 transition-colors"
                >
                  <Mic className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-gray-300">{texts.tapToSpeak}</span>
                </button>
              )}

              {/* Suggestions */}
              <div className="w-full grid grid-cols-2 gap-2">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => doSend(s)}
                    disabled={isLoading}
                    className="text-left text-xs text-gray-300 bg-gray-800/60 border border-gray-700/50 rounded-xl px-3 py-2.5 hover:bg-gray-700/60 hover:border-gray-600 transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn("flex gap-2.5", msg.role === "user" ? "flex-row-reverse" : "")}
                >
                  <div
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                      msg.role === "user"
                        ? "bg-emerald-600"
                        : "bg-gradient-to-br from-emerald-400 to-teal-500"
                    )}
                  >
                    {msg.role === "user" ? (
                      <User className="w-3.5 h-3.5 text-white" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-3.5 py-2.5",
                      msg.role === "user"
                        ? "bg-emerald-600 text-white rounded-tr-sm"
                        : "bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700/50"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content || "..."}</p>
                    {msg.role === "assistant" && msg.content && (
                      <button
                        onClick={() => (isSpeaking ? stopSpeaking() : speak(msg.content))}
                        className="flex items-center gap-1 mt-1.5 text-xs text-gray-400 hover:text-emerald-400 transition-colors"
                      >
                        {isSpeaking ? (
                          <>
                            <StopCircle className="w-3 h-3" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3" />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="bg-gray-800 border border-gray-700/50 rounded-2xl rounded-tl-sm px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      {texts.thinking}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Voice Listening Overlay */}
      {isListening && (
        <div className="px-4 py-3 bg-gray-900/95 border-t border-gray-800">
          <div className="flex items-center justify-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-red-500/10 animate-ping" />
                <MicOff className="w-5 h-5 text-red-400 relative z-10 cursor-pointer" onClick={toggleListening} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-red-400 font-medium">{texts.listening}</p>
              {interimTranscript && (
                <p className="text-xs text-gray-400 truncate mt-0.5">{interimTranscript}</p>
              )}
            </div>
            {/* Sound wave animation */}
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="w-1 bg-red-400 rounded-full animate-pulse"
                  style={{
                    height: `${8 + i * 4}px`,
                    animationDelay: `${i * 100}ms`,
                    animationDuration: "0.6s",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-gray-800 bg-gray-950/90 backdrop-blur-md px-3 py-3 shrink-0">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          {hasVoiceSupport && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "h-10 w-10 rounded-full shrink-0",
                isListening
                  ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                  : "text-gray-400 hover:text-emerald-400 hover:bg-gray-800"
              )}
              onClick={toggleListening}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </Button>
          )}
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={texts.placeholder}
              className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-full text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
              disabled={isLoading || isListening}
            />
          </div>
          <Button
            type="submit"
            size="icon"
            className="h-10 w-10 rounded-full bg-emerald-500 hover:bg-emerald-600 shrink-0 disabled:opacity-30"
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  )
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}
