import Link from "next/link"
import { ArrowRight, Home, Mail } from "lucide-react"
import Navbar from "@/components/navbar"

export default function NotFound() {
  return (
    <div className="min-h-svh bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-6 pt-24 pb-16">
        <div className="max-w-2xl w-full text-center space-y-10">
          <div className="space-y-4">
            <h1 className="font-serif text-8xl md:text-[11rem] tracking-tighter leading-none text-foreground">
              404
            </h1>
            <p className="font-mono text-[11px] tracking-[0.45em] uppercase text-muted-foreground">
              The light has shifted
            </p>
          </div>

          <p className="text-lg md:text-xl text-foreground/75 leading-relaxed font-serif italic max-w-sm mx-auto">
            The frame you&apos;re looking for seems to have vanished into the
            shadows.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-mono text-[10px] tracking-[0.3em] uppercase font-bold hover:opacity-90 transition-opacity group"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              Return Home
              <ArrowRight
                className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] uppercase border-b border-foreground/25 pb-1 hover:border-foreground transition-colors text-foreground/80 hover:text-foreground"
            >
              Browse Gallery
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] uppercase border-b border-foreground/25 pb-1 hover:border-foreground transition-colors text-foreground/80 hover:text-foreground"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              Contact Studio
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
