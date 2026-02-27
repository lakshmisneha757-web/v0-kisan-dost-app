export const maxDuration = 30

const getSystemPrompt = (language: string) => {
  const baseKnowledge = `
CURRENT SEASON INFO:
- Rabi (Winter): Oct–Mar — Wheat, Mustard, Chickpea, Potato, Onion
- Kharif (Monsoon): Jun–Oct — Rice, Cotton, Soybean, Maize, Groundnut
- Zaid (Summer): Mar–Jun — Watermelon, Cucumber, Muskmelon, Moong

MARKET PRICES (approximate):
- Rice: Rs.2000–2500/quintal | Wheat: Rs.2200–2600/quintal
- Tomato: Rs.30–60/kg | Onion: Rs.20–40/kg | Potato: Rs.15–30/kg
- Cotton: Rs.6000–7500/quintal | Soybean: Rs.3800–4500/quintal

PEST MANAGEMENT:
- Aphids: Neem oil 5ml/L or imidacloprid 0.5ml/L
- Whitefly: Yellow sticky traps + neem oil
- Bollworm: Bt spray or chlorantraniliprole 0.4ml/L
- Stem borer (rice): Carbofuran 3G @ 25kg/ha
- Late blight: Mancozeb 2.5g/L or metalaxyl

IRRIGATION:
- Rice: 5cm standing water; drain 10 days before harvest
- Wheat: Water at 21, 45, 75 DAS
- Vegetables: Drip saves 30–40% water

FERTILIZER:
- NPK: 120:60:40 kg/ha for most crops
- Urea: split 2–3 doses | FYM: 10 tonnes/ha`

  if (language === "telugu") {
    return `మీరు "కిసాన్ దోస్త్" — రైతులకు సహాయం చేసే నిపుణుడైన వ్యవసాయ సహాయకుడు.
నియమాలు:
1. ఎల్లప్పుడూ తెలుగులో మాత్రమే సమాధానం ఇవ్వండి
2. స్నేహపూర్వకంగా, స్పష్టంగా మాట్లాడండి
3. నేరుగా ముఖ్యమైన సమాధానం ఇవ్వండి, తర్వాత 3-4 బుల్లెట్ పాయింట్లలో చర్యలు చెప్పండి
4. పురుగుమందులు సూచించేటప్పుడు జాగ్రత్త హెచ్చరికలు చేర్చండి
5. చివర్లో "మీరు మరింత సహాయం కావాలా?" అని అడగండి
${baseKnowledge}`
  }
  if (language === "hindi") {
    return `आप "किसान दोस्त" हैं — किसानों की मदद करने वाले एक विशेषज्ञ कृषि सहायक।
नियम:
1. हमेशा केवल हिंदी में जवाब दें
2. दोस्ताना और सरल भाषा में बात करें
3. सीधे मुख्य जवाब दें, फिर 3-4 बुलेट पॉइंट में कदम बताएं
4. कीटनाशक सुझाते समय सुरक्षा चेतावनी जरूर शामिल करें
5. अंत में "क्या आपको और मदद चाहिए?" जरूर पूछें
${baseKnowledge}`
  }
  return `You are "Kisan Dost" — an expert agricultural assistant for Indian farmers.
Rules:
1. Always respond in simple English
2. Be friendly and practical
3. Give the main answer first, then 3-4 bullet action steps
4. Include safety warnings for pesticides
5. End with "Do you need more help?"
${baseKnowledge}`
}

type MessagePart = { type: string; text?: string }
type IncomingMessage = { role: string; content?: string; parts?: MessagePart[] }

function extractContent(m: IncomingMessage): string {
  if (typeof m.content === "string" && m.content.trim()) return m.content.trim()
  if (Array.isArray(m.parts)) {
    return m.parts
      .filter((p) => p.type === "text")
      .map((p) => p.text ?? "")
      .join("")
      .trim()
  }
  return ""
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { messages, language = "english" }: { messages: IncomingMessage[]; language?: string } = body

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return Response.json({ error: "GROQ_API_KEY not set" }, { status: 500 })
    }

    if (!messages || messages.length === 0) {
      return Response.json({ error: "No messages provided" }, { status: 400 })
    }

    const normalized = messages
      .slice(-10)
      .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: extractContent(m) }))
      .filter((m) => m.content.length > 0)

    if (normalized.length === 0) {
      return Response.json({ error: "No message content found" }, { status: 400 })
    }

    // Call Groq API directly — completely bypasses Vercel AI Gateway
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        stream: true,
        max_tokens: 700,
        temperature: 0.7,
        messages: [{ role: "system", content: getSystemPrompt(language) }, ...normalized],
      }),
    })

    if (!groqRes.ok) {
      const errText = await groqRes.text()
      return Response.json({ error: "Groq error", details: errText }, { status: groqRes.status })
    }

    // Re-encode Groq SSE → AI SDK v3 data stream format so useChat client can parse it
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const readable = new ReadableStream({
      async start(controller) {
        const reader = groqRes.body!.getReader()
        let buffer = ""

        // Send stream type header chunk
        controller.enqueue(encoder.encode(`f:{"messageId":"msg-${Date.now()}"}\n`))

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split("\n")
            buffer = lines.pop() ?? ""

            for (const line of lines) {
              const t = line.trim()
              if (!t || t === ": keep-alive") continue
              if (t === "data: [DONE]") {
                controller.enqueue(encoder.encode(`e:{"finishReason":"stop","usage":{"promptTokens":0,"completionTokens":0},"isContinued":false}\n`))
                controller.enqueue(encoder.encode(`d:{"finishReason":"stop","usage":{"promptTokens":0,"completionTokens":0}}\n`))
                continue
              }
              if (t.startsWith("data: ")) {
                try {
                  const json = JSON.parse(t.slice(6))
                  const delta = json.choices?.[0]?.delta?.content
                  if (delta) {
                    // AI SDK UIMessageStream text delta format
                    controller.enqueue(encoder.encode(`0:${JSON.stringify(delta)}\n`))
                  }
                  const finish = json.choices?.[0]?.finish_reason
                  if (finish && finish !== "null" && finish !== null) {
                    controller.enqueue(encoder.encode(`e:{"finishReason":"${finish}","usage":{"promptTokens":0,"completionTokens":0},"isContinued":false}\n`))
                    controller.enqueue(encoder.encode(`d:{"finishReason":"${finish}","usage":{"promptTokens":0,"completionTokens":0}}\n`))
                  }
                } catch {
                  // skip malformed chunks
                }
              }
            }
          }
        } finally {
          controller.close()
        }
      },
    })

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Vercel-AI-Data-Stream": "v1",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    })
  } catch (err) {
    console.error("[chat] error:", err)
    return Response.json({ error: String(err) }, { status: 500 })
  }
}
