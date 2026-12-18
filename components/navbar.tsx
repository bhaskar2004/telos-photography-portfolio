"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion"
import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from "react"
import { Menu, X, Instagram, ExternalLink, Mail, ArrowUpRight, Search } from "lucide-react"
import type { ComponentType } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { openCommandPalette } from "@/components/command-palette"
import { STUDIO_INFO } from "@/lib/data"

interface NavLink {
  href: string
  label: string
  sectionId?: string
}

interface SocialLink {
  href: string
  label: string
  external?: boolean
  icon: ComponentType<{ className?: string }>
}

const navLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/#about", label: "About", sectionId: "about" },
]

const socialLinks: SocialLink[] = [
  { href: STUDIO_INFO.instagram, icon: Instagram, label: "Instagram", external: true },
  { href: STUDIO_INFO.portfolio, icon: ExternalLink, label: "Portfolio", external: true },
  { href: `mailto:${STUDIO_INFO.email}`, icon: Mail, label: "Email", external: false },
]

const EASE = [0.16, 1, 0.3, 1] as const

function formatClock(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

function subscribeClock(onStoreChange: () => void) {
  const id = setInterval(onStoreChange, 30_000)
  return () => clearInterval(id)
}

/** Client-only live IST/local HH:MM clock to avoid SSR hydration mismatches. */
function useClock(): string {
  return useSyncExternalStore(subscribeClock, formatClock, () => "")
}

/** Tracks whether #about is currently intersecting the viewport on home page. */
function useActiveSection(pathname: string): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (pathname !== "/" || typeof IntersectionObserver === "undefined") {
      return
    }

    const targets = ["hero", "work", "about", "contact"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (targets.length === 0) return

    const ratios = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0)
        }
        let bestId: string | null = null
        let bestRatio = 0
        for (const [id, ratio] of ratios) {
          if (ratio > bestRatio) {
            bestRatio = ratio
            bestId = id
          }
        }
        setActive(bestRatio > 0.15 ? bestId : null)
      },
      { threshold: [0, 0.15, 0.35, 0.6] }
    )

    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  return pathname === "/" ? active : null
}

