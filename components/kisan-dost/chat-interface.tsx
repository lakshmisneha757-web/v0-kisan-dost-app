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
        "గోధుమకు నీరు పెట్టడానికి మంచి సమయం ఏది?",
        "ప్రస్తుత ఉల్లి ధరలు ఎంత?",
      ]
    case "hindi":
      return [
        "इस सीजन में कौन सी फसल उगाएं?",
        "कीटों से फसल कैसे बचाएं?",
        "गेहूं में पानी देने का सही समय?",
        "प्याज का वर्तमान भाव क्या है?",
      ]
    default:
      return [
        "Which crops should I grow this season?",
        "How to protect crops from pests?",
        "Best time to water wheat?",
        "What are current onion prices?",
      ]
  }
}

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        title: "కిసాన్ దోస్త్ AI",
        subtitle: "వ్యవసాయం గురించి ఏదైనా అడగండి",
        greeting: "నమస్కారం, రైతు!",
        welcomeText: "నేను మీ డిజిటల్ వ్యవసాయ సహాయకుడిని. పంటలు, వాతావరణం, మార్కెట్ ధరలు లేదా ఏదైనా వ్యవసాయ సలహా గురించి నన్ను అడగండి.",
        quickQuestions: "త్వరిత ప్రశ్నలు:",
        placeholder: "మీ ప్రశ్న టైప్ చేయండి...",
        thinking: "ఆలోచిస్తున్నాను...",
        listening: "వింటున్నాను...",
        speakNow: "ఇప్పుడు మాట్లాడండి",
        voiceNotSupported: "వాయిస్ మద్దతు లేదు",
      }
    case "hindi":
      return {
        title: "किसान दोस्त AI",
        subtitle: "खेती के बारे में कुछ भी पूछें",
        greeting: "नमस्ते, किसान!",
        welcomeText: "मैं आपका डिजिटल कृषि सहायक हूं। फसलों, मौसम, बाजार भाव या किसी भी कृषि सलाह के बारे में मुझसे पूछें।",
        quickQuestions: "त्वरित प्रश्न:",
        placeholder: "अपना प्रश्न टाइप करें...",
        thinking: "सोच रहा हूं...",
        listening: "सुन रहा हूं...",
        speakNow: "अब बोलें",
        voiceNotSupported: "वॉयस सपोर्ट नहीं है",
      }
    default:
      return {
        title: "Kisan Dost AI",
        subtitle: "Ask anything about farming",
        greeting: "Hello, Farmer!",
        welcomeText: "I am your digital farming assistant. Ask me about crops, weather, market prices, or any farming advice.",
        quickQuestions: "Quick Questions:",
        placeholder: "Type your question...",
        thinking: "Thinking...",
        listening: "Listening...",
        speakNow: "Speak now",
        voiceNotSupported: "Voice not supported",
      }
  }
}

