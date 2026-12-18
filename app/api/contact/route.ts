import { NextResponse } from "next/server"

interface ContactPayload {
  name?: unknown
  email?: unknown
  inquiryType?: unknown
  timeline?: unknown
  scope?: unknown
  plate?: unknown
  message?: unknown
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload

    const name = typeof body.name === "string" ? body.name.trim() : ""
    const email = typeof body.email === "string" ? body.email.trim() : ""
    const message = typeof body.message === "string" ? body.message.trim() : ""

    const errors: Record<string, string> = {}
    if (name.length < 2) {
      errors.name = "Please enter your name (at least 2 characters)."
    }
    if (!EMAIL_RE.test(email)) {
      errors.email = "Enter an email address in the format you@example.com."
    }
    if (message.length < 10) {
      errors.message = "Please share at least a brief note (10+ characters)."
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 400 })
    }

    const referenceId = `FR-${Date.now().toString(36).toUpperCase().slice(-6)}`

    return NextResponse.json({
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
