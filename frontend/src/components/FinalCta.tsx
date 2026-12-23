import Image from 'next/image'
import { finalCta } from '@/lib/content'
import { contactInfo, callLink } from '@/lib/contact'
import Reveal from './Reveal'
import { Fireflies } from './JungleArt'

function PawPrint({ style }: { style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="-16 -20 32 28"
      className="paw-step absolute h-7 w-7 text-white/20 sm:h-8 sm:w-8"
      style={style}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M-12 6 C-15 0 -6 -3 -5 -8 Q0 -13 5 -8 C6 -3 15 0 12 6 Q8 12 0 8 Q-8 12 -12 6Z" />
      <ellipse cx="-12" cy="-12" rx="3.8" ry="5.5" transform="rotate(-19.5 -12 -14)" />
      <ellipse cx="-4" cy="-18" rx="3.8" ry="5.5" transform="rotate(-6.5 -4 -14)" />
      <ellipse cx="4" cy="-18" rx="3.8" ry="5.5" transform="rotate(6.5 4 -14)" />
      <ellipse cx="12" cy="-12" rx="3.8" ry="5.5" transform="rotate(19.5 12 -14)" />
    </svg>
  )
}

const pawTrail = [
  { left: '5%', top: '90%', rotate: -20 },
  { left: '13%', top: '78%', rotate: -25 },
  { left: '7%', top: '65%', rotate: -15 },
  { left: '15%', top: '52%', rotate: -25 },
  { left: '8%', top: '39%', rotate: -15 },
  { left: '16%', top: '26%', rotate: -25 },
  { left: '88%', top: '70%', rotate: 25 },
  { left: '94%', top: '55%', rotate: 20 },
  { left: '86%', top: '41%', rotate: 25 },
  { left: '92%', top: '27%', rotate: 20 },
  { left: '85%', top: '13%', rotate: 25 },
]

export default function FinalCta() {
  return (
    <section className="section-pad relative overflow-hidden bg-forest-deep pb-24 pt-8 text-center text-white md:pb-36 md:pt-12">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {pawTrail.map((paw, i) => (
          <PawPrint
            key={i}
            style={{ animationDelay: `${i * 0.45}s`, left: paw.left, top: paw.top, transform: `translate(-50%, -50%) rotate(${paw.rotate}deg)` }}
          />
        ))}
        <Image
          src="/images/paw-tiger.webp"
          alt=""
          width={1000}
          height={1070}
          // Faint behind the text, brighter below it where the tiger stands.
          className="absolute -bottom-8 left-1/2 h-[340px] w-auto max-w-none -translate-x-1/2 opacity-70 [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.25)_60%,black_70%,black_84%,transparent_93%)] md:h-[480px]"
        />
      </div>

      <Fireflies count={14} seed={41} />

      <div className="relative z-10 mx-auto max-w-2xl opacity-80">
        <Reveal>
          <p className="label-caps text-white/70">{finalCta.eyebrow}</p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
            {finalCta.headingPlain}
            <br />
            <em className="italic font-normal">{finalCta.headingItalic}</em>
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-5 text-base text-white/80">{finalCta.description}</p>
        </Reveal>
        <Reveal delay={0.18}>
          <a
            href={finalCta.cta.href}
            {...('isExternal' in finalCta.cta ? { target: '_blank', rel: 'noreferrer' } : {})}
            className="mt-8 inline-block rounded-md border border-white/60 bg-transparent px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            {finalCta.cta.label}
          </a>
        </Reveal>
        <Reveal delay={0.22}>
          <p className="mt-4 text-sm text-white/70">
            or call{' '}
            <a href={callLink} className="underline underline-offset-4">
              {contactInfo.phoneDisplay}
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
