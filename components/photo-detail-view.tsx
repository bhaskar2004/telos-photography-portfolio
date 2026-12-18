"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  Copy,
  Maximize2,
  MapPin,
  X,
  Frame,
} from "lucide-react"
import type { Photo } from "@/lib/data"

type FrameFinish = "unframed" | "obsidian" | "oak" | "walnut"
type MatOption = "none" | "cotton"

const FRAME_OPTIONS: {
  id: FrameFinish
  label: string
  swatch: string
  frameClass: string
}[] = [
  {
    id: "unframed",
    label: "Unframed",
    swatch: "bg-transparent border-dashed border-foreground/40",
    frameClass: "p-0 bg-transparent border-border",
  },
  {
    id: "obsidian",
    label: "Obsidian",
    swatch: "bg-[#1a1917] border-[#333]",
    frameClass: "p-3 sm:p-5 bg-[#1b1a18] border-[#2e2c28] shadow-2xl",
  },
  {
    id: "oak",
    label: "Natural Oak",
    swatch: "bg-[#c8a97e] border-[#9f8258]",
    frameClass: "p-3 sm:p-5 bg-[#c5a477] border-[#9e7d50] shadow-2xl",
  },
  {
    id: "walnut",
    label: "Walnut",
    swatch: "bg-[#5a3c28] border-[#3b2517]",
    frameClass: "p-3 sm:p-5 bg-[#533624] border-[#392316] shadow-2xl",
  },
]

interface PhotoDetailViewProps {
  photo: Photo
  prevPhoto: Photo | null
  nextPhoto: Photo | null
  index: number
  total: number
}

