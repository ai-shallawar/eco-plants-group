'use client'

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { BookingForm, LeadForm, Links } from './Cards'
import { findStep } from './match'
import type { BotCard, BotConfig, BotLead, BotLink, BotOption, LeadResult } from './types'
import { keep, kept, useHello } from './useHello'
import './chatbot.css'

type Message = { from: 'bot' | 'me'; say: string[]; links?: BotLink[]; cards?: BotCard[] }

const SAVED = 'chat-messages'

type Props = {
  config: BotConfig
  icon: ReactNode
  /** Decoration that arrives with the invitation bubble. */
  arrival?: ReactNode
  onLead: (lead: BotLead) => Promise<LeadResult>
  onBook?: (booking: Record<string, unknown>) => Promise<LeadResult>
}

/** Tap an option or type a question. All answers come from the config, so there is no AI service to pay for. */
export default function Chatbot({ config, icon, arrival, onLead, onBook }: Props) {
  const first = config.steps[config.start]
  const [messages, setMessages] = useState<Message[]>([{ from: 'bot', say: first.say, links: first.links }])
  const [options, setOptions] = useState(first.options)
  const [lead, setLead] = useState('')
  const [typedPhone, setTypedPhone] = useState('')
  const [thinking, setThinking] = useState(false)
  const hello = useHello()
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const opened = useRef(false)
  const remember = useRef('')

  // Bring the visitor's latest question to the top, so a long answer is read from its start
  useEffect(() => {
    const box = log.current
    const mine = box?.querySelectorAll<HTMLElement>('.cb-me')
    const latest = mine?.[mine.length - 1]
    if (box && latest) box.scrollTop = latest.offsetTop - 12
  }, [messages.length])

  // Remember the chat while the visitor moves around the site. Form details and cards are not kept.
  useEffect(() => {
    if (opened.current && !thinking) keep(SAVED, JSON.stringify(messages.slice(-30).map(({ from, say, links }) => ({ from, say, links }))))
  }, [messages, thinking])

  const open = () => {
    hello.finish()
    if (!opened.current) {
      opened.current = true
      try {
        const saved: Message[] = JSON.parse(kept(SAVED) ?? '[]')
        if (saved.length > 1) setMessages(saved)
      } catch {}
    }
    panel.current?.showPopover?.()
    panel.current?.classList.add('shown')
    panel.current?.focus()
  }
  const close = () => {
    panel.current?.hidePopover?.()
    panel.current?.classList.remove('shown')
    opener.current?.focus()
  }

  const reply = (key: string) => {
    const next = config.steps[key]
    setMessages((m) => [...m, { from: 'bot', say: next.say, links: next.links }])
    setOptions(next.options)
    setLead(next.lead ?? '')
    remember.current = ''
  }

  /** `said` is what the visitor sees as their own message. */
  const answer = async (question: string, said = question) => {
    if (thinking) return
    setMessages((m) => [...m, { from: 'me', say: [said] }])
    const key = findStep(config, question)
    const number = key === config.callback ? (question.match(/\+?\d[\d\s().-]{8,}\d/)?.[0] ?? '') : ''
    setTypedPhone(number)
    if (number || !config.smart) return reply(key)
    setThinking(true)
    const smart = await Promise.resolve(config.smart(question, remember.current)).catch(() => null)
    setThinking(false)
    if (!smart) return reply(key)
    setMessages((m) => [...m, { from: 'bot', say: smart.say, cards: smart.cards }])
    setOptions(smart.options)
    setLead('')
    remember.current = smart.remember ?? ''
  }

  const pick = (o: BotOption) => {
    if (o.ask !== undefined) return void answer(o.ask, o.label)
    setTypedPhone('')
    setMessages((m) => [...m, { from: 'me', say: [o.label] }])
    reply(o.step)
  }

  const ask = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const question = String(new FormData(form).get('question')).trim()
    if (!question || thinking) return
    form.reset()
    void answer(question)
  }

  const asked = messages.filter((m) => m.from === 'me').map((m) => m.say[0])
  const last = asked[asked.length - 1]
  const whatsapp = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(`Hi ${config.name}, I was on your website chat${last ? ` asking about: ${last}` : ''}.`.slice(0, 500))}`
  const colors = { '--cb-main': config.colors?.main, '--cb-dark': config.colors?.dark, '--cb-soft': config.colors?.soft } as CSSProperties

  return (
    <>
      <button ref={opener} type="button" className="cb-open" style={colors} onClick={open} aria-haspopup="dialog">
        <span className="cb-badge">{icon}</span>
        <span className="cb-label">{config.openLabel}</span>
      </button>

      {hello.shown && (
        <div className="cb-hello" style={colors}>
          {arrival}
          <button type="button" className="cb-hi" onClick={open}>
            <span className="cb-flight">{icon}</span>
            <strong>{hello.shown === 'first' ? config.hello.first : config.hello.again}</strong>
          </button>
          <button type="button" className="cb-x" onClick={hello.hide} aria-label="Hide this message">
            <Cross size={18} />
          </button>
          <div>
            {config.hello.picks.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  open()
                  pick(p)
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        ref={panel}
        popover="manual"
        role="dialog"
        aria-label={`Chat with ${config.name}`}
        tabIndex={-1}
        className="cb"
        style={colors}
        onKeyDown={(e) => e.key === 'Escape' && close()}
      >
        <div className={thinking ? 'cb-top busy' : 'cb-top'}>
          <span className="cb-badge">{icon}</span>
          <div>
            <strong>{config.name}</strong>
            <span>{config.tagline}</span>
          </div>
          <button type="button" onClick={close} aria-label="Close chat">
            <Cross size={24} />
          </button>
        </div>

        <div className="cb-log" ref={log}>
          <div role="log" className="cb-msgs" aria-busy={thinking}>
            {messages.map((m, i) => (
              <div key={i} className="cb-turn">
                <div className={m.from === 'me' ? 'cb-me' : 'cb-bot'}>
                  {m.say.map((line, j) => (
                    <p key={j}>{line}</p>
                  ))}
                  {m.links && <Links links={m.links} />}
                </div>
                {m.cards?.map((c, j) => (
                  <div key={j} className="cb-card">
                    {c.kind === 'links' && <Links links={c.links} />}
                    {c.kind === 'estimate' && (
                      <>
                        <span>{c.title}</span>
                        <strong className="cb-amount">{c.amount}</strong>
                        <p>{c.note}</p>
                      </>
                    )}
                    {c.kind === 'booking' && onBook && (
                      <BookingForm card={c} phone={config.phone} consent={config.consent} onBook={onBook} />
                    )}
                  </div>
                ))}
              </div>
            ))}
            {thinking && (
              <div className="cb-bot">
                <span className="cb-dots" role="status" aria-label="Finding an answer">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            )}
          </div>

          {lead && !thinking && (
            <LeadForm
              key={messages.length}
              phone={config.phone}
              consent={config.consent}
              onLead={onLead}
              about={lead}
              message={`From the website chat. They chose or asked: ${asked.join(' > ')}`}
              typed={typedPhone}
            />
          )}

          {options && !thinking && (
            <div className="cb-options">
              {options.map((o) => (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => {
                    pick(o)
                    // The tapped button goes away, so keep keyboard focus in the chat
                    panel.current?.focus()
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="cb-end">
          <form onSubmit={ask}>
            <input
              name="question"
              aria-label="Type your question"
              placeholder="Type your question"
              maxLength={600}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button disabled={thinking}>Ask</button>
          </form>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            Talk to a person on WhatsApp
          </a>
        </div>
      </div>
    </>
  )
}

function Cross({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}
