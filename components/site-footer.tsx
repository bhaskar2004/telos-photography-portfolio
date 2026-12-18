import Link from "next/link"
import { Instagram, ExternalLink, Mail, ArrowUpRight } from "lucide-react"
import { STUDIO_INFO } from "@/lib/data"

export function SiteFooter() {
  return (
    <footer className="relative z-10 bg-contact-bg text-contact-text border-t border-border">
      <div className="w-full px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-contact-rule">
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="font-serif text-3xl tracking-tighter text-contact-text inline-block"
            >
              {STUDIO_INFO.shortName}
            </Link>
            <p className="text-sm text-contact-meta max-w-sm leading-relaxed">
              Archival storytelling, editorial commissions, and fine-art print
              editions from {STUDIO_INFO.location}.
            </p>
            <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-contact-meta">
              {STUDIO_INFO.coordinates}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-contact-meta">
              Explore
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-contact-text hover:underline">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-contact-text hover:underline">
                  Full Archive
                </Link>
              </li>
              <li>
                <Link href="/#about" className="text-contact-text hover:underline">
                  Philosophy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-contact-text hover:underline">
                  Commissions &amp; Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-contact-meta">
              Direct Studio
            </p>
            <a
              href={`mailto:${STUDIO_INFO.email}`}
              className="inline-flex items-center gap-1.5 text-sm text-contact-text hover:underline break-all"
            >
              {STUDIO_INFO.email}
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
            <div className="flex gap-2.5 pt-2">
              <a
                href={STUDIO_INFO.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full border border-contact-pill flex items-center justify-center text-contact-meta hover:text-contact-text hover:border-contact-meta transition-colors"
              >
                <Instagram className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={STUDIO_INFO.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Portfolio"
                className="w-10 h-10 rounded-full border border-contact-pill flex items-center justify-center text-contact-meta hover:text-contact-text hover:border-contact-meta transition-colors"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                aria-label="Email studio"
                className="w-10 h-10 rounded-full border border-contact-pill flex items-center justify-center text-contact-meta hover:text-contact-text hover:border-contact-meta transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-contact-meta">
            VOL. 01 // BLR // MMXXVI
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-contact-meta">
            © 2026 {STUDIO_INFO.name}. All Rights Reserved.
          </span>
        </div>
      </div>
    </footer>
  )
}
