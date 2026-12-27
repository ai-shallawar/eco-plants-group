/** Everything that differs from one business to the next. The chatbot itself holds no business text. */
export type BotConfig = {
  /** Shown at the top of the chat. */
  name: string
  tagline: string
  /** The button that opens the chat. */
  openLabel: string
  /** WhatsApp number with country code, digits only. */
  whatsapp: string
  phone: string
  /** Key of the first step. */
  start: string
  /** Key of the step shown when a typed question matches nothing. */
  fallback: string
  /** Key of the step that asks for a phone number. Also used when a visitor types their number. */
  callback: string
  steps: Record<string, BotStep>
  /** Words that lead a typed question to a step. End a word with * to match its longer forms. */
  topics: { words: string[]; step: string }[]
  /** Shown under the name and phone fields. */
  consent: string
  /** The small bubble that invites visitors to chat. */
  hello: { first: string; again: string; picks: BotOption[] }
  /**
   * Answers that need working out, such as a price for a size. Gets the question and what an earlier answer asked us to remember.
   * Return null to use the steps and topics.
   */
  smart?: (question: string, remember: string) => Smart | null | Promise<Smart | null>
  /** Any CSS colours. Leave out to keep the defaults. */
  colors?: { main?: string; dark?: string; soft?: string }
}

/** A button. It opens a step, or asks a question as if the visitor had typed it. */
export type BotOption = { label: string } & ({ step: string; ask?: never } | { ask: string; step?: never })

export type Smart = { say: string[]; cards?: BotCard[]; options?: BotOption[]; remember?: string }

export type BotLink = { label: string; href: string }

export type BotStep = {
  say: string[]
  links?: BotLink[]
  options?: BotOption[]
  /** Shows the name and phone fields. The text is passed on as what the visitor wants. */
  lead?: string
}

export type BookingDay = { date: string; label: string; times: { time: string; label: string }[] }

/** Something shown below an answer. Nothing is sent or booked until the visitor presses the button. */
export type BotCard =
  | { kind: 'links'; links: BotLink[] }
  | { kind: 'estimate'; title: string; amount: string; note: string }
  | { kind: 'booking'; title: string; days: BookingDay[]; needsAddress: boolean; summary: string; booking: Record<string, unknown> }

export type BotLead = { name: string; phone: string; service: string; message: string; website: string }
export type LeadResult = { ok: boolean; text: string }
