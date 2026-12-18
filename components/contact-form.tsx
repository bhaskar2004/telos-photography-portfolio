"use client"

import { useState, useRef } from "react"
import { ArrowRight, CheckCircle2, AlertCircle } from "lucide-react"
import { photos } from "@/lib/data"

export type InquiryType =
  | "Editorial Commission"
  | "Portrait Session"
  | "Archival Print"
  | "Collaboration"

const INQUIRY_TYPES: InquiryType[] = [
  "Editorial Commission",
  "Portrait Session",
  "Archival Print",
  "Collaboration",
]

const SCOPE_OPTIONS: Record<InquiryType, string[]> = {
  "Editorial Commission": [
    "Single-day feature / story",
    "Multi-day travel assignment",
    "Brand campaign / lookbook",
  ],
  "Portrait Session": [
    "Studio portrait (60 min)",
    "Location portrait (2 hrs)",
    "Artist / founder profile",
  ],
  "Archival Print": [
    "Small edition (12 × 16 in)",
    "Standard edition (16 × 20 in)",
    "Collector framed edition (20 × 24 in)",
  ],
  Collaboration: [
    "Exhibition / gallery curation",
    "Publication / zine feature",
    "Creative direction",
  ],
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FormStatus = "idle" | "sending" | "sent" | "error"

interface ContactFormProps {
  variant?: "compact" | "booking"
  initialSubject?: string | null
  initialPlate?: string | null
  initialFrame?: string | null
  initialMat?: string | null
}

type FieldName = "name" | "email" | "message"

const FRAME_LABELS: Record<string, string> = {
  unframed: "Unframed sheet",
  obsidian: "Matte Obsidian frame",
  oak: "Natural Oak frame",
  walnut: "Aged Walnut frame",
}

export function ContactForm({
  variant = "compact",
  initialSubject = null,
  initialPlate = null,
  initialFrame = null,
  initialMat = null,
}: ContactFormProps) {
  const isBooking = variant === "booking"

  const resolvedInitialType: InquiryType =
    initialSubject === "print"
      ? "Archival Print"
      : initialSubject === "portrait"
        ? "Portrait Session"
        : "Editorial Commission"

  const matchedPlate = initialPlate
    ? photos.find((p) => p.slug === initialPlate)
    : undefined

  const frameDesc = initialFrame && FRAME_LABELS[initialFrame]
    ? ` (${FRAME_LABELS[initialFrame]}${initialMat === "cotton" ? " + 2 in cotton mat" : ""})`
    : ""

  const [inquiryType, setInquiryType] = useState<InquiryType>(resolvedInitialType)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [timeline, setTimeline] = useState("")
  const [scope, setScope] = useState(SCOPE_OPTIONS[resolvedInitialType][0])
  const [plate, setPlate] = useState(matchedPlate ? matchedPlate.slug : "")
  const [message, setMessage] = useState(
    matchedPlate
      ? `I'd like to inquire about an archival print of "${matchedPlate.title}" (${matchedPlate.plateCode})${frameDesc}.`
      : ""
  )

  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    message: false,
  })
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [status, setStatus] = useState<FormStatus>("idle")
  const [serverError, setServerError] = useState<string | null>(null)
  const [referenceId, setReferenceId] = useState<string | null>(null)

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const validateField = (field: FieldName, value: string): string | undefined => {
    const v = value.trim()
    if (field === "name") {
      if (!v) return "Please enter your name."
      if (v.length < 2) return "Name must be at least 2 characters."
    }
    if (field === "email") {
      if (!v) return "Please enter your email address."
      if (!EMAIL_RE.test(v)) return "Enter an email address in the format you@example.com."
    }
    if (field === "message") {
      if (!v) return "Please share a short note about your inquiry."
      if (v.length < 10) return "Message should be at least 10 characters long."
    }
    return undefined
  }

  const handleBlur = (field: FieldName, value: string) => {
    setTouched((t) => ({ ...t, [field]: true }))
    const err = validateField(field, value)
    setErrors((prev) => ({ ...prev, [field]: err }))
  }

  const handleInputChange = (field: FieldName, value: string) => {
    if (field === "name") setName(value)
    if (field === "email") setEmail(value)
    if (field === "message") setMessage(value)

    if (errors[field]) {
      const err = validateField(field, value)
      setErrors((prev) => ({ ...prev, [field]: err }))
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === "sending") return

    const nextErrors: Partial<Record<FieldName, string>> = {
      name: validateField("name", name),
      email: validateField("email", email),
      message: validateField("message", message),
    }

    setTouched({ name: true, email: true, message: true })
    setErrors(nextErrors)
    setServerError(null)

    if (nextErrors.name) {
      nameRef.current?.focus()
      return
    }
    if (nextErrors.email) {
      emailRef.current?.focus()
      return
    }
    if (nextErrors.message) {
      messageRef.current?.focus()
      return
    }

    setStatus("sending")
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          inquiryType: isBooking ? inquiryType : "General Inquiry",
          timeline: isBooking ? timeline : undefined,
          scope: isBooking ? scope : undefined,
          plate: isBooking && plate ? plate : undefined,
          message,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setStatus("error")
        setServerError(data.error ?? "Unable to send your message. Please try again.")
        return
      }
      setReferenceId(data.referenceId ?? "FR-RECEIVED")
      setStatus("sent")
    } catch {
      setStatus("error")
      setServerError("Network error while sending. You can also email photography.fresnel@gmail.com directly.")
    }
  }

  const handleReset = () => {
    setStatus("idle")
    setServerError(null)
    setReferenceId(null)
    setName("")
    setEmail("")
    setTimeline("")
    setMessage("")
    setTouched({ name: false, email: false, message: false })
    setErrors({})
  }

  const inputBase = isBooking
    ? "field-control w-full bg-card border border-border px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:border-primary transition-colors font-sans"
    : "field-control w-full bg-transparent border-b border-contact-rule py-3.5 text-base text-contact-text placeholder:text-contact-meta/75 focus:outline-none focus:border-contact-text transition-colors font-sans"

  const labelClass = isBooking
    ? "font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground font-semibold block mb-2"
    : "font-sans text-[10px] sm:text-xs tracking-[0.2em] uppercase text-contact-meta font-bold block mb-2"

  const errorTextClass = isBooking
    ? "mt-2 text-xs text-destructive flex items-center gap-1.5"
    : "mt-2 text-xs text-red-300 flex items-center gap-1.5"

  if (status === "sent") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={[
          "py-12 flex flex-col items-start gap-4",
          isBooking ? "p-8 border border-border bg-card" : "",
        ].join(" ")}
      >
        <div className="inline-flex items-center gap-2 text-primary">
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase">
            Inquiry Logged · {referenceId}
          </span>
        </div>
        <h3
          className={[
            "font-serif italic text-3xl sm:text-4xl",
            isBooking ? "text-foreground" : "text-contact-text",
          ].join(" ")}
        >
          Thank you, {name.trim().split(" ")[0]}.
        </h3>
        <p
          className={[
            "text-sm leading-relaxed max-w-md",
            isBooking ? "text-muted-foreground" : "text-contact-meta",
          ].join(" ")}
        >
          Your message has been received. Expect a personal reply from the
          Bengaluru studio at <span className="font-medium">{email}</span> within
          24–48 hours.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className={[
            "mt-3 font-mono text-[10px] tracking-[0.3em] uppercase border-b pb-1 transition-colors",
            isBooking
              ? "text-foreground border-foreground/30 hover:border-foreground"
              : "text-contact-text border-contact-pill hover:border-contact-text",
          ].join(" ")}
        >
          Send another inquiry
        </button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      {isBooking && (
        <fieldset className="space-y-3">
          <legend className={labelClass}>Inquiry Type</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {INQUIRY_TYPES.map((type) => {
              const checked = inquiryType === type
              return (
                <label
                  key={type}
                  className={[
                    "flex items-center gap-3 px-4 py-3 border cursor-pointer transition-colors text-sm",
                    checked
                      ? "border-primary bg-accent text-foreground font-medium"
                      : "border-border bg-card text-muted-foreground hover:border-foreground/40",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="inquiryType"
                    value={type}
                    checked={checked}
                    onChange={() => {
                      setInquiryType(type)
                      setScope(SCOPE_OPTIONS[type][0])
                    }}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>{type}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      )}

      <div className={isBooking ? "grid grid-cols-1 sm:grid-cols-2 gap-6" : "flex flex-col gap-6"}>
        <div>
          <label htmlFor={`${variant}-name`} className={labelClass}>
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            ref={nameRef}
            id={`${variant}-name`}
            name="name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(e) => handleInputChange("name", e.target.value)}
            onBlur={(e) => handleBlur("name", e.target.value)}
            aria-invalid={touched.name && Boolean(errors.name)}
            aria-describedby={errors.name ? `${variant}-name-error` : undefined}
            className={inputBase}
          />
          {touched.name && errors.name && (
            <p id={`${variant}-name-error`} className={errorTextClass}>
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${variant}-email`} className={labelClass}>
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            ref={emailRef}
            id={`${variant}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            onBlur={(e) => handleBlur("email", e.target.value)}
            aria-invalid={touched.email && Boolean(errors.email)}
            aria-describedby={errors.email ? `${variant}-email-error` : undefined}
            className={inputBase}
          />
          {touched.email && errors.email && (
            <p id={`${variant}-email-error`} className={errorTextClass}>
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>
      </div>

      {isBooking && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="booking-scope" className={labelClass}>
              {inquiryType === "Archival Print" ? "Edition Format" : "Project Scope"}
            </label>
            <select
              id="booking-scope"
              name="scope"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className={inputBase}
            >
              {SCOPE_OPTIONS[inquiryType].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {inquiryType === "Archival Print" ? (
            <div>
              <label htmlFor="booking-plate" className={labelClass}>
                Select Plate (Optional)
              </label>
              <select
                id="booking-plate"
                name="plate"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                className={inputBase}
              >
                <option value="">Not sure yet — advise me</option>
                {photos.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.plateCode} — {p.title}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="booking-timeline" className={labelClass}>
                Preferred Timeline &amp; City (Optional)
              </label>
              <input
                id="booking-timeline"
                name="timeline"
                type="text"
                placeholder="e.g. March 2026, Bengaluru / Mumbai"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className={inputBase}
              />
            </div>
          )}
        </div>
      )}

      <div>
        <label htmlFor={`${variant}-message`} className={labelClass}>
          Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          ref={messageRef}
          id={`${variant}-message`}
          name="message"
          rows={isBooking ? 5 : 4}
          required
          minLength={10}
          placeholder={
            isBooking
              ? "Share the concept, intended usage, or framing preferences…"
              : "Tell me about your project or print inquiry…"
          }
          value={message}
          onChange={(e) => handleInputChange("message", e.target.value)}
          onBlur={(e) => handleBlur("message", e.target.value)}
          aria-invalid={touched.message && Boolean(errors.message)}
          aria-describedby={errors.message ? `${variant}-message-error` : undefined}
          className={`${inputBase} resize-y`}
        />
        {touched.message && errors.message && (
          <p id={`${variant}-message-error`} className={errorTextClass}>
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.message}</span>
          </p>
        )}
      </div>

      {serverError && (
        <div
          role="alert"
          className="p-3 border border-destructive/40 bg-destructive/10 text-xs text-destructive flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={status === "sending"}
          className={[
            "w-full sm:w-auto inline-flex items-center justify-center gap-3",
            "font-mono text-[10px] tracking-[0.35em] uppercase font-bold",
            "px-7 py-3.5 rounded-full transition-all duration-200",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            isBooking
              ? "bg-foreground text-background hover:opacity-90"
              : "bg-contact-btn-bg text-contact-btn-fg hover:opacity-90",
          ].join(" ")}
        >
          {status === "sending" ? (
            <>
              <span
                className={[
                  "w-3.5 h-3.5 border-2 rounded-full animate-spin",
                  isBooking
                    ? "border-background/30 border-t-background"
                    : "border-contact-btn-fg/30 border-t-contact-btn-fg",
                ].join(" ")}
                aria-hidden="true"
              />
              Sending…
            </>
          ) : (
            <>
              {isBooking ? "Submit Inquiry" : "Send Message"}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
