"use client"

import Navbar from "@/components/navbar"
import { Gallery } from "@/components/gallery"
import { ContactForm } from "@/components/contact-form"
import Image from "next/image"
import Link from "next/link"
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion"
import { useRef, useState } from "react"
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Instagram,
  ExternalLink,
  Mail,
  MapPin,
  Camera,
  Aperture,
} from "lucide-react"
import { photos, PORTRAIT_BLUR_DATA_URL, STUDIO_INFO } from "@/lib/data"

const EASE = [0.16, 1, 0.3, 1] as const

const HERO_PLATES = [
  photos[0], // FR-01 Misty Highlands
  photos[2], // FR-03 Golden Hour Lake
  photos[5], // FR-06 Twilight Branches
  photos[7], // FR-08 Nature's Geometry
]

const PILLARS = [
  {
    index: "01",
    tag: "Composition",
    title: "Minimalism",
    desc: "Strip away visual noise to reveal only what holds meaning—the essential geometry and stillness of the subject.",
  },
  {
    index: "02",
    tag: "Permanence",
    title: "Archival",
    desc: "Timeless imagery built to outlast trends. Each frame is processed and printed as a lasting physical record.",
  },
  {
    index: "03",
    tag: "Light & Texture",
    title: "Organic",
    desc: "Natural window and twilight illumination, honest filmic grain, and lived imperfections without artificial staging.",
  },
  {
    index: "04",
    tag: "Restraint",
    title: "Intentional",
    desc: "Deliberate patience before pressing the shutter. Every exposure is waited for and chosen, never chased.",
  },
]

const CRAFT_SPECS = [
  {
    index: "01",
    label: "Camera System",
    title: "Fujifilm X-T5",
    desc: "High-resolution APS-C sensor paired with classic mechanical exposure dials for unhurried field work.",
  },
  {
    index: "02",
    label: "Optical Lineup",
    title: "23 / 35 / 50 mm Primes",
    desc: "Fast fixed focal lengths chosen for crisp micro-contrast, natural perspective, and tonal depth.",
  },
  {
    index: "03",
    label: "Archival Papers",
    title: "Hahnemühle & Canson",
    desc: "300–320 gsm cotton rag and baryta surfaces selected individually for monochrome or deep color saturation.",
  },
  {
    index: "04",
    label: "Collector Editions",
    title: "Signed & Numbered",
    desc: "Limited runs of 10–15 prints per plate, titled and signed in pencil on the verso with certificate.",
  },
]

const STATS = [
  { value: "7+", label: "Years Active" },
  { value: "340+", label: "Frames Archived" },
  { value: "12", label: "Series Completed" },
  { value: "BLR", label: "Bengaluru Base" },
]

function scrollToSection(id: string) {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  document.querySelector(id)?.scrollIntoView({
    behavior: prefersReduced ? "auto" : "smooth",
    block: "start",
  })
}

