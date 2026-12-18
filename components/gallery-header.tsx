"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { photos } from "@/lib/data"

export function GalleryHeader() {
  const categoriesCount = new Set(photos.map((p) => p.category)).size

  return (
    <header className="relative z-10 bg-background pt-24 sm:pt-28 pb-8 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="w-full border-b border-border pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-[10px] tracking-[0.4em] uppercase text-primary font-semibold"
          >
            Complete Archive · Vol. 01
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif font-bold tracking-tighter leading-[0.9] text-foreground"
            style={{ fontSize: "clamp(2.5rem, 1.5rem + 3.8vw, 5.5rem)" }}
          >
            The Collection
          </motion.h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-[60ch] leading-relaxed">
            Browse every numbered plate across landscapes, monochrome studies,
            urban geometry, and botanical work. Click any frame to inspect in
            fullscreen or open its technical dossier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 lg:justify-end shrink-0">
          <div className="px-4 py-2 border border-border bg-card flex items-center gap-3">
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-foreground font-semibold">
              {photos.length} Plates
            </span>
            <span className="text-border" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
              {categoriesCount} Disciplines
            </span>
          </div>

          <Link
            href="/contact?subject=print"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background font-mono text-[10px] tracking-[0.28em] uppercase font-bold hover:opacity-90 transition-opacity"
          >
            Acquire Print
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  )
}
