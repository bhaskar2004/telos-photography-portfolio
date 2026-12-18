"use client"

import { useEffect, useRef } from "react"

export default function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (mq.matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationFrameId = 0
    let particles: Particle[] = []
    let isDark = document.documentElement.classList.contains("dark")

    const particleCount = 38
    const connectionDistance = 140
    const mouseDistance = 180
    const mouse = { x: -9999, y: -9999 }
    let dpr = 1

    const updateThemeState = () => {
      isDark = document.documentElement.classList.contains("dark")
    }

    class Particle {
      x: number
      y: number
      vx: number
      vy: number
      size: number

      constructor(w: number, h: number) {
        this.x = Math.random() * w
        this.y = Math.random() * h
        this.vx = (Math.random() - 0.5) * 0.35
        this.vy = (Math.random() - 0.5) * 0.35
        this.size = (Math.random() * 1.6 + 0.8) * dpr
      }

      update(w: number, h: number) {
        this.x += this.vx
        this.y += this.vy

        if (this.x < 0 || this.x > w) this.vx *= -1
        if (this.y < 0 || this.y > h) this.vy *= -1

        const dx = mouse.x * dpr - this.x
        const dy = mouse.y * dpr - this.y
        const distance = Math.hypot(dx, dy)

        if (distance > 0 && distance < mouseDistance * dpr) {
          const force = (mouseDistance * dpr - distance) / (mouseDistance * dpr)
          this.vx += (dx / distance) * force * 0.04
          this.vy += (dy / distance) * force * 0.04
        }

        // Clamp velocity so mouse repulsion doesn't accelerate particles indefinitely
        const speed = Math.hypot(this.vx, this.vy)
        const maxSpeed = 1.1 * dpr
        if (speed > maxSpeed) {
          this.vx = (this.vx / speed) * maxSpeed
          this.vy = (this.vy / speed) * maxSpeed
        }
      }

      draw(dotColor: string) {
        if (!ctx) return
        ctx.fillStyle = dotColor
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const init = () => {
      particles = []
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(canvas.width, canvas.height))
      }
    }

    const animate = () => {
      if (document.hidden) {
        animationFrameId = 0
        return
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const dotColor = isDark ? "rgba(244, 240, 232, 0.22)" : "rgba(32, 30, 28, 0.16)"

      for (const particle of particles) {
        particle.update(canvas.width, canvas.height)
        particle.draw(dotColor)
      }

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const distance = Math.hypot(a.x - b.x, a.y - b.y)
          if (distance < connectionDistance * dpr) {
            const opacity = (1 - distance / (connectionDistance * dpr)) * 0.12
            ctx.strokeStyle = isDark
              ? `rgba(244, 240, 232, ${opacity})`
              : `rgba(32, 30, 28, ${opacity})`
            ctx.lineWidth = 1 * dpr
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate)
    }

    const handleResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      init()
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }

    const handleVisibility = () => {
      if (!document.hidden && animationFrameId === 0) {
        animationFrameId = requestAnimationFrame(animate)
      }
    }

    const observer = new MutationObserver(updateThemeState)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    window.addEventListener("resize", handleResize)
    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    document.addEventListener("visibilitychange", handleVisibility)

    handleResize()
    animate()

    return () => {
      observer.disconnect()
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("visibilitychange", handleVisibility)
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none hidden md:block"
    />
  )
}