function HeroSection() {
  const [activeIdx, setActiveIdx] = useState(0)
  const shouldReduce = useReducedMotion()
  const activePlate = HERO_PLATES[activeIdx]

  return (
    <section
      id="hero"
      className="relative min-h-[680px] lg:min-h-dvh w-full flex flex-col justify-between pt-24 sm:pt-28 pb-8 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 bg-transparent overflow-hidden"
      aria-labelledby="hero-title"
    >
      {/* Full-width top status ticker */}
      <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border/70">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-muted-foreground">
            VOL. 01 · ARCHIVAL PORTFOLIO
          </span>
          <span className="hidden sm:inline text-border" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.25em] uppercase text-foreground/80">
            Bengaluru, India
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_var(--primary)]"
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-foreground/80">
            {STUDIO_INFO.availability}
          </span>
        </div>
      </div>

      {/* Main Full-Screen Split Stage */}
      <div className="relative z-10 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center py-8 lg:py-10">
        {/* Left: Editorial Display Typography & Actions */}
        <motion.div
          initial={shouldReduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="lg:col-span-6 flex flex-col justify-center gap-6 sm:gap-8"
        >
          <div className="space-y-4">
            <p className="inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.4em] uppercase text-primary font-semibold">
              <Aperture className="w-3.5 h-3.5" aria-hidden="true" />
              Fine Art &amp; Editorial Photography
            </p>

            <h1
              id="hero-title"
              className="font-serif font-bold tracking-[-0.04em] leading-[0.92] text-foreground"
              style={{ fontSize: "clamp(2.8rem, 1.5rem + 4.3vw, 6.25rem)" }}
            >
              FRESNEL
              <span className="block font-normal italic text-foreground/75 tracking-[-0.02em] text-[0.5em] leading-[1.15] mt-2">
                Light, Stillness &amp; Archival Form.
              </span>
            </h1>
          </div>

          <p className="text-base sm:text-lg text-muted-foreground max-w-[54ch] leading-relaxed">
            Documenting the quiet intentionality of existence across atmospheric
            landscapes, monochrome twilight studies, and lived human geometry.
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => scrollToSection("#work")}
              className="inline-flex items-center gap-2.5 bg-foreground text-background font-mono text-[10px] tracking-[0.3em] uppercase font-bold px-7 py-3.5 rounded-full hover:opacity-90 active:scale-[0.98] transition-all"
            >
              Explore Archive
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 border border-border bg-card/80 text-foreground font-mono text-[10px] tracking-[0.3em] uppercase font-semibold px-6 py-3.5 rounded-full hover:border-foreground/50 transition-colors"
            >
              Collection ({photos.length})
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.28em] uppercase font-semibold text-foreground/80 hover:text-foreground border-b border-foreground/25 hover:border-foreground pb-1 transition-colors"
            >
              Book Commission
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Optical / Geo metadata strip */}
          <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-border/70 max-w-xl">
            <div>
              <dt className="font-mono text-[9px] tracking-[0.3em] uppercase text-muted-foreground">
                Coordinates
              </dt>
              <dd className="font-mono text-xs text-foreground mt-1">
                12.97° N · 77.59° E
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] tracking-[0.3em] uppercase text-muted-foreground">
                Optics
              </dt>
              <dd className="font-mono text-xs text-foreground mt-1">
                23 / 35 / 50 mm
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] tracking-[0.3em] uppercase text-muted-foreground">
                Medium
              </dt>
              <dd className="font-mono text-xs text-foreground mt-1">
                Still + Motion
              </dd>
            </div>
          </dl>
        </motion.div>

        {/* Right: Interactive Featured Plate Showcase */}
        <motion.div
          initial={shouldReduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.1, ease: EASE }}
          className="lg:col-span-6 flex flex-col gap-3"
        >
          <div className="bg-card border border-border p-3 sm:p-4 shadow-md">
            {/* Plate top meta bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-border/70">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase px-2 py-0.5 bg-foreground text-background font-semibold">
                  {activePlate.plateCode}
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                  {activePlate.series}
                </span>
              </div>
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-foreground/75 flex items-center gap-1.5">
                <Camera className="w-3 h-3 text-primary" aria-hidden="true" />
                {activePlate.exif.focalLength} · {activePlate.exif.aperture} · ISO{" "}
                {activePlate.exif.iso}
              </span>
            </div>

            {/* Active Plate Canvas */}
            <div className="relative h-[38dvh] sm:h-[45dvh] lg:h-[52dvh] w-full overflow-hidden bg-muted">
              <Image
                key={activePlate.id}
                src={activePlate.src}
                alt={activePlate.description}
                fill
                preload
                fetchPriority="high"
                quality={90}
                placeholder={activePlate.blurDataURL ? "blur" : "empty"}
                blurDataURL={activePlate.blurDataURL || undefined}
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover transition-opacity duration-500"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/75 mb-1">
                    {activePlate.category} · {activePlate.location}
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl tracking-tight text-white truncate">
                    {activePlate.title}
                  </p>
                </div>

                <Link
                  href={`/gallery/${activePlate.slug}`}
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black font-mono text-[10px] tracking-[0.2em] uppercase font-bold hover:bg-white/90 transition-colors"
                >
                  Open Plate
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* 4-Plate Filmstrip Selector */}
            <div
              role="group"
              aria-label="Select featured hero plate"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3"
            >
              {HERO_PLATES.map((plate, i) => {
                const isSelected = i === activeIdx
                return (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    aria-pressed={isSelected}
                    className={[
                      "group flex items-center gap-2 p-2 border text-left transition-all",
                      isSelected
                        ? "border-primary bg-accent"
                        : "border-border bg-background/60 hover:border-foreground/40",
                    ].join(" ")}
                  >
                    <div className="relative w-9 h-9 shrink-0 overflow-hidden bg-muted">
                      <Image
                        src={plate.src}
                        alt=""
                        fill
                        sizes="44px"
                        placeholder={plate.blurDataURL ? "blur" : "empty"}
                        blurDataURL={plate.blurDataURL || undefined}
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span
                        className={[
                          "block font-mono text-[9px] tracking-[0.18em] uppercase",
                          isSelected ? "text-primary font-bold" : "text-muted-foreground",
                        ].join(" ")}
                      >
                        {plate.plateCode}
                      </span>
                      <span className="block text-[11px] leading-tight font-medium text-foreground line-clamp-2">
                        {plate.title}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom full-width cue bar */}
      <div className="relative z-10 w-full flex items-center justify-between pt-4 border-t border-border/70">
        <button
          type="button"
          onClick={() => scrollToSection("#work")}
          className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.35em] uppercase text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>Scroll to Selected Work</span>
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
          {String(photos.length).padStart(2, "0")} Plates · Digital &amp; Print
        </span>
      </div>
    </section>
  )
}

