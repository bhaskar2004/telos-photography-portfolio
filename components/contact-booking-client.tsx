"use client"

import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { ContactForm } from "@/components/contact-form"
import { STUDIO_INFO } from "@/lib/data"

export function ContactBookingFormClient() {
  const searchParams = useSearchParams()
  const subject = searchParams.get("subject")
  const plate = searchParams.get("plate")
  const frame = searchParams.get("frame")
  const mat = searchParams.get("mat")

  return (
    <ContactForm
      key={`${subject ?? ""}-${plate ?? ""}-${frame ?? ""}-${mat ?? ""}`}
      variant="booking"
      initialSubject={subject}
      initialPlate={plate}
      initialFrame={frame}
      initialMat={mat}
    />
  )
}

export function CopyEmailButton() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_INFO.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${STUDIO_INFO.email} to clipboard`}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background text-[10px] font-mono tracking-[0.2em] uppercase text-foreground hover:border-foreground/50 transition-colors shrink-0"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3 text-primary" aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" aria-hidden="true" />
          Copy
        </>
      )}
    </button>
  )
}
