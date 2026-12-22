import Image from 'next/image'
import { groupGetaway } from '@/lib/content'
import Reveal from './Reveal'

export default function GroupGetaway() {
  return (
    <section className="relative isolate overflow-hidden py-16 text-white md:py-24">
      <Image
        src={groupGetaway.image.src}
        alt={groupGetaway.image.alt}
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-forest-deep/55" />

      <div className="section-pad mx-auto max-w-content">
        <Reveal>
          <p className="label-caps text-white/80">{groupGetaway.eyebrow}</p>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="mt-4 max-w-xl font-display text-4xl leading-tight sm:text-5xl">
            {groupGetaway.headingPlain}
            <br />
            <em className="italic font-normal">{groupGetaway.headingItalic}</em>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-5 max-w-md space-y-1 text-sm text-white/85">
            {groupGetaway.description.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="mt-6 flex flex-wrap gap-3">
            {groupGetaway.chips.map((chip) => (
              <span key={chip} className="rounded-full border border-white/40 px-4 py-1.5 text-xs font-medium">
                {chip}
              </span>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.2}>
          <a
            href={groupGetaway.cta.href}
            {...('isExternal' in groupGetaway.cta ? { target: '_blank', rel: 'noreferrer' } : {})}
            className="mt-8 inline-block rounded-md bg-white px-6 py-3 text-sm font-semibold text-forest transition hover:bg-cream"
          >
            {groupGetaway.cta.label}
          </a>
        </Reveal>
      </div>
    </section>
  )
}
