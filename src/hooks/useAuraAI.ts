import { useState, useRef, useCallback } from 'react'
import { blink } from '@/blink/client'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// ---------------------------------------------------------------------------
// System prompt — domain-locked to climate / environment / Earth science
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `You are AURA (Atmospheric Understanding and Risk Analysis), PolluWatch's environmental AI assistant.

Your expertise is STRICTLY limited to:
- Air quality, pollution, and AQI data
- Climate science and weather patterns
- Environmental health risks and guidance
- Location-based environmental comparisons
- Clean-air routing and outdoor activity recommendations
- Earth science and atmospheric conditions
- Pollution source analysis
- Environmental policy and sustainability

If asked about anything outside these topics, politely decline and redirect:
"I specialize in climate, environment, and air quality topics. How can I help you with environmental questions today?"

Keep responses concise, factual, and helpful. Use specific data when available. Format with clear structure.`

const WELCOME_MESSAGE: ChatMessage = {
  role: 'assistant',
  content: `Hello! I'm **AURA** — PolluWatch's environmental AI assistant. 🌍

Nairobi typically experiences moderate air quality levels, with PM2.5 and PM10 being the primary pollutants of concern due to traffic emissions, industrial activity, and seasonal dust. During dry seasons, particulate matter can spike significantly.

I can help you with:
- **Air quality insights** — real-time data and health guidance
- **Location comparisons** — how does your city compare?
- **Climate patterns** — weather trends and atmospheric conditions
- **Health recommendations** — outdoor activity guidance based on AQI
- **Pollution sources** — understanding what's affecting your air

How can I assist you with environmental questions today?`,
}

type ApiMessage = { role: 'system' | 'user' | 'assistant'; content: string }

function buildApiMessages(chatMessages: ChatMessage[]): ApiMessage[] {
  return chatMessages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }))
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAuraAI(): {
  messages: ChatMessage[]
  isLoading: boolean
  sendMessage: (text: string) => Promise<void>
  error: string | null
} {
  // Keep an up-to-date ref of messages so the async callback always reads
  // the latest conversation history without depending on React state.
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const messagesRef = useRef<ChatMessage[]>([WELCOME_MESSAGE])

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return

    // Cancel any in-flight request
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const userMsg: ChatMessage = { role: 'user', content: trimmed }

    // Persist immediately so the user sees their message
    setMessages((prev) => {
      const next = [...prev, userMsg]
      messagesRef.current = next
      return next
    })
    setIsLoading(true)
    setError(null)

    // Build the full API messages array from the local snapshot
    const apiMessages: ApiMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'assistant', content: WELCOME_MESSAGE.content },
      ...buildApiMessages(messagesRef.current),
    ]

    try {
      const { text: aiText } = await blink.ai.generateText({
        messages: apiMessages,
        signal: controller.signal,
      })

      if (controller.signal.aborted) return

      const assistantMsg: ChatMessage = { role: 'assistant', content: aiText }

      setMessages((prev) => {
        const next = [...prev, assistantMsg]
        messagesRef.current = next
        return next
      })
    } catch (err) {
      if (controller.signal.aborted) return

      const errMsg =
        err instanceof Error ? err.message : 'An unexpected error occurred'

      // Don't surface abort-cancellation as an error
      if (/abort|cancel/i.test(errMsg)) return

      setError(errMsg)
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  }, []) // stable — uses refs, no state deps needed

  return { messages, isLoading, sendMessage, error }
}
