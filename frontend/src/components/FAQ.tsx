'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { faq } from '@/lib/content'
import { callLink } from '@/lib/contact'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function FAQ() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="section-pad overflow-hidden bg-cream py-16 md:py-24">
      <div className="mx-auto grid max-w-content gap-12 md:grid-cols-[minmax(0,360px)_1fr] md:gap-16">
        <div>
          <SectionHeading eyebrow={faq.eyebrow} plain={faq.headingPlain} italic={faq.headingItalic} description={faq.description} />
          <Reveal delay={0.1}>
            <a href={callLink} className="mt-6 inline-block link-vine text-sm font-semibold text-forest">
              {faq.cta.label}
            </a>
          </Reveal>
        </div>

        <div className="divide-y divide-gold/40">
          {faq.items.map((item, i) => {
            const isOpen = open === i
            return (
              <Reveal key={item.question} from="right" delay={i * 0.05}>
                <div className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="group flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-xl text-forest transition duration-300 group-hover:translate-x-2 group-hover:text-gold-deep">{item.question}</span>
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/60 transition duration-500 ${isOpen ? 'rotate-45 bg-forest-deep text-gold' : 'text-forest'}`}>
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pr-12 pt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
