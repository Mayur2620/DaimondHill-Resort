'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { Animal } from './Wildlife'

/** A golden leopard that walks along the bottom of the screen as you scroll, plus the motion on/off button. */
export default function ScrollCompanion() {
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.0005 })
  const [track, setTrack] = useState(0)
  const [walking, setWalking] = useState(false)
  const [back, setBack] = useState(false)
  const [paused, setPaused] = useState(false)
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const x = useTransform(progress, (p) => p * track)

  useEffect(() => {
    const measure = () => setTrack(Math.max(0, document.documentElement.clientWidth - 160))
    measure()
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('resize', measure)
      clearTimeout(idle.current)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.motion = paused ? 'off' : 'on'
  }, [paused])

  useMotionValueEvent(progress, 'change', (now) => {
    const delta = now - (progress.getPrevious() ?? now)
    if (Math.abs(delta) > 0.00002) setBack(delta < 0)
    setWalking(true)
    clearTimeout(idle.current)
    idle.current = setTimeout(() => setWalking(false), 140)
  })

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 motion-reduce:hidden" aria-hidden="true">
        <motion.div style={{ x }} className="absolute bottom-0.5 left-2 text-[3.6px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] md:text-[5px]">
          <div className={`${back ? '-scale-x-100' : ''} ${walking ? '' : '[&_.walk-frames]:![animation-play-state:paused]'}`}>
            <Animal name="leopard" tint="#D8B56A" />
          </div>
        </motion.div>
        <motion.div style={{ scaleX: progress }} className="h-0.5 origin-left bg-gold" />
      </div>
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-label={paused ? 'Play background animation' : 'Pause background animation'}
        title={paused ? 'Play animation' : 'Pause animation'}
        className="fixed bottom-4 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-night/80 text-gold backdrop-blur transition hover:bg-night motion-reduce:hidden"
      >
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </>
  )
}
