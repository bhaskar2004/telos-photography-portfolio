"use client"

import { ReactLenis, type LenisRef } from "lenis/react"
import { MotionConfig } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"

interface SmoothScrollProps {
  children: React.ReactNode
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  const lenisRef = useRef<LenisRef>(null)
  const pathname = usePathname()
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setPrefersReducedMotion(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  // Reset scroll on route change unless navigating to a hash target
  useEffect(() => {
    const hash = window.location.hash
    if (hash) {
      const timer = setTimeout(() => {
        const target = document.querySelector(hash)
        if (target) {
          if (lenisRef.current?.lenis) {
            lenisRef.current.lenis.scrollTo(target as HTMLElement, { offset: -80 })
          } else {
            target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" })
          }
        }
      }, 60)
      return () => clearTimeout(timer)
    }

    lenisRef.current?.lenis?.scrollTo(0, { immediate: true })
    if (!lenisRef.current?.lenis) {
      window.scrollTo(0, 0)
    }
  }, [pathname, prefersReducedMotion])

  // Pause Lenis RAF when tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      const lenis = lenisRef.current?.lenis
      if (!lenis) return
      if (document.hidden) {
        lenis.stop()
      } else {
        lenis.start()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [])

  if (prefersReducedMotion) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>
  }

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis
        ref={lenisRef}
        root
        options={{
          lerp: 0.1,
          duration: 1.4,
          smoothWheel: true,
          syncTouch: false,
          overscroll: false,
          prevent: (node) => Boolean(node.closest("dialog")),
        }}
      >
        {children}
      </ReactLenis>
    </MotionConfig>
  )
}