export function PhotoDetailView({
  photo,
  prevPhoto,
  nextPhoto,
  index,
  total,
}: PhotoDetailViewProps) {
  const router = useRouter()
  const inspectDialogRef = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState(false)
  const [frame, setFrame] = useState<FrameFinish>("unframed")
  const [mat, setMat] = useState<MatOption>("none")

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inspectDialogRef.current?.open) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return

      if (e.key === "ArrowLeft" && prevPhoto) {
        router.push(`/gallery/${prevPhoto.slug}`)
      } else if (e.key === "ArrowRight" && nextPhoto) {
        router.push(`/gallery/${nextPhoto.slug}`)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [prevPhoto, nextPhoto, router])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const openInspect = () => inspectDialogRef.current?.showModal()
  const closeInspect = () => inspectDialogRef.current?.close()

  const activeFrame = FRAME_OPTIONS.find((f) => f.id === frame) ?? FRAME_OPTIONS[0]

  const exifItems = [
    { label: "Camera", value: photo.exif.camera },
    { label: "Lens", value: photo.exif.lens },
    { label: "Focal Length", value: photo.exif.focalLength },
    { label: "Aperture", value: photo.exif.aperture },
    { label: "Shutter", value: photo.exif.shutter },
    { label: "ISO", value: String(photo.exif.iso) },
  ]

  const printHref = `/contact?subject=print&plate=${photo.slug}&frame=${frame}&mat=${mat}`

  return (
    <div className="relative z-10 bg-background pt-28 sm:pt-36 pb-24 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="w-full">
        {/* Breadcrumb + Plate Index */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-10 border-b border-border"
        >
          <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/gallery"
                className="hover:text-foreground transition-colors"
              >
                Gallery
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground font-semibold">
              {photo.plateCode}
            </li>
          </ol>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
              Plate {String(index + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-border text-[10px] font-mono tracking-[0.2em] uppercase text-foreground hover:border-foreground/50 transition-colors"
              aria-label="Copy link to this plate"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-primary" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  Share
                </>
              )}
            </button>
          </div>
        </nav>

        {/* Main Split Layout: Artwork Plate + Archival Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left: High-res Plate Frame (sticky on desktop so framing updates stay in view) */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <figure className="relative bg-card border border-border p-4 sm:p-7 shadow-sm">
              {/* Simulated Frame & Cotton Mat Wrapper */}
              <div
                className="mx-auto w-full"
                style={{
                  maxWidth:
                    photo.height > photo.width
                      ? `min(100%, calc(66svh * ${(photo.width / photo.height).toFixed(4)}))`
                      : undefined,
                }}
              >
                <div
                  className={[
                    "transition-all duration-300 border",
                    activeFrame.frameClass,
                  ].join(" ")}
                >
                  <div
                    className={[
                      "transition-all duration-300",
                      mat === "cotton"
                        ? "p-4 sm:p-8 bg-[#f3efe6] shadow-inner border border-[#dad3c4]"
                        : "",
                    ].join(" ")}
                  >
                    <div
                      className="relative w-full overflow-hidden bg-muted/30"
                      style={{ aspectRatio: photo.width / photo.height }}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.description}
                        fill
                        preload
                        fetchPriority="high"
                        quality={90}
                        placeholder={photo.blurDataURL ? "blur" : "empty"}
                        blurDataURL={photo.blurDataURL || undefined}
                        sizes="(max-width: 1024px) 100vw, 55vw"
                        className="object-contain"
                      />

                      <button
                        type="button"
                        onClick={openInspect}
                        aria-label={`Inspect ${photo.title} full screen`}
                        className="compact-target absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 text-white border border-white/25 backdrop-blur-md font-mono text-[10px] tracking-[0.2em] uppercase whitespace-nowrap hover:bg-white hover:text-black transition-colors"
                      >
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Inspect
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <figcaption className="mt-5 pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
                  {photo.series}
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-foreground/80">
                  {photo.width} × {photo.height} px ·{" "}
                  {photo.width > photo.height ? "Landscape" : "Portrait"}
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Right: Editorial Details, EXIF, Print Edition + Framing Controls */}
          <div className="lg:col-span-5 space-y-10">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                <span className="px-2.5 py-1 border border-border bg-card text-foreground">
                  {photo.category}
                </span>
                <span>{photo.year}</span>
              </div>

              <h1 className="font-serif font-bold text-4xl sm:text-5xl tracking-tighter leading-[0.95] text-foreground">
                {photo.title}
              </h1>

              <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground">
                <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {photo.location}
              </p>

              <p className="text-base sm:text-lg text-foreground/90 leading-relaxed pt-2">
                {photo.story}
              </p>
            </header>

            <section
              aria-labelledby="exif-heading"
              className="border-t border-border pt-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <Camera className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                <h2
                  id="exif-heading"
                  className="font-mono text-[10px] tracking-[0.35em] uppercase text-muted-foreground"
                >
                  Exposure &amp; Optical Notes
                </h2>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-5 bg-card border border-border p-4">
                {exifItems.map((item) => (
                  <div key={item.label}>
                    <dt className="font-mono text-[9px] tracking-[0.25em] uppercase text-muted-foreground">
                      {item.label}
                    </dt>
                    <dd className="text-sm font-medium text-foreground mt-1">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section
              aria-labelledby="edition-heading"
              className="border border-border bg-card p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="edition-heading"
                  className="font-mono text-[10px] tracking-[0.35em] uppercase text-muted-foreground"
                >
                  Archival Print Edition
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] uppercase text-primary whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                  {photo.edition.available ? "Available" : "Sold Out"}
                </span>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2.5">
                  <dt className="text-muted-foreground shrink-0">Paper Stock</dt>
                  <dd className="text-foreground text-right font-medium">
                    {photo.edition.paper}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2.5">
                  <dt className="text-muted-foreground shrink-0">Plate Size</dt>
                  <dd className="text-foreground text-right font-medium">
                    {photo.edition.size}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border/60 pb-2.5">
                  <dt className="text-muted-foreground shrink-0">Run</dt>
                  <dd className="text-foreground text-right font-medium">
                    {photo.edition.editionSize}
                  </dd>
                </div>
              </dl>

              {/* Interactive Framing & Mat Controls paired directly with Selected Preview */}
              <div className="bg-background/70 border border-border p-4 space-y-4">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                    <Frame className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    Framing Preview
                  </p>
                  <div
                    role="group"
                    aria-label="Preview print frame finish"
                    className="grid grid-cols-2 gap-2"
                  >
                    {FRAME_OPTIONS.map((opt) => {
                      const active = frame === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFrame(opt.id)}
                          aria-pressed={active}
                          className={[
                            "compact-target inline-flex items-center justify-center gap-2 px-3 py-2 rounded-full border text-[10px] font-mono tracking-[0.16em] uppercase whitespace-nowrap transition-colors",
                            active
                              ? "border-primary bg-accent text-foreground font-semibold"
                              : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/40",
                          ].join(" ")}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-3 h-3 rounded-full border shrink-0 ${opt.swatch}`}
                          />
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground">
                    Archival Mat
                  </span>
                  <div
                    role="group"
                    aria-label="Toggle cotton mat border"
                    className="inline-flex flex-nowrap items-center rounded-full border border-border p-1 bg-card shrink-0"
                  >
                    {[
                      { id: "none" as const, label: "No Mat" },
                      { id: "cotton" as const, label: "2 in Cotton Mat" },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMat(m.id)}
                        aria-pressed={mat === m.id}
                        className={[
                          "compact-target px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.16em] uppercase whitespace-nowrap shrink-0 transition-colors",
                          mat === m.id
                            ? "bg-foreground text-background font-semibold"
                            : "text-muted-foreground hover:text-foreground",
                        ].join(" ")}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-4 text-sm pt-1">
                <span className="text-muted-foreground shrink-0">Selected Preview</span>
                <span className="text-foreground text-right font-medium">
                  {activeFrame.label}
                  {mat === "cotton" ? " + 2 in Cotton Mat" : ""}
                </span>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  href={printHref}
                  className="inline-flex items-center justify-center gap-2 bg-foreground text-background text-[10px] font-mono tracking-[0.28em] uppercase font-bold whitespace-nowrap px-6 py-3.5 rounded-full hover:opacity-90 transition-opacity"
                >
                  Inquire About This Print
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>

                <Link
                  href="/gallery"
                  className="inline-flex items-center justify-center gap-2 border border-border text-[10px] font-mono tracking-[0.24em] uppercase whitespace-nowrap px-5 py-3.5 rounded-full text-foreground hover:border-foreground/50 transition-colors"
                >
                  Back to Archive
                </Link>
              </div>
            </section>
          </div>
        </div>

        {/* Previous / Next Plate Pagination */}
        <nav
          aria-label="Adjacent plates"
          className="mt-20 pt-10 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-6"
        >
          {prevPhoto ? (
            <Link
              href={`/gallery/${prevPhoto.slug}`}
              className="group flex items-center gap-4 p-4 border border-border bg-card hover:border-foreground/40 transition-colors"
            >
              <div className="relative w-16 h-16 shrink-0 overflow-hidden bg-muted">
                <Image
                  src={prevPhoto.src}
                  alt=""
                  fill
                  sizes="64px"
                  placeholder={prevPhoto.blurDataURL ? "blur" : "empty"}
                  blurDataURL={prevPhoto.blurDataURL || undefined}
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.3em] uppercase text-muted-foreground">
                  <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                  Previous Plate
                </span>
                <p className="font-serif text-xl tracking-tight text-foreground truncate mt-1">
                  {prevPhoto.title}
                </p>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextPhoto ? (
            <Link
              href={`/gallery/${nextPhoto.slug}`}
              className="group flex items-center justify-end gap-4 p-4 border border-border bg-card hover:border-foreground/40 transition-colors text-right"
            >
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.3em] uppercase text-muted-foreground">
                  Next Plate
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
                <p className="font-serif text-xl tracking-tight text-foreground truncate mt-1">
                  {nextPhoto.title}
                </p>
              </div>
              <div className="relative w-16 h-16 shrink-0 overflow-hidden bg-muted">
                <Image
                  src={nextPhoto.src}
                  alt=""
                  fill
                  sizes="64px"
                  placeholder={nextPhoto.blurDataURL ? "blur" : "empty"}
                  blurDataURL={nextPhoto.blurDataURL || undefined}
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      </div>

      {/* Native Full-Screen Inspect Modal */}
      <dialog
        ref={inspectDialogRef}
        aria-label={`Full screen view of ${photo.title}`}
        onClick={(e) => {
          if (e.target === inspectDialogRef.current) closeInspect()
        }}
        className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none bg-black/95 text-white p-4 sm:p-8 border-0 backdrop:bg-black/90 open:flex open:flex-col open:items-center open:justify-center"
      >
        <button
          type="button"
          autoFocus
          onClick={closeInspect}
          aria-label="Close full screen view"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-11 h-11 rounded-full border border-white/25 bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="relative max-w-6xl max-h-[85svh] w-full flex items-center justify-center">
          <Image
            src={photo.src}
            alt={photo.description}
            width={photo.width}
            height={photo.height}
            quality={90}
            placeholder={photo.blurDataURL ? "blur" : "empty"}
            blurDataURL={photo.blurDataURL || undefined}
            className="max-h-[84svh] w-auto max-w-full h-auto object-contain"
          />
        </div>
        <p className="mt-4 font-mono text-[10px] tracking-[0.25em] uppercase text-white/65">
          {photo.plateCode} · {photo.title} · {photo.location}
        </p>
      </dialog>
    </div>
  )
}
