'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { faq } from '@/lib/content'
import { callLink } from '@/lib/contact'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function FAQ() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="section-pad bg-cream-soft py-14 md:py-20">
      <div className="mx-auto grid max-w-content gap-12 md:grid-cols-[minmax(0,360px)_1fr] md:gap-16">
        <div>
          <SectionHeading eyebrow={faq.eyebrow} plain={faq.headingPlain} italic={faq.headingItalic} description={faq.description} />
          <Reveal delay={0.1}>
            <a href={callLink} className="mt-6 inline-block border-b border-forest pb-1 text-sm font-semibold text-forest">
              {faq.cta.label}
            </a>
          </Reveal>
        </div>

        <div className="divide-y divide-line">
          {faq.items.map((item, i) => {
            const isOpen = open === i
            return (
              <Reveal key={item.question} delay={i * 0.03}>
                <div className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-lg text-forest">{item.question}</span>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0 text-forest" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-forest" />
                    )}
                  </button>
                  {isOpen && <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>}
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
