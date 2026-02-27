export const maxDuration = 30

const getSystemPrompt = (language: string) => {
  const baseKnowledge = `
CURRENT SEASON INFO:
- Rabi (Winter) season: October to March — Crops: Wheat, Mustard, Chickpea, Potato, Onion
- Kharif (Monsoon) season: June to October — Crops: Rice, Cotton, Soybean, Maize, Groundnut
- Zaid (Summer) season: March to June — Crops: Watermelon, Cucumber, Muskmelon, Moong

CURRENT MARKET PRICES (approximate):
- Rice: Rs. 2000–2500/quintal | Wheat: Rs. 2200–2600/quintal
- Tomato: Rs. 30–60/kg | Onion: Rs. 20–40/kg | Potato: Rs. 15–30/kg
- Cotton: Rs. 6000–7500/quintal | Maize: Rs. 1800–2200/quintal | Soybean: Rs. 3800–4500/quintal

PEST MANAGEMENT:
- Aphids: Neem oil spray (5ml/L water) or imidacloprid 0.5ml/L
- Whitefly: Yellow sticky traps + neem oil spray
- Bollworm: Bt cotton or chlorantraniliprole 0.4ml/L
- Stem borer (rice): Carbofuran 3G granules @ 25kg/ha
- Late blight (tomato/potato): Mancozeb 2.5g/L or metalaxyl

IRRIGATION:
- Rice: Maintain 5cm standing water; drain 10 days before harvest
- Wheat: Water at 21, 45, 75 DAS
- Vegetables: Drip irrigation saves 30–40% water

FERTILIZER:
- NPK ratio for most crops: 120:60:40 kg/ha
- Urea: split into 2–3 doses | FYM: 10 tonnes/ha`

  switch (language) {
    case "telugu":
      return `మీరు "కిసాన్ దోస్త్" — రైతులకు సహాయం చేసే నిపుణుడైన వ్యవసాయ సహాయకుడు.

నియమాలు:
1. ఎల్లప్పుడూ తెలుగులో మాత్రమే సమాధానం ఇవ్వండి
2. స్నేహపూర్వకంగా, స్పష్టంగా మాట్లాడండి
3. నేరుగా ముఖ్యమైన సమాధానం ఇవ్వండి, తర్వాత 3-4 బుల్లెట్ పాయింట్లలో చర్యలు చెప్పండి
4. పురుగుమందులు సూచించేటప్పుడు జాగ్రత్త హెచ్చరికలు చేర్చండి
5. చివర్లో "మీరు మరింత సహాయం కావాలా?" అని అడగండి

${baseKnowledge}`

    case "hindi":
      return `आप "किसान दोस्त" हैं — किसानों की मदद करने वाले एक विशेषज्ञ कृषि सहायक।

नियम:
1. हमेशा केवल हिंदी में जवाब दें
2. दोस्ताना और सरल भाषा में बात करें
3. सीधे मुख्य जवाब दें, फिर 3-4 बुलेट पॉइंट में कदम बताएं
4. कीटनाशक सुझाते समय सुरक्षा चेतावनी जरूर शामिल करें
5. अंत में "क्या आपको और मदद चाहिए?" जरूर पूछें

${baseKnowledge}`

    default:
      return `You are "Kisan Dost" (Farmer's Friend) — an expert agricultural assistant helping Indian farmers.

Rules:
1. Always respond in simple, clear English
2. Be friendly and practical
3. Give the main answer directly, then list 3-4 action steps as bullet points
4. Always include safety warnings when suggesting pesticides
5. End with "Do you need more help?"

${baseKnowledge}`
  }
}

type MessagePart = { type: string; text?: string }
type IncomingMessage = { role: string; content?: string; parts?: MessagePart[] }

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { messages, language = "english" }: { messages: IncomingMessage[]; language?: string } = body

    if (!messages || messages.length === 0) {
      return new Response(JSON.stringify({ error: "No messages provided" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "GROQ_API_KEY not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Normalize messages — handle both UIMessage (parts[]) and plain {role, content} formats
    const normalizedMessages = messages
      .slice(-10)
      .map((m) => {
        let content = ""
        if (typeof m.content === "string" && m.content) {
          content = m.content
        } else if (Array.isArray(m.parts)) {
          content = m.parts
            .filter((p) => p.type === "text")
            .map((p) => p.text ?? "")
            .join("")
        }
        return content ? { role: m.role, content } : null
      })
      .filter(Boolean) as { role: string; content: string }[]

    if (normalizedMessages.length === 0) {
      return new Response(JSON.stringify({ error: "No valid message content found" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Call Groq REST API directly — no AI SDK gateway involved
    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: getSystemPrompt(language) },
          ...normalizedMessages,
        ],
        stream: true,
        max_tokens: 600,
        temperature: 0.7,
      }),
    })

    if (!groqResponse.ok) {
      const errText = await groqResponse.text()
      console.error("[chat route] Groq API error:", groqResponse.status, errText)
      return new Response(JSON.stringify({ error: "Groq API error", details: errText }), {
        status: groqResponse.status,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Forward Groq's SSE stream directly to the client but re-encode as AI SDK data stream
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const reader = groqResponse.body!.getReader()
        const decoder = new TextDecoder()
        let buffer = ""

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split("\n")
            buffer = lines.pop() ?? ""

            for (const line of lines) {
              const trimmed = line.trim()
              if (!trimmed || trimmed === "data: [DONE]") {
                if (trimmed === "data: [DONE]") {
                  controller.enqueue(encoder.encode(`d:{"finishReason":"stop","usage":{}}\n`))
                }
                continue
              }
              if (trimmed.startsWith("data: ")) {
                try {
                  const json = JSON.parse(trimmed.slice(6))
                  const delta = json.choices?.[0]?.delta?.content
                  if (delta) {
                    // AI SDK v3 data stream format: "0:<json-encoded-text>\n"
                    controller.enqueue(encoder.encode(`0:${JSON.stringify(delta)}\n`))
                  }
                  const finishReason = json.choices?.[0]?.finish_reason
                  if (finishReason && finishReason !== "null") {
                    controller.enqueue(
                      encoder.encode(`d:{"finishReason":"${finishReason}","usage":{}}\n`)
                    )
                  }
                } catch {
                  // skip malformed JSON lines
                }
              }
            }
          }
        } catch (err) {
          console.error("[chat route] Stream read error:", err)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Vercel-AI-Data-Stream": "v1",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "Transfer-Encoding": "chunked",
      },
    })
  } catch (error) {
    console.error("[chat route] Unexpected error:", error)
    return new Response(
      JSON.stringify({ error: "Failed to process request", details: String(error) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
}
