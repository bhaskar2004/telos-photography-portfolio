import { Suspense } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import { MapPin, Clock, Instagram, ExternalLink, Mail } from "lucide-react"
import Navbar from "@/components/navbar"
import { SiteFooter } from "@/components/site-footer"
import { ContactFaq } from "@/components/contact-faq"
import {
  ContactBookingFormClient,
  CopyEmailButton,
} from "@/components/contact-booking-client"
import { ContactForm } from "@/components/contact-form"
import { PORTRAIT_BLUR_DATA_URL, STUDIO_INFO } from "@/lib/data"

export const metadata: Metadata = {
  title: "Contact & Commissions",
  description:
    "Book an editorial commission, portrait session, or inquire about numbered archival prints with Fresnel Photography in Bengaluru.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact & Commissions | Fresnel Photography",
    description:
      "Inquire about editorial assignments, portrait commissions, and archival collector prints.",
    url: "https://fresnel.bhaskar.xyz/contact",
  },
}

export default function ContactPage() {
  return (
    <div className="relative z-10 min-h-svh bg-background">
      <Navbar />

      <div className="pt-28 md:pt-36 pb-24 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="w-full">
          {/* Page Header */}
          <header className="w-full space-y-5 pb-14 border-b border-border">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-border bg-card">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-foreground">
                {STUDIO_INFO.availability}
              </span>
            </div>

            <h1 className="font-serif font-bold text-5xl sm:text-6xl md:text-8xl tracking-tighter leading-[0.9] text-foreground">
              Commissions &amp; Prints
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Available for editorial features, portrait sessions, and limited
              archival print acquisitions. Share your brief below and expect a
              studio response within {STUDIO_INFO.responseSla}.
            </p>
          </header>

          {/* Main Grid: Studio Details + Booking Form */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Sidebar: Studio Dossier */}
            <aside className="lg:col-span-5 space-y-8">
              <div className="border border-border bg-card p-6 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 overflow-hidden border border-border shrink-0">
                    <Image
                      src="/portrait-about.png"
                      alt="Bhaskar, photographer at Fresnel Studio"
                      fill
                      sizes="64px"
                      placeholder={PORTRAIT_BLUR_DATA_URL ? "blur" : "empty"}
                      blurDataURL={PORTRAIT_BLUR_DATA_URL || undefined}
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-serif text-xl tracking-tight text-foreground">
                      Bhaskar — Fresnel
                    </p>
                    <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground mt-1">
                      Visual Storyteller
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      Location
                    </span>
                    <span className="font-medium text-foreground">
                      {STUDIO_INFO.location}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      Response Time
                    </span>
                    <span className="font-medium text-foreground">
                      {STUDIO_INFO.responseSla}
                    </span>
                  </div>
                </div>
              </div>

              {/* Direct Email Card */}
              <div className="border border-border bg-card p-6 space-y-4">
                <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                  Direct Correspondence
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`mailto:${STUDIO_INFO.email}`}
                    className="font-medium text-sm sm:text-base text-foreground hover:text-primary transition-colors break-all"
                  >
                    {STUDIO_INFO.email}
                  </a>
                  <CopyEmailButton />
                </div>

                <div className="pt-3 border-t border-border flex items-center gap-3">
                  <a
                    href={STUDIO_INFO.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-border text-xs text-foreground/80 hover:text-foreground hover:border-foreground/40 transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                    Instagram
                  </a>
                  <a
                    href={STUDIO_INFO.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Personal website"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-border text-xs text-foreground/80 hover:text-foreground hover:border-foreground/40 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    bhaskar.xyz
                  </a>
                  <a
                    href={`mailto:${STUDIO_INFO.email}`}
                    aria-label="Email studio"
                    className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground/80 hover:text-foreground hover:border-foreground/40 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </aside>

            {/* Right Column: Booking Form */}
            <section
              aria-labelledby="booking-form-heading"
              className="lg:col-span-7 border border-border bg-card/60 p-6 sm:p-10"
            >
              <div className="mb-8">
                <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-muted-foreground mb-2">
                  Project Brief
                </p>
                <h2
                  id="booking-form-heading"
                  className="font-serif text-2xl sm:text-3xl tracking-tight text-foreground"
                >
                  Start an Inquiry
                </h2>
              </div>

              <Suspense fallback={<ContactForm variant="booking" />}>
                <ContactBookingFormClient />
              </Suspense>
            </section>
          </div>

          <ContactFaq />
        </div>
      </div>

      <SiteFooter />
    </div>
  )
}