export default function Navbar() {
  const pathname = usePathname()
  const [menuState, setMenuState] = useState<{ path: string; open: boolean }>({
    path: pathname,
    open: false,
  })
  const [isScrolled, setIsScrolled] = useState(false)
  const drawerDialogRef = useRef<HTMLDialogElement>(null)
  const clock = useClock()
  const activeSection = useActiveSection(pathname)

  const isMenuOpen = menuState.open && menuState.path === pathname

  const { scrollYProgress } = useScroll()
  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])

  useEffect(() => {
    const handle = () => setIsScrolled(window.scrollY > 50)
    handle()
    window.addEventListener("scroll", handle, { passive: true })
    return () => window.removeEventListener("scroll", handle)
  }, [])

  // Sync native <dialog> top-layer modality with isMenuOpen
  useEffect(() => {
    const dialog = drawerDialogRef.current
    if (!dialog) return
    if (isMenuOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isMenuOpen && dialog.open) {
      dialog.close()
    }
  }, [isMenuOpen])

  const closeMenu = useCallback(
    () => setMenuState((prev) => ({ ...prev, open: false })),
    []
  )

  const handleLinkClick = (href: string) => {
    closeMenu()
    if (pathname === "/" && href.startsWith("/#")) {
      const target = document.querySelector(href.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    }
  }

  const isLinkActive = (link: NavLink): boolean => {
    if (link.sectionId) {
      return pathname === "/" && activeSection === link.sectionId
    }
    if (link.href === "/") {
      return pathname === "/" && activeSection !== "about"
    }
    return pathname.startsWith(link.href)
  }

  const isContactActive = pathname.startsWith("/contact")

  return (
    <>
      {/* Scroll progress indicator */}
      <motion.div
        style={{ width: progressWidth }}
        className="fixed top-0 left-0 h-[2px] bg-primary/70 z-[60] origin-left pointer-events-none"
        aria-hidden="true"
      />

      {/* Floating Header + Primary Navigation */}
      <motion.header
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="fixed top-4 md:top-5 inset-x-0 z-50 px-4 sm:px-6 md:px-10 lg:px-14 pointer-events-none"
      >
        <nav
          aria-label="Main navigation"
          className={[
            "w-full flex items-center justify-between rounded-full transition-all duration-500 pointer-events-auto border",
            isScrolled
              ? "bg-background/85 backdrop-blur-2xl border-border/80 px-5 md:px-8 py-3 md:py-3.5 shadow-[0_8px_36px_oklch(0.12_0.026_40_/_0.10)]"
              : "bg-background/55 backdrop-blur-md border-border/40 px-5 md:px-8 py-2.5 md:py-3",
          ].join(" ")}
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex flex-col rounded-sm shrink-0"
            aria-label="Fresnel — Homepage"
          >
            <span className="font-serif font-bold text-xl md:text-2xl tracking-[-0.035em] leading-none text-foreground">
              Fresnel
            </span>

            <div className="relative h-[12px] min-w-[148px] overflow-hidden mt-0.5" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isScrolled ? "series" : "portfolio"}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="absolute inset-0 font-mono text-[7px] tracking-[0.32em] uppercase text-muted-foreground select-none whitespace-nowrap"
                >
                  {isScrolled ? "SERIES // 01" : "ARCHIVAL PORTFOLIO"}
                </motion.span>
              </AnimatePresence>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <ul className="hidden md:flex items-center gap-8 lg:gap-12">
            {navLinks.map((link) => {
              const active = isLinkActive(link)
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => handleLinkClick(link.href)}
                    className={[
                      "relative inline-block py-1 text-[10px] tracking-[0.35em] uppercase font-bold",
                      "transition-colors duration-200 group",
                      active
                        ? "text-foreground"
                        : "text-foreground/65 hover:text-foreground",
                    ].join(" ")}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={[
                        "absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-[1.5px] bg-primary",
                        "transition-all duration-300",
                        active
                          ? "w-full opacity-100"
                          : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100",
                      ].join(" ")}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* Desktop Right Cluster: Socials, Theme Toggle, Contact Page CTA */}
          <div className="hidden md:flex items-center gap-3.5 shrink-0">
            <div className="flex items-center gap-2.5 border-r border-border pr-3.5">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.external ? "_blank" : undefined}
                  rel={s.external ? "noopener noreferrer" : undefined}
                  aria-label={s.label}
                  className="p-1.5 text-foreground/60 hover:text-foreground transition-colors duration-200 rounded-full"
                >
                  <s.icon className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open command palette (Ctrl+K or Cmd+K)"
              title="Search & quick jump (⌘K)"
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full border border-foreground/15 text-[10px] font-mono tracking-[0.15em] uppercase text-foreground/70 hover:text-foreground hover:border-foreground/40 transition-colors"
            >
              <Search className="w-3 h-3" aria-hidden="true" />
              <kbd className="font-mono text-[9px]">⌘K</kbd>
            </button>

            <ThemeToggle />

            <Link
              href="/contact"
              aria-current={isContactActive ? "page" : undefined}
              className={[
                "inline-flex items-center gap-1.5 text-[9px] tracking-[0.3em] uppercase font-bold px-5 py-2.5 rounded-full transition-all duration-200",
                isContactActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-foreground text-background hover:opacity-90 active:scale-95",
              ].join(" ")}
            >
              Contact
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile Controls: Search + Theme Toggle + Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open quick search"
              className="w-8 h-8 rounded-full border border-foreground/15 flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() =>
                setMenuState((prev) => ({
                  path: pathname,
                  open: !(prev.open && prev.path === pathname),
                }))
              }
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              className="flex items-center gap-2 pl-2.5 pr-1 py-1 group rounded-full border border-foreground/15 hover:border-foreground/35 transition-colors"
            >
              <span className="font-mono text-[8px] tracking-[0.2em] uppercase text-foreground/70 group-hover:text-foreground transition-colors">
                {isMenuOpen ? "Close" : "Menu"}
              </span>
              <div className="w-7 h-7 rounded-full bg-foreground/5 flex items-center justify-center">
                {isMenuOpen ? (
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Menu className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </div>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Native Modal Navigation Drawer (top-layer, automatic inert + focus return + Escape) */}
      <dialog
        ref={drawerDialogRef}
        id="mobile-menu"
        aria-label="Mobile navigation menu"
        onClose={closeMenu}
        onClick={(e) => {
          if (e.target === drawerDialogRef.current) closeMenu()
        }}
        className="md:hidden fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/60 backdrop:backdrop-blur-md open:flex open:justify-end"
      >
        <div
          className="h-full w-full max-w-sm bg-background text-foreground border-l border-border shadow-[-20px_0_60px_oklch(0.12_0.026_40_/_0.18)] flex flex-col px-7 pt-7 pb-9 overflow-y-auto"
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="font-serif text-2xl font-bold tracking-tighter text-foreground">
                Navigation
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-muted-foreground">
                  BLR · {clock || "IST"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeMenu}
              autoFocus
              aria-label="Close navigation menu"
              className="w-11 h-11 rounded-full border border-border flex items-center justify-center hover:border-foreground/40 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile links */}
          <ul className="flex flex-col gap-1">
            {[...navLinks, { href: "/contact", label: "Contact" }].map((link) => {
              const active =
                link.href === "/contact" ? isContactActive : isLinkActive(link)
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => handleLinkClick(link.href)}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "flex items-center justify-between font-serif text-4xl tracking-tighter py-3 border-b border-border/50",
                      "transition-all duration-200 hover:pl-2",
                      active
                        ? "text-foreground"
                        : "text-foreground/65 hover:text-foreground",
                    ].join(" ")}
                  >
                    <span>{link.label}</span>
                    {active && (
                      <span
                        className="w-2 h-2 rounded-full bg-primary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* Drawer CTA */}
          <div className="pt-6">
            <Link
              href="/contact"
              onClick={closeMenu}
              className="inline-flex items-center justify-center gap-2 w-full bg-foreground text-background text-[10px] tracking-[0.3em] uppercase font-bold px-6 py-3.5 rounded-full hover:opacity-90 transition-opacity"
            >
              Book a Commission
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Drawer footer */}
          <div className="mt-auto pt-8 border-t border-border">
            <div className="flex items-center justify-between mb-6">
              <p className="font-mono text-[9px] tracking-[0.35em] uppercase text-muted-foreground">
                Connect
              </p>
              <ThemeToggle />
            </div>

            <div className="flex gap-3 mb-6">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.external ? "_blank" : undefined}
                  rel={s.external ? "noopener noreferrer" : undefined}
                  aria-label={s.label}
                  className="w-11 h-11 rounded-full border border-border flex items-center justify-center text-foreground/70 hover:text-foreground hover:border-foreground/40 transition-colors"
                >
                  <s.icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border/60">
              <div>
                <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-muted-foreground block">
                  Series
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-foreground">
                  Vol. 01
                </span>
              </div>
              <div>
                <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-muted-foreground block">
                  Location
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-foreground">
                  BLR, IN
                </span>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}