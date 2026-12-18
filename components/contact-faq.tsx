"use client"

import { useState } from "react"
import { Plus, Minus } from "lucide-react"

const FAQS = [
  {
    id: "turnaround",
    question: "What is the typical delivery timeline for commissioned shoots?",
    answer:
      "Portrait sessions are delivered as curated, colour-graded digital plates within 7 business days. Editorial stories and multi-day commissions typically ship within 10–14 business days depending on licensing and print deliverables.",
  },
  {
    id: "prints",
    question: "How are archival collector prints produced and shipped?",
    answer:
      "All limited editions are pigment-printed on museum-grade 300–320 gsm cotton rag or baryta papers (Hahnemühle & Canson), signed, numbered on the verso, and shipped flat in archival protective sleeves across India and worldwide.",
  },
  {
    id: "travel",
    question: "Are you available for commissions outside Bengaluru?",
    answer:
      "Yes. While the studio is anchored in Bengaluru, Fresnel regularly travels across South India, Mumbai, Delhi, and international assignments. Travel and accommodation logistics are outlined transparently in the project estimate.",
  },
  {
    id: "licensing",
    question: "How does commercial and editorial usage licensing work?",
    answer:
      "Editorial commissions include regional or global publication rights as specified in your brief. Commercial and brand campaigns are licensed by territory, medium, and duration so you only pay for the usage your project requires.",
  },
]

export function ContactFaq() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id)

  return (
    <section
      aria-labelledby="faq-heading"
      className="mt-20 sm:mt-24 pt-16 border-t border-border"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-4 space-y-3">
          <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-muted-foreground">
            Studio Notes
          </p>
          <h2
            id="faq-heading"
            className="font-serif font-bold text-3xl sm:text-4xl tracking-tighter text-foreground"
          >
            Frequently Asked
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
            Details on booking timelines, collector print specifications, and
            travel availability.
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-border border-y border-border">
          {FAQS.map((item) => {
            const isOpen = openId === item.id
            const panelId = `faq-panel-${item.id}`
            return (
              <div key={item.id}>
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 text-foreground hover:text-primary transition-colors"
                  >
                    <span className="font-serif text-lg sm:text-xl tracking-tight">
                      {item.question}
                    </span>
                    <span
                      className="w-8 h-8 rounded-full border border-border flex items-center justify-center shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    >
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="pb-6 pr-10 text-sm sm:text-base text-muted-foreground leading-relaxed"
                >
                  {item.answer}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
