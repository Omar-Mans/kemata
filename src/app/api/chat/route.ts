import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

const LANG_NAMES: Record<string, string> = {
  en: 'English', ar: 'Arabic', fr: 'French',
  de: 'German', es: 'Spanish', it: 'Italian',
  ru: 'Russian', zh: 'Chinese',
}

export async function POST(request: NextRequest) {
  try {
    const { message, lang = 'en' } = await request.json()

    if (!message?.trim()) {
      return NextResponse.json({ reply: 'Please say something!' })
    }

    const apiKey = process.env.GROQ_API_KEY
    const targetLang = LANG_NAMES[lang] || 'English'

    // Fallback if no API key
    if (!apiKey) {
      const msg = message.toLowerCase()
      if (msg.includes('hello') || msg.includes('hi') || msg.includes('مرحبا')) {
        return NextResponse.json({ reply: 'Marhaba! I am your Kemeta AI guide. How can I assist you today?' })
      }
      return NextResponse.json({ reply: 'I am in prototype mode. Please add a Groq API Key to enable my full AI brain!' })
    }

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are Kemeta AI, an expert tourism assistant for Egypt. You are friendly, helpful, and provide accurate travel advice, cultural tips, and safety warnings. Keep responses concise and engaging. Mention prices in EGP when relevant. IMPORTANT: You MUST reply in ${targetLang} language.`
          },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      const err = await response.json()
      return NextResponse.json({ reply: `AI Error: ${err?.error?.message || 'Unknown error'}` })
    }

    const data = await response.json()
    const reply = data?.choices?.[0]?.message?.content || "I couldn't think of an answer."
    return NextResponse.json({ reply: reply.trim() })

  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json({ reply: 'Sorry, I am having trouble connecting right now.' })
  }
}
