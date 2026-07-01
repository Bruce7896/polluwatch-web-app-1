import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, Shield, TrendingUp, MapPin, Heart, Activity, Brain } from 'lucide-react'
import { Button } from '@blinkdotnew/ui'
import { useAuth } from '@/hooks/useAuth'
import { useAuraAI, type ChatMessage } from '@/hooks/useAuraAI'

const CAPABILITY_TAGS = [
  { label: 'Real-Time AQI Analysis', icon: Activity },
  { label: 'Health Risk Assessment', icon: Heart },
  { label: 'Forecast & Predictions', icon: TrendingUp },
  { label: 'Location-Specific Advice', icon: MapPin },
  { label: 'Pollution Source Tracking', icon: Shield },
  { label: 'Historical Comparisons', icon: Brain },
  { label: 'Emergency Alerts', icon: Sparkles },
]

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-md'
            : 'bg-card border border-border text-card-foreground rounded-bl-md'
        }`}
      >
        {message.content}
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-start"
    >
      <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export function AuraChat() {
  const { user, isLoading: authLoading, login } = useAuth()
  const { messages, isLoading, sendMessage } = useAuraAI()
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    sendMessage(trimmed)
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <section id="aura" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-start">
          {/* Left: AURA avatar + capabilities */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            className="lg:sticky lg:top-28"
          >
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              {/* Spinning orb */}
              <div className="relative mb-6">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary via-accent to-primary bg-[length:300%_300%] animate-gradient-shift flex items-center justify-center shadow-lg shadow-primary/20">
                  <span className="font-mono font-bold text-2xl text-primary-foreground">AI</span>
                </div>
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-primary/30"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>

              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                AURA
              </h2>
              <p className="text-sm text-muted-foreground mt-1 font-mono">
                Atmospheric Understanding and Risk Analysis
              </p>
              <p className="text-sm text-muted-foreground mt-3 max-w-sm leading-relaxed">
                Your personal environmental AI assistant. AURA monitors global air quality data in
                real time and provides personalized recommendations to protect your health.
              </p>

              {/* Capability tags */}
              <div className="flex flex-wrap gap-2 mt-5 justify-center lg:justify-start">
                {CAPABILITY_TAGS.map((tag) => (
                  <span
                    key={tag.label}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted border border-border text-[10px] font-medium text-muted-foreground"
                  >
                    <tag.icon className="h-3 w-3" />
                    {tag.label}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Chat interface */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="bg-card border border-border rounded-2xl shadow-card overflow-hidden"
          >
            {/* Chat header */}
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
              <span className="font-heading font-semibold text-sm text-foreground">
                AURA Environmental Assistant
              </span>
              <span className="text-[10px] text-muted-foreground">AI-powered</span>
            </div>

            {/* Messages area */}
            <div
              ref={scrollRef}
              className="px-4 py-4 space-y-3 max-h-96 overflow-y-auto"
            >
              {authLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                </div>
              ) : !user ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Shield className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="text-sm text-foreground font-medium mb-1">Sign in to chat with AURA</p>
                  <p className="text-xs text-muted-foreground mb-4 max-w-xs">
                    Unlock personalized air quality insights and health recommendations.
                  </p>
                  <Button size="sm" onClick={login}>
                    Sign In
                  </Button>
                </div>
              ) : (
                <>
                  <AnimatePresence>
                    {messages.map((msg, i) => (
                      <ChatBubble key={i} message={msg} />
                    ))}
                  </AnimatePresence>
                  {isLoading && <TypingIndicator />}
                </>
              )}
            </div>

            {/* Input row */}
            {user && (
              <div className="flex items-center gap-2 px-4 py-3 border-t border-border">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask AURA about air quality..."
                  disabled={isLoading}
                  aria-label="Chat message"
                  className="flex-1 bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground disabled:opacity-50"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-colors duration-150"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