export function ChatInterface({ language }: ChatInterfaceProps) {
  const [input, setInput] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [chatMessages, setChatMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const languageRef = useRef(language)

  // Keep language ref updated
  useEffect(() => {
    languageRef.current = language
  }, [language])

  const texts = getTexts(language)
  const quickQuestions = getQuickQuestions(language)

  // Custom sendMessage function that calls the API directly
  const sendChatMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    }

    setChatMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          language: languageRef.current,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get response")
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ""
      const assistantId = (Date.now() + 1).toString()

      // Add empty assistant message
      setChatMessages(prev => [...prev, { id: assistantId, role: "assistant", content: "" }])

      if (reader) {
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
            
            // Handle data stream format: 0:"text" for text chunks
            if (trimmedLine.startsWith('0:"')) {
              try {
                // Extract text between 0:" and ending "
                const text = trimmedLine.slice(3, -1)
                  .replace(/\\n/g, '\n')
                  .replace(/\\"/g, '"')
                  .replace(/\\\\/g, '\\')
                assistantContent += text
                setChatMessages(prev => 
                  prev.map(m => 
                    m.id === assistantId 
                      ? { ...m, content: assistantContent }
                      : m
                  )
                )
              } catch {
                // Skip parsing errors
              }
            }
          }
        }
      }
    } catch {
      const errorMessage = language === "telugu" 
        ? "క్షమించండి, ఏదో తప్పు జరిగింది. దయచేసి మళ్లీ ప్రయత్నించండి."
        : language === "hindi"
        ? "क्षमा करें, कुछ गलत हो गया। कृपया पुनः प्रयास करें।"
        : "Sorry, something went wrong. Please try again."
      
      // Update the last message or add new error message
      setChatMessages(prev => {
        const last = prev[prev.length - 1]
        if (last && last.role === "assistant" && !last.content) {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: errorMessage } : m)
        }
        return [...prev, { id: (Date.now() + 1).toString(), role: "assistant", content: errorMessage }]
      })
    } finally {
      setIsLoading(false)
    }
  }, [chatMessages, isLoading, language])



  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis
      // Load voices
      const loadVoices = () => {
        synthRef.current?.getVoices()
      }
      loadVoices()
      if (synthRef.current) {
        synthRef.current.onvoiceschanged = loadVoices
      }
    }
  }, [])

  // Speak function
  const speak = useCallback((text: string, forceSpeak = false) => {
    if (!synthRef.current) return
    if (!forceSpeak && !autoSpeak) return
    
    // Cancel any ongoing speech
    synthRef.current.cancel()
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language === "telugu" ? "te-IN" : language === "hindi" ? "hi-IN" : "en-IN"
    utterance.rate = 0.85
    utterance.pitch = 1
    utterance.volume = 1
    
    // Try to find a voice that matches the language
    const voices = synthRef.current.getVoices()
    const langCode = language === "telugu" ? "te" : language === "hindi" ? "hi" : "en"
    const preferredVoice = voices.find(v => v.lang.startsWith(langCode))
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }
    
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    
    synthRef.current.speak(utterance)
  }, [language, autoSpeak])

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }, [])

  // Auto-speak last AI message
  useEffect(() => {
    if (chatMessages.length > 0 && autoSpeak && !isLoading) {
      const lastMessage = chatMessages[chatMessages.length - 1]
      if (lastMessage.role === "assistant" && lastMessage.content) {
        speak(lastMessage.content)
      }
    }
  }, [chatMessages, isLoading, speak, autoSpeak])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = language === "telugu" ? "te-IN" : language === "hindi" ? "hi-IN" : "en-IN"

        recognitionRef.current.onresult = (event) => {
          const transcript = event.results[0][0].transcript
          const isFinal = event.results[0].isFinal
          setInput(transcript)
          if (isFinal) {
            setIsListening(false)
            // Auto-send after voice input
            if (transcript.trim()) {
              setTimeout(() => {
                sendChatMessage(transcript)
                setInput("")
              }, 500)
            }
          }
        }

        recognitionRef.current.onerror = () => {
          setIsListening(false)
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
      }
    }
  }, [language, sendChatMessage])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    stopSpeaking()
    sendChatMessage(input)
    setInput("")
  }

  const handleQuickQuestion = (question: string) => {
    if (isLoading) return
    stopSpeaking()
    sendChatMessage(question)
  }

  const toggleListening = () => {
    if (!recognitionRef.current) return

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      stopSpeaking()
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] -mx-4 -mt-4">
      {/* Header */}
      <header className="bg-emerald-500 text-white px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">{texts.title}</h1>
              <p className="text-xs text-white/80">{texts.subtitle}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "text-white hover:bg-white/20",
              autoSpeak && "bg-white/20"
            )}
            onClick={() => {
              if (isSpeaking) stopSpeaking()
              setAutoSpeak(!autoSpeak)
            }}
          >
            {autoSpeak ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </Button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
        <div className="max-w-lg mx-auto space-y-4">
          {chatMessages.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">{texts.greeting}</h2>
              <p className="text-gray-500 mb-6">{texts.welcomeText}</p>
              
              {/* Quick Questions */}
              <div className="space-y-2">
                <p className="text-sm text-gray-500 mb-3">{texts.quickQuestions}</p>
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
              {chatMessages.map((message) => (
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
                    <div className="text-sm whitespace-pre-wrap leading-relaxed">
                      {message.content}
                    </div>
                    {message.role === "assistant" && message.content && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-6 text-xs text-gray-500 hover:text-emerald-600 p-0"
                        onClick={() => speak(message.content, true)}
                      >
                        <Volume2 className="w-3 h-3 mr-1" />
                        {language === "telugu" ? "వినండి" : language === "hindi" ? "सुनें" : "Listen"}
                      </Button>
                    )}
                  </Card>
                </div>
              ))}
              {isLoading && chatMessages[chatMessages.length - 1]?.role === "user" && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                    <Sprout className="w-4 h-4" />
                  </div>
                  <Card className="px-4 py-3 bg-white border-gray-200 shadow-sm">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{texts.thinking}</span>
                    </div>
                  </Card>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Listening indicator */}
      {isListening && (
        <div className="bg-red-50 border-t border-red-100 px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center justify-center gap-2 text-red-600">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium">{texts.listening} - {texts.speakNow}</span>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white px-4 py-3">
        <div className="max-w-lg mx-auto">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={texts.placeholder}
                className="w-full px-4 py-3 pr-12 rounded-full border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
                disabled={isLoading || isListening}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn(
                  "absolute right-2 top-1/2 -translate-y-1/2",
                  isListening ? "text-red-500 hover:text-red-600" : "text-gray-400 hover:text-gray-600"
                )}
                onClick={toggleListening}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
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

// Add type declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}
