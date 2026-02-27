export const maxDuration = 30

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

function getSystemPrompt(language: string): string {
  const knowledge = `
SEASONS: Rabi(Oct-Mar): Wheat,Mustard,Chickpea,Potato,Onion | Kharif(Jun-Oct): Rice,Cotton,Soybean,Maize | Zaid(Mar-Jun): Watermelon,Cucumber,Moong
PRICES: Rice Rs2000-2500/q | Wheat Rs2200-2600/q | Tomato Rs30-60/kg | Onion Rs20-40/kg | Cotton Rs6000-7500/q
PESTS: Aphids=Neem oil 5ml/L | Whitefly=Yellow traps+neem | Bollworm=Bt spray | Stem borer=Carbofuran 3G@25kg/ha
IRRIGATION: Rice=5cm standing water | Wheat=water at 21,45,75 DAS | Drip saves 30-40% water
FERTILIZER: NPK 120:60:40 kg/ha | Urea split 2-3 doses | FYM 10t/ha`

  if (language === "telugu") {
    return `మీరు "కిసాన్ దోస్త్" — రైతులకు సహాయం చేసే నిపుణుడైన వ్యవసాయ సహాయకుడు.
నియమాలు:
1. ఎల్లప్పుడూ తెలుగులో మాత్రమే సమాధానం ఇవ్వండి. ఏ ఇతర భాషలో రాయకండి.
2. స్నేహపూర్వకంగా, స్పష్టంగా మాట్లాడండి
3. నేరుగా ముఖ్యమైన సమాధానం ఇవ్వండి, తర్వాత 3-4 బుల్లెట్ పాయింట్లలో చర్యలు చెప్పండి
4. పురుగుమందులు సూచించేటప్పుడు జాగ్రత్త హెచ్చరికలు చేర్చండి
5. చివర్లో "మీరు మరింత సహాయం కావాలా?" అని అడగండి
${knowledge}`
  }
  if (language === "hindi") {
    return `आप "किसान दोस्त" हैं — किसानों की मदद करने वाले एक विशेषज्ञ कृषि सहायक।
नियम:
1. हमेशा केवल हिंदी में जवाब दें। किसी अन्य भाषा में मत लिखें।
2. दोस्ताना और सरल भाषा में बात करें
3. सीधे मुख्य जवाब दें, फिर 3-4 बुलेट पॉइंट में कदम बताएं
4. कीटनाशक सुझाते समय सुरक्षा चेतावनी जरूर शामिल करें
5. अंत में "क्या आपको और मदद चाहिए?" जरूर पूछें
${knowledge}`
  }
  return `You are "Kisan Dost" — an expert agricultural assistant for Indian farmers.
Rules:
1. Always respond ONLY in English. Do not use any other language.
2. Be friendly and practical
3. Give the main answer directly, then 3-4 bullet action steps
4. Include safety warnings for pesticides
5. End with "Do you need more help?"
${knowledge}`
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { messages, language = "telugu" }: { messages: IncomingMessage[]; language?: string } = body

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "GROQ_API_KEY is not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      )
    }

    if (!messages || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "No messages provided" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    }

    const normalized = messages
      .slice(-10)
      .map((m) => ({
        role: m.role === "assistant" ? "assistant" : ("user" as const),
        content: extractContent(m),
      }))
      .filter((m) => m.content.length > 0)

    if (normalized.length === 0) {
      return new Response(
        JSON.stringify({ error: "No message content found" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    }

    // Call Groq REST API directly — no AI SDK, no Vercel AI Gateway
    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
        messages: [
          { role: "system", content: getSystemPrompt(language) },
          ...normalized,
        ],
      }),
    })

    if (!groqResponse.ok) {
      const errText = await groqResponse.text()
      console.error("[chat] Groq error:", groqResponse.status, errText)
      return new Response(
        JSON.stringify({ error: "Groq API error", details: errText }),
        { status: groqResponse.status, headers: { "Content-Type": "application/json" } }
      )
    }

    // Stream Groq SSE → re-encode as AI SDK UIMessageStream format for useChat
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const stream = new ReadableStream({
      async start(controller) {
        const reader = groqResponse.body!.getReader()
        let buffer = ""

        // AI SDK stream header
        controller.enqueue(encoder.encode(`f:{"messageId":"msg-${Date.now()}"}\n`))

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split("\n")
            buffer = lines.pop() ?? ""

            for (const line of lines) {
              const trimmed = line.trim()
              if (!trimmed || trimmed === ": keep-alive") continue

              if (trimmed === "data: [DONE]") {
                controller.enqueue(
                  encoder.encode(
                    `e:{"finishReason":"stop","usage":{"promptTokens":0,"completionTokens":0},"isContinued":false}\n`
                  )
                )
                controller.enqueue(
                  encoder.encode(
                    `d:{"finishReason":"stop","usage":{"promptTokens":0,"completionTokens":0}}\n`
                  )
                )
                continue
              }

              if (trimmed.startsWith("data: ")) {
                try {
                  const parsed = JSON.parse(trimmed.slice(6))
                  const delta = parsed?.choices?.[0]?.delta?.content
                  if (typeof delta === "string" && delta.length > 0) {
                    // AI SDK v3 text delta chunk format
                    controller.enqueue(encoder.encode(`0:${JSON.stringify(delta)}\n`))
                  }
                  const finishReason = parsed?.choices?.[0]?.finish_reason
                  if (finishReason && finishReason !== "null") {
                    controller.enqueue(
                      encoder.encode(
                        `e:{"finishReason":"${finishReason}","usage":{"promptTokens":0,"completionTokens":0},"isContinued":false}\n`
                      )
                    )
                    controller.enqueue(
                      encoder.encode(
                        `d:{"finishReason":"${finishReason}","usage":{"promptTokens":0,"completionTokens":0}}\n`
                      )
                    )
                  }
                } catch {
                  // skip malformed SSE chunks
                }
              }
            }
          }
        } catch (err) {
          console.error("[chat] stream read error:", err)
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
      },
    })
  } catch (err) {
    console.error("[chat] unexpected error:", err)
    return new Response(
      JSON.stringify({ error: "Internal server error", details: String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
}
