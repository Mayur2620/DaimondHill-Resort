'use client'

import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

export default function Reveal({
  children,
  delay = 0,
  y = 28,
  from = 'up',
  className,
}: {
  children: ReactNode
  delay?: number
  y?: number
  from?: 'up' | 'left' | 'right' | 'scale'
  className?: string
}) {
  const hidden = {
    up: { opacity: 0, y },
    left: { opacity: 0, x: -70 },
    right: { opacity: 0, x: 70 },
    scale: { opacity: 0, scale: 0.86 },
  }[from]

  return (
    <motion.div
      initial={hidden}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Heading text whose words rise into place one after another. */
export function RisingWords({ text, delay = 0, className = '' }: { text: string; delay?: number; className?: string }) {
  return (
    <motion.span
      initial="down"
      whileInView="up"
      viewport={{ once: true, margin: '-40px' }}
      transition={{ staggerChildren: 0.07, delayChildren: delay }}
      className={className}
    >
      {text.split(' ').map((word, i) => (
        <span key={i}>
          {i > 0 && ' '}
          <span className="-my-[0.18em] -mx-[0.06em] inline-block overflow-hidden px-[0.06em] py-[0.18em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{ down: { y: '125%', rotate: 5 }, up: { y: 0, rotate: 0, transition: { duration: 0.9, ease } } }}
            >
              {word}
            </motion.span>
          </span>
        </span>
      ))}
    </motion.span>
  )
}
