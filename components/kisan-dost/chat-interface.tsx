"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Send, Mic, MicOff, Sprout, User, Loader2, Sparkles, Volume2, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Language } from "@/lib/auth-context"

interface ChatInterfaceProps {
  language: Language
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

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
        "How to protect from pests?",
        "When to water crops?",
        "What are onion prices?",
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
        welcomeText: "నేను మీ వ్యవసాయ సహాయకుడిని. పంటలు, మార్కెట్ ధరలు గురించి అడగండి.",
        quickQuestions: "త్వరిత ప్రశ్నలు:",
        placeholder: "మీ ప్రశ్న టైప్ చేయండి...",
        thinking: "ఆలోచిస్తున్నాను...",
        listening: "వింటున్నాను...",
        speakNow: "మాట్లాడండి",
        listen: "వినండి",
      }
    case "hindi":
      return {
        title: "किसान दोस्त AI",
        subtitle: "खेती के बारे में पूछें",
        greeting: "नमस्ते किसान!",
        welcomeText: "मैं आपका कृषि सहायक हूं। फसलों, बाजार भाव के बारे में पूछें।",
        quickQuestions: "त्वरित प्रश्न:",
        placeholder: "अपना प्रश्न टाइप करें...",
        thinking: "सोच रहा हूं...",
        listening: "सुन रहा हूं...",
        speakNow: "बोलें",
        listen: "सुनें",
      }
    default:
      return {
        title: "Kisan Dost AI",
        subtitle: "Ask about farming",
        greeting: "Hello Farmer!",
        welcomeText: "I am your farming assistant. Ask me about crops and market prices.",
        quickQuestions: "Quick Questions:",
        placeholder: "Type your question...",
        thinking: "Thinking...",
        listening: "Listening...",
        speakNow: "Speak now",
        listen: "Listen",
      }
  }
}

export function ChatInterface({ language }: ChatInterfaceProps) {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  // Refs to avoid stale closures
  const messagesRef = useRef<Message[]>([])
  const isLoadingRef = useRef(false)
  const autoSpeakRef = useRef(false)
  const pendingVoiceTextRef = useRef<string | null>(null)

  // Keep refs in sync
  useEffect(() => { messagesRef.current = messages }, [messages])
  useEffect(() => { isLoadingRef.current = isLoading }, [isLoading])
  useEffect(() => { autoSpeakRef.current = autoSpeak }, [autoSpeak])

  const texts = getTexts(language)
  const quickQuestions = getQuickQuestions(language)

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis
    }
  }, [])

  // Speak text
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

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }, [])

  // Send message to API (reads from refs to avoid stale closure)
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
          messages: allMessages.map(m => ({ role: m.role, content: m.content })),
          language,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No reader")

      const decoder = new TextDecoder()
      let fullContent = ""

      setMessages(prev => [...prev, { id: assistantId, role: "assistant", content: "" }])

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
                setMessages(prev =>
                  prev.map(m =>
                    m.id === assistantId ? { ...m, content: fullContent } : m
                  )
                )
              }
            } catch {
              const rawText = trimmedLine.substring(2)
              if (rawText.startsWith('"') && rawText.endsWith('"')) {
                const extracted = rawText.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"')
                fullContent += extracted
                setMessages(prev =>
                  prev.map(m =>
                    m.id === assistantId ? { ...m, content: fullContent } : m
                  )
                )
              }
            }
          }
        }
      }

      // Process remaining buffer
      if (buffer.trim()) {
        const trimmedLine = buffer.trim()
        if (trimmedLine.startsWith("0:")) {
          try {
            const textContent = JSON.parse(trimmedLine.substring(2))
            if (typeof textContent === "string") {
              fullContent += textContent
              setMessages(prev =>
                prev.map(m =>
                  m.id === assistantId ? { ...m, content: fullContent } : m
                )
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
      
      const errorMsg = language === "telugu"
        ? "క్షమించండి, తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి."
        : language === "hindi"
        ? "क्षमा करें, कुछ गलत हुआ। फिर से प्रयास करें।"
        : "Sorry, something went wrong. Please try again."

      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== assistantId)
        return [...filtered, { id: assistantId, role: "assistant", content: errorMsg }]
      })
    } finally {
      setIsLoading(false)
    }
  }, [language, speak])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === "undefined") return

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return

    const recognition = new SR()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = language === "telugu" ? "te-IN" : language === "hindi" ? "hi-IN" : "en-US"

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript
      if (transcript) {
        pendingVoiceTextRef.current = transcript
      }
    }

    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)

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

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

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
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch {
        setIsListening(false)
      }
    }
  }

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
          <Button
            variant="ghost"
            size="icon"
            className={cn("text-white hover:bg-white/20", autoSpeak && "bg-white/20")}
            onClick={() => {
              stopSpeaking()
              setAutoSpeak(!autoSpeak)
            }}
          >
            {autoSpeak ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </Button>
        </div>
      </header>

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
                    onClick={() => doSend(q)}
                    disabled={isLoading}
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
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
                    <p className="text-sm whitespace-pre-wrap">{msg.content || "..."}</p>
                    {msg.role === "assistant" && msg.content && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-1 h-6 text-xs text-gray-500 hover:text-emerald-600 p-0"
                        onClick={() => isSpeaking ? stopSpeaking() : speak(msg.content)}
                      >
                        <Volume2 className="w-3 h-3 mr-1" />
                        {texts.listen}
                      </Button>
                    )}
                  </Card>
                </div>
              ))}
              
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
            {texts.listening} - {texts.speakNow}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t bg-white px-4 py-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={texts.placeholder}
              className="w-full px-4 py-2.5 pr-10 rounded-full border focus:outline-none focus:ring-2 focus:ring-emerald-500"
              disabled={isLoading}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8",
                isListening && "text-red-500"
              )}
              onClick={toggleListening}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </Button>
          </div>
          <Button
            type="submit"
            size="icon"
            className="rounded-full w-10 h-10 bg-emerald-500 hover:bg-emerald-600"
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
