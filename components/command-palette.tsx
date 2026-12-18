"use client"

import { Command } from "cmdk"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, useCallback } from "react"
import {
  Search,
  Home,
  Images,
  Mail,
  User,
  Camera,
  Tag,
  SunMoon,
  Copy,
  X,
  ArrowUpRight,
} from "lucide-react"
import { photos, STUDIO_INFO } from "@/lib/data"
import { applyTheme } from "@/components/theme-toggle"

const CATEGORIES = Array.from(new Set(photos.map((p) => p.category)))

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent("fresnel:open-command-palette"))
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const pressedOutside = useRef(false)
  const router = useRouter()

  const closePalette = useCallback(() => {
    setOpen(false)
    setSearch("")
  }, [])

  // Global Cmd+K / Ctrl+K shortcut + custom event
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    const onOpenEvent = () => setOpen(true)

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("fresnel:open-command-palette", onOpenEvent)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("fresnel:open-command-palette", onOpenEvent)
    }
  }, [])

  // Sync native <dialog> top-layer modal state
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const runNavigation = (href: string) => {
    closePalette()
    router.push(href)
  }

  const toggleThemeFromPalette = () => {
    try {
      const stored = localStorage.getItem("fresnel-theme")
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      const currentDark = stored ? stored === "dark" : systemDark
      const target = currentDark ? "light" : "dark"
      const systemPref = systemDark ? "dark" : "light"
      const next = target === systemPref ? null : target
      if (next === null) localStorage.removeItem("fresnel-theme")
      else localStorage.setItem("fresnel-theme", next)
      applyTheme(next)
    } catch {
      // ignore storage errors
    }
    closePalette()
  }

  const copyStudioEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_INFO.email)
    } catch {
      // ignore clipboard restrictions
    }
    closePalette()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Quick command palette"
      onClose={closePalette}
      onPointerDown={(e) => {
        pressedOutside.current = e.target === dialogRef.current
      }}
      onPointerUp={(e) => {
        if (pressedOutside.current && e.target === dialogRef.current) {
          closePalette()
        }
        pressedOutside.current = false
      }}
      className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none bg-transparent p-4 sm:p-6 pt-[12svh] backdrop:bg-black/55 backdrop:backdrop-blur-sm open:flex open:items-start open:justify-center"
    >
      {open && (
        <div className="w-full max-w-xl bg-popover text-popover-foreground border border-border shadow-2xl overflow-hidden">
          <Command label="Command Menu" className="w-full">
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
              <Command.Input
                ref={inputRef}
                value={search}
                onValueChange={setSearch}
                placeholder="Jump to plate, discipline, or page…"
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="compact-target p-1.5 rounded-full text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Results List */}
            <Command.List className="max-h-[55svh] overflow-y-auto p-2 space-y-2">
              <Command.Empty className="py-10 text-center text-sm text-muted-foreground">
                No matching plates, pages, or commands found.
              </Command.Empty>

              <Command.Group
                heading="Pages"
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[9px] [&_[cmdk-group-heading]]:tracking-[0.3em] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                <Command.Item
                  value="Home"
                  onSelect={() => runNavigation("/")}
                  className="flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Home className="w-4 h-4 text-primary" aria-hidden="true" />
                    Home
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">/</span>
                </Command.Item>

                <Command.Item
                  value="Collection Full Gallery"
                  onSelect={() => runNavigation("/gallery")}
                  className="flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Images className="w-4 h-4 text-primary" aria-hidden="true" />
                    The Collection — Full Archive
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">/gallery</span>
                </Command.Item>

                <Command.Item
                  value="About Philosophy Studio"
                  onSelect={() => runNavigation("/#about")}
                  className="flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <User className="w-4 h-4 text-primary" aria-hidden="true" />
                    About &amp; Studio Philosophy
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">/#about</span>
                </Command.Item>

                <Command.Item
                  value="Contact Commissions Prints Booking"
                  onSelect={() => runNavigation("/contact")}
                  className="flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-primary" aria-hidden="true" />
                    Commissions &amp; Prints
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">/contact</span>
                </Command.Item>
              </Command.Group>

              <Command.Separator className="h-px bg-border mx-2" />

              <Command.Group
                heading="Archival Plates"
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[9px] [&_[cmdk-group-heading]]:tracking-[0.3em] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                {photos.map((photo) => (
                  <Command.Item
                    key={photo.id}
                    value={`${photo.plateCode} ${photo.title} ${photo.category} ${photo.location} ${photo.series}`}
                    onSelect={() => runNavigation(`/gallery/${photo.slug}`)}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <Camera className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground shrink-0">
                        {photo.plateCode}
                      </span>
                      <span className="truncate font-medium">{photo.title}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase text-muted-foreground shrink-0">
                      {photo.category}
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Separator className="h-px bg-border mx-2" />

              <Command.Group
                heading="Disciplines"
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[9px] [&_[cmdk-group-heading]]:tracking-[0.3em] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                {CATEGORIES.map((cat) => (
                  <Command.Item
                    key={cat}
                    value={`Filter category ${cat}`}
                    onSelect={() =>
                      runNavigation(`/gallery?category=${encodeURIComponent(cat)}`)
                    }
                    className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Tag className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      Filter: {cat}
                    </span>
                    <span className="font-mono text-[9px] uppercase text-muted-foreground">
                      Gallery
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Separator className="h-px bg-border mx-2" />

              <Command.Group
                heading="Quick Actions"
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[9px] [&_[cmdk-group-heading]]:tracking-[0.3em] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                <Command.Item
                  value="Toggle Light Dark Theme"
                  onSelect={toggleThemeFromPalette}
                  className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <SunMoon className="w-4 h-4 text-primary" aria-hidden="true" />
                    Toggle Light / Dark Mode
                  </span>
                </Command.Item>

                <Command.Item
                  value="Copy Studio Email"
                  onSelect={copyStudioEmail}
                  className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-foreground text-foreground/85 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Copy className="w-4 h-4 text-primary" aria-hidden="true" />
                    Copy Email ({STUDIO_INFO.email})
                  </span>
                </Command.Item>
              </Command.Group>
            </Command.List>

            {/* Footer Hints */}
            <div className="px-4 py-2.5 border-t border-border bg-muted/40 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] uppercase text-muted-foreground">
              <span>↑↓ Navigate · Enter Select</span>
              <span>Esc Close</span>
            </div>
          </Command>
        </div>
      )}
    </dialog>
  )
}
