'use client'

import { useRef, type PointerEvent, type ReactNode } from 'react'
import Image from 'next/image'
import { MotionConfig, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

/** Fills its (positioned) parent with a photo that drifts as the page scrolls. */
export function ParallaxImage({
  src,
  alt,
  sizes,
  strength = 9,
  className = '',
}: {
  src: string
  alt: string
  sizes: string
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], still ? ['0%', '0%'] : [`-${strength}%`, `${strength}%`])
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-forest-soft">
      <motion.div style={{ y }} className="absolute -inset-y-[12%] inset-x-0">
        <Image src={src} alt={alt} fill sizes={sizes} className={`object-cover ${className}`} />
      </motion.div>
    </div>
  )
}

/** Moves its children by `x`/`y` pixels as they travel through the viewport. */
export function Drift({ children, x = 0, y = 0, className }: { children: ReactNode; x?: number; y?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const k = still ? 0 : 1
  const mx = useTransform(scrollYProgress, [0, 1], [-x * k, x * k])
  const my = useTransform(scrollYProgress, [0, 1], [-y * k, y * k])
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ x: mx, y: my }}>{children}</motion.div>
    </div>
  )
}

/** Card that leans towards the pointer. Mouse only: touch is left alone. */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const still = useReducedMotion()
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), { stiffness: 160, damping: 18 })
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [6, -6]), { stiffness: 160, damping: 18 })

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (still || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }
  function reset() {
    px.set(0)
    py.set(0)
  }
  return (
    <div onPointerMove={onMove} onPointerLeave={reset} className="h-full [perspective:1100px]">
      <motion.div style={{ rotateX, rotateY }} className={className}>
        {children}
      </motion.div>
    </div>
  )
}
