"use client"

import { motion, useAnimate, stagger, useReducedMotion } from "framer-motion"
import { useEffect } from "react"

const CHARS = ["F", "R", "E", "S", "N", "E", "L"]
const EASE = [0.16, 1, 0.3, 1] as const
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export default function Loading() {
  const [scope, animate] = useAnimate()
  const shouldReduce = useReducedMotion()

  useEffect(() => {
    if (shouldReduce) return
    const seq = async () => {
      await animate([
        ["#shutter-top", { y: "-100%" }, { duration: 0.45, ease: EASE }],
        ["#shutter-bot", { y: "100%" }, { duration: 0.45, ease: EASE, at: "<" }],
        [
          "#corners > *",
          { opacity: 1, scale: 1 },
          { duration: 0.35, delay: stagger(0.05), ease: EASE, at: "-0.1" },
        ],
        [
          "#chars > span",
          { clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"], opacity: [0, 1] },
          { duration: 0.75, delay: stagger(0.045), ease: EASE, at: "-0.15" },
        ],
        ["#rule", { scaleX: 1, opacity: 1 }, { duration: 0.7, ease: EASE_OUT, at: "-0.3" }],
        ["#tagline", { opacity: 1, y: 0 }, { duration: 0.6, ease: EASE, at: "-0.35" }],
        [
          "#hud > *, #hud-bottom > *",
          { opacity: 1, y: 0 },
          { duration: 0.5, delay: stagger(0.06), ease: EASE, at: "-0.2" },
        ],
      ])
    }
    seq()
  }, [animate, shouldReduce])

  return (
    <div
      ref={scope}
      className="min-h-svh bg-background flex items-center justify-center overflow-hidden relative select-none"
      aria-label="Loading Fresnel"
      aria-live="polite"
    >
      {!shouldReduce && (
        <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden" aria-hidden="true">
          <motion.div
            id="shutter-top"
            className="absolute inset-x-0 top-0 h-1/2 bg-foreground origin-top"
          />
          <motion.div
            id="shutter-bot"
            className="absolute inset-x-0 bottom-0 h-1/2 bg-foreground origin-bottom"
          />
        </div>
      )}

      <div
        className="absolute inset-6 sm:inset-10 md:inset-16 lg:inset-20 pointer-events-none border-[0.5px] border-foreground/10 z-10"
        aria-hidden="true"
      >
        <div id="corners">
          {[
            "top-0 left-0 border-t border-l",
            "top-0 right-0 border-t border-r",
            "bottom-0 left-0 border-b border-l",
            "bottom-0 right-0 border-b border-r",
          ].map((cls) => (
            <motion.div
              key={cls}
              initial={shouldReduce ? false : { opacity: 0, scale: 0.7 }}
              className={`absolute w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 border-foreground/25 ${cls}`}
            />
          ))}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-5 h-px bg-foreground/15" />
            <div className="w-px h-5 bg-foreground/15 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      <div
        id="hud"
        className="absolute inset-x-8 sm:inset-x-12 md:inset-x-20 top-8 sm:top-12 md:top-16 z-20 flex justify-between pointer-events-none"
        aria-hidden="true"
      >
        {[
          { label: "STATUS", value: "ACTIVE" },
          { label: "SERIES", value: "VOL. 01" },
        ].map(({ label, value }) => (
          <motion.div
            key={label}
            initial={shouldReduce ? false : { opacity: 0, y: -8 }}
            className="flex flex-col gap-0.5"
          >
            <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-muted-foreground">
              {label}
            </span>
            <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-foreground font-semibold">
              {value}
            </span>
          </motion.div>
        ))}
      </div>

      <div
        id="hud-bottom"
        className="absolute inset-x-8 sm:inset-x-12 md:inset-x-20 bottom-8 sm:bottom-12 md:bottom-16 z-20 flex justify-between pointer-events-none"
        aria-hidden="true"
      >
        {[
          { label: "12.9716° N", value: "77.5946° E" },
          { label: "ISO 100", value: "f/2.8 · 1/250s" },
        ].map(({ label, value }) => (
          <motion.div
            key={label}
            initial={shouldReduce ? false : { opacity: 0, y: 8 }}
            className="flex flex-col gap-0.5"
          >
            <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-muted-foreground">
              {label}
            </span>
            <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-foreground/70">
              {value}
            </span>
          </motion.div>
        ))}
      </div>

      <div className="relative z-20 flex flex-col items-center text-center px-6">
        <span className="sr-only">Fresnel</span>
        <div
          id="chars"
          className="font-serif uppercase tracking-tighter leading-none text-foreground flex overflow-hidden"
          style={{ fontSize: "clamp(3.2rem, 13vw, 12rem)" }}
          aria-hidden="true"
        >
          {CHARS.map((char, i) => (
            <motion.span
              key={i}
              initial={shouldReduce ? false : { clipPath: "inset(0 0 100% 0)", opacity: 0 }}
              className="inline-block"
            >
              {char}
            </motion.span>
          ))}
        </div>

        <motion.div
          id="rule"
          initial={shouldReduce ? false : { scaleX: 0, opacity: 0 }}
          className="h-px bg-foreground/20 mt-5 md:mt-7 w-full origin-left"
        />

        <motion.p
          id="tagline"
          initial={shouldReduce ? false : { opacity: 0, y: 8 }}
          className="font-mono text-[9px] sm:text-[10px] tracking-[0.5em] uppercase text-muted-foreground mt-4 md:mt-5"
        >
          Archival Portfolio
        </motion.p>
      </div>
    </div>
  )
}