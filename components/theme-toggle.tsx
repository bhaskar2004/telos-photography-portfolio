"use client"

import { useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"

const STORAGE_KEY = "fresnel-theme"
const THEME_EVENT = "fresnel:theme-change"

type StoredTheme = "light" | "dark" | null
type ThemeSnapshot = "server" | "light" | "dark" | "auto-light" | "auto-dark"

function getSystemDark(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

function getStoredTheme(): StoredTheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY)
    return val === "light" || val === "dark" ? val : null
  } catch {
    return null
  }
}

export function applyTheme(stored: StoredTheme) {
  const root = document.documentElement
  const meta = document.querySelector('meta[name="color-scheme"]')
  const systemDark = getSystemDark()
  const resolvedDark = stored ? stored === "dark" : systemDark

  root.classList.toggle("dark", resolvedDark)
  root.classList.toggle("light", stored === "light")

  if (meta) {
    meta.setAttribute("content", stored ?? "light dark")
  }

  window.dispatchEvent(new CustomEvent(THEME_EVENT))
}

function subscribeTheme(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)")
  const onMediaChange = () => {
    // Re-sync DOM classes when following system preference
    if (getStoredTheme() === null) {
      applyTheme(null)
    }
    onStoreChange()
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      applyTheme(getStoredTheme())
      onStoreChange()
    }
  }
  const onThemeEvent = () => onStoreChange()

  mq.addEventListener("change", onMediaChange)
  window.addEventListener("storage", onStorage)
  window.addEventListener(THEME_EVENT, onThemeEvent)
  return () => {
    mq.removeEventListener("change", onMediaChange)
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(THEME_EVENT, onThemeEvent)
  }
}

function getThemeSnapshot(): ThemeSnapshot {
  const stored = getStoredTheme()
  if (stored === "light" || stored === "dark") return stored
  return getSystemDark() ? "auto-dark" : "auto-light"
}

function getServerThemeSnapshot(): ThemeSnapshot {
  return "server"
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const snapshot = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  )

  const mounted = snapshot !== "server"
  const isPinned = snapshot === "light" || snapshot === "dark"
  const isDark = snapshot === "dark" || snapshot === "auto-dark"

  const toggle = () => {
    const stored = getStoredTheme()
    const currentDark = stored ? stored === "dark" : getSystemDark()
    const target: "light" | "dark" = currentDark ? "light" : "dark"
    const systemPref: "light" | "dark" = getSystemDark() ? "dark" : "light"

    // Undo override when toggling back to match system preference
    const nextStored: StoredTheme = target === systemPref ? null : target
    try {
      if (nextStored === null) localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, nextStored)
    } catch {
      // Ignore storage errors (private browsing / blocked cookies)
    }

    applyTheme(nextStored)
  }

  const label = !mounted
    ? "Toggle color theme"
    : isDark
      ? "Switch to light mode"
      : "Switch to dark mode"

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={
        mounted
          ? `${label}${isPinned ? " (pinned)" : " (following system)"}`
          : label
      }
      className={[
        "w-8 h-8 rounded-full border border-foreground/15 flex items-center justify-center",
        "text-foreground/70 hover:text-foreground hover:border-foreground/40",
        "transition-colors duration-200",
        className,
      ].join(" ")}
    >
      {mounted ? (
        isDark ? (
          <Sun className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Moon className="w-3.5 h-3.5" aria-hidden="true" />
        )
      ) : (
        <span className="w-3.5 h-3.5 block" aria-hidden="true" />
      )}
    </button>
  )
}