function AboutSection() {
  const [activeTab, setActiveTab] = useState<"principles" | "craft">("principles")
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })
  const bgY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"])

  return (
    <section
      id="about"
      ref={sectionRef}
      tabIndex={-1}
      className="relative z-10 w-full bg-background border-t border-border overflow-hidden py-24 sm:py-32 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20"
      aria-labelledby="about-heading"
    >
      {/* Subtle ghost numeral */}
      <motion.div
        style={{ y: bgY }}
        className="absolute -top-6 right-4 md:right-12 pointer-events-none z-0 select-none"
        aria-hidden="true"
      >
        <span
          className="font-serif font-bold text-about-ghost leading-none"
          style={{ fontSize: "clamp(10rem, 26vw, 28rem)" }}
        >
          01
        </span>
      </motion.div>

      <div className="relative z-10 w-full">
        {/* Full-width split header */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-border">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.4em] uppercase text-muted-foreground">
              <span className="w-6 h-px bg-primary" aria-hidden="true" />
              01 // The Studio &amp; Philosophy
            </span>
            <h2
              id="about-heading"
              className="font-serif font-bold tracking-tighter leading-[0.92] text-foreground"
              style={{ fontSize: "clamp(2.25rem, 1.25rem + 3.5vw, 5.25rem)" }}
            >
              Crafted in Stillness,{" "}
              <em className="italic font-normal text-foreground/75">
                Printed to Endure.
              </em>
            </h2>
          </div>

          <div className="lg:col-span-4 flex flex-col lg:items-end justify-end gap-3">
            <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground">
              Studio Base · {STUDIO_INFO.location}
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card font-mono text-[10px] tracking-[0.28em] uppercase font-semibold text-foreground hover:bg-foreground hover:text-background transition-colors w-fit"
            >
              Inquire &amp; Commissions
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Full-Desktop 12-Column Studio Bento Grid */}
        <div className="mt-10 lg:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Portrait + Artist Statement */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <figure className="bg-card border border-border p-3 sm:p-4 flex-1 flex flex-col">
              <div className="relative flex-1 min-h-[340px] sm:min-h-[420px] w-full overflow-hidden bg-muted">
                <Image
                  src="/portrait-about.png"
                  alt="Bhaskar behind a rangefinder camera in natural window light at the Fresnel studio"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  placeholder={PORTRAIT_BLUR_DATA_URL ? "blur" : "empty"}
                  blurDataURL={PORTRAIT_BLUR_DATA_URL || undefined}
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/70 text-white backdrop-blur-sm font-mono text-[9px] tracking-[0.25em] uppercase">
                  STUDIO // BLR
                </span>
              </div>
              <figcaption className="pt-3 mt-3 border-t border-border/70 flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground">
                  Bhaskar — Photographer
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-foreground/80">
                  12.97° N
                </span>
              </figcaption>
            </figure>

            <div className="bg-secondary/60 border border-border p-6 sm:p-8">
              <blockquote className="border-l-2 border-primary pl-5 font-serif text-xl sm:text-2xl leading-[1.3] tracking-tight text-foreground italic">
                “Photography is not about seeing what is there, but acknowledging
                the soul of the ordinary.”
              </blockquote>
              <p className="mt-4 pl-5 font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                Artist Statement — Fresnel 2026
              </p>
            </div>
          </div>

          {/* Right Column: Narrative + Metrics + Interactive Principles/Craft */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Bio Narrative Card */}
            <div className="bg-card border border-border p-6 sm:p-10 space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-4">
                <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-primary font-semibold">
                  Practice &amp; Approach
                </span>
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
                  Still + Motion
                </span>
              </div>

              <div className="space-y-4 text-base sm:text-lg text-muted-foreground leading-[1.8] max-w-[65ch]">
                <p className="text-foreground text-lg sm:text-xl leading-[1.7]">
                  Based in Bengaluru, Fresnel specialises in quiet visual
                  storytelling—working across atmospheric landscapes, intimate
                  editorial portraiture, and geometric street studies.
                </p>
                <p>
                  Rejecting over-processed spectacle, each sequence leans on
                  patient natural light, calibrated negative space, and enduring
                  tonal balance. Works are archived both digitally and as small
                  signed editions on museum-grade cotton rag and baryta papers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <Link
                  href="/gallery"
                  className="group inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.3em] uppercase font-bold text-foreground border-b border-foreground/30 pb-1 hover:border-foreground transition-colors"
                >
                  Browse Full Archive
                  <ArrowRight
                    className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/contact?subject=print"
                  className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  Request Print Catalogue
                </Link>
              </div>
            </div>

            {/* 4-Column Metric Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="bg-card border border-border p-5 flex flex-col justify-between gap-3"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                  <div>
                    <span className="font-serif text-3xl sm:text-4xl font-bold tracking-tighter text-about-stat block leading-none">
                      {s.value}
                    </span>
                    <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-about-meta block mt-2">
                      {s.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Tabbed Principles & Optical Craft Panel */}
            <div className="bg-card border border-border p-6 sm:p-8 flex-1 flex flex-col">
              <div
                role="tablist"
                aria-label="Studio principles and equipment"
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault()
                    const next = activeTab === "principles" ? "craft" : "principles"
                    setActiveTab(next)
                    document.getElementById(`tab-${next}`)?.focus()
                  }
                }}
                className="flex items-center gap-6 border-b border-border pb-3 mb-6 overflow-x-auto scrollbar-hide"
              >
                {[
                  { id: "principles" as const, label: "Working Principles" },
                  { id: "craft" as const, label: "Optics & Print Craft" },
                ].map((tab) => {
                  const selected = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      className={[
                        "relative pb-2 font-mono text-[10px] tracking-[0.3em] uppercase whitespace-nowrap transition-colors font-semibold",
                        selected
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      {tab.label}
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-[13px] border-b-2 border-primary"
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              <div
                role="tabpanel"
                aria-labelledby="tab-principles"
                hidden={activeTab !== "principles"}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1"
              >
                {PILLARS.map((p) => (
                  <div
                    key={p.index}
                    className="p-5 border border-border/80 bg-background/50 hover:border-primary/50 transition-colors flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-primary font-semibold">
                        {p.index} · {p.tag}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl tracking-tight text-foreground">
                      {p.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div
                role="tabpanel"
                aria-labelledby="tab-craft"
                hidden={activeTab !== "craft"}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1"
              >
                {CRAFT_SPECS.map((item) => (
                  <div
                    key={item.index}
                    className="p-5 border border-border/80 bg-background/50 hover:border-primary/50 transition-colors flex flex-col gap-2"
                  >
                    <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-primary font-semibold">
                      {item.index} · {item.label}
                    </span>
                    <h3 className="font-serif text-xl tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const SOCIAL_LINKS = [
  {
    href: STUDIO_INFO.instagram,
    label: "Instagram",
    external: true,
    Icon: Instagram,
  },
  {
    href: STUDIO_INFO.portfolio,
    label: "Portfolio",
    external: true,
    Icon: ExternalLink,
  },
  {
    href: `mailto:${STUDIO_INFO.email}`,
    label: "Email",
    external: false,
    Icon: Mail,
  },
]

function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [hoveringEmail, setHoveringEmail] = useState(false)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })
  const bgY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"])

  return (
    <footer
      id="contact"
      ref={sectionRef}
      tabIndex={-1}
      className="relative z-10 w-full bg-contact-bg text-contact-text border-t border-border overflow-hidden"
      aria-labelledby="contact-heading"
    >
      <motion.div
        style={{ y: bgY }}
        className="absolute -bottom-16 -left-8 pointer-events-none z-0 select-none"
        aria-hidden="true"
      >
        <span
          className="font-serif font-bold text-contact-ghost leading-none"
          style={{ fontSize: "clamp(12rem, 32vw, 36rem)" }}
        >
          02
        </span>
      </motion.div>

      <div className="relative z-10 w-full px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 pt-24 sm:pt-32">
        <span className="inline-flex items-center gap-3 font-mono text-[10px] sm:text-xs tracking-[0.4em] uppercase text-contact-meta mb-10 sm:mb-12">
          <span className="w-6 h-px bg-contact-rule" aria-hidden="true" />
          Get in Touch
        </span>

        {/* Mega email headline */}
        <div className="overflow-hidden mb-16 sm:mb-20">
          <a
            href={`mailto:${STUDIO_INFO.email}`}
            id="contact-heading"
            onMouseEnter={() => setHoveringEmail(true)}
            onMouseLeave={() => setHoveringEmail(false)}
            className="block font-serif tracking-tighter leading-[0.95] text-contact-text break-words hover:underline"
            style={{ fontSize: "clamp(1.5rem, 4.6vw, 5.5rem)" }}
            aria-label={`Send email to ${STUDIO_INFO.email}`}
          >
            <span className="inline-flex items-end gap-3 sm:gap-5">
              <span>{STUDIO_INFO.email}</span>
              <ArrowUpRight
                className={[
                  "mb-1 shrink-0 transition-all duration-300",
                  hoveringEmail ? "opacity-100 translate-x-0" : "opacity-60 -translate-x-1",
                ].join(" ")}
                style={{
                  width: "clamp(1.2rem, 2.8vw, 3rem)",
                  height: "clamp(1.2rem, 2.8vw, 3rem)",
                }}
                aria-hidden="true"
              />
            </span>
          </a>

          <div className="h-px bg-contact-rule mt-6 sm:mt-8" aria-hidden="true" />
        </div>

        {/* Two-column full-width body */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20">
          <div className="lg:col-span-5 flex flex-col gap-10">
            <div className="space-y-4">
              <p className="font-mono text-[10px] sm:text-xs tracking-[0.3em] uppercase text-contact-meta font-semibold">
                Studio
              </p>
              <p className="text-contact-text text-base sm:text-lg leading-[1.8] max-w-[52ch]">
                When not behind the camera, you&apos;ll find me wandering the
                streets of Bengaluru, chasing golden hour, or planning the next
                visual series over coffee.
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 border border-contact-pill rounded-full px-4 py-2 w-fit">
              <MapPin className="w-3.5 h-3.5 text-contact-meta" aria-hidden="true" />
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-contact-meta">
                Bengaluru, India — 12.97° N
              </span>
            </div>

            <ul className="flex gap-3" aria-label="Social media links">
              {SOCIAL_LINKS.map(({ href, label, external, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    aria-label={label}
                    className="w-11 h-11 rounded-full border border-contact-pill flex items-center justify-center text-contact-meta hover:text-contact-text hover:border-contact-meta transition-colors duration-200"
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-8 gap-y-6 border-t border-contact-rule pt-8">
              {[
                { label: "Response", value: STUDIO_INFO.responseSla },
                { label: "Format", value: "Still + Motion" },
                { label: "Base", value: "Bengaluru, IN" },
                { label: "Series", value: "Vol. 01 Active" },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-contact-meta">
                    {label}
                  </span>
                  <span className="text-sm tracking-wide text-contact-text font-medium">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
              <p className="font-mono text-[10px] sm:text-xs tracking-[0.3em] uppercase text-contact-meta font-semibold">
                Quick Message
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.22em] uppercase text-contact-text border-b border-contact-pill pb-0.5 hover:border-contact-text transition-colors w-fit"
              >
                Open full booking &amp; print brief
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <ContactForm variant="compact" />
          </div>
        </div>

        {/* Footer strip */}
        <div className="mt-20 sm:mt-24 pt-8 border-t border-contact-rule flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-10 sm:pb-12">
          <span className="font-serif text-2xl sm:text-3xl tracking-tighter text-contact-text">
            {STUDIO_INFO.shortName}
          </span>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-10">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-contact-meta">
              VOL. 01 // BLR // MMXXVI
            </span>
            <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-contact-meta">
              © 2026 {STUDIO_INFO.name}. All Rights Reserved
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default function Home() {
  return (
    <div className="min-h-svh w-full">
      <Navbar />
      <HeroSection />
      <Gallery detailed limit={6} />
      <AboutSection />
      <ContactSection />
    </div>
  )
}
