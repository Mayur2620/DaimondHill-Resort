import Reveal, { RisingWords } from './Reveal'

export default function SectionHeading({
  eyebrow,
  plain,
  italic,
  description,
  align = 'left',
  dark = false,
}: {
  eyebrow?: string
  plain: string
  italic?: string
  description?: string | string[]
  align?: 'left' | 'center'
  dark?: boolean
}) {
  const center = align === 'center'
  const descriptions = Array.isArray(description) ? description : description ? [description] : []

  return (
    <div className={`flex flex-col ${center ? 'mx-auto max-w-3xl items-center text-center' : 'max-w-xl items-start text-left'}`}>
      {eyebrow && (
        <Reveal>
          <p className={`label-caps mb-4 flex items-center gap-3 ${dark ? 'text-gold' : 'text-gold-deep'}`}>
            <span className="h-px w-8 bg-current" />
            {eyebrow}
            {center && <span className="h-px w-8 bg-current" />}
          </p>
        </Reveal>
      )}
      <h2 className={`font-display text-4xl leading-[1.12] sm:text-5xl lg:text-6xl ${dark ? 'text-white' : 'text-forest'}`}>
        <RisingWords text={plain} />{' '}
        {italic && (
          <em className={`font-normal italic ${dark ? 'text-gold-soft' : 'text-[#3f7a45]'}`}>
            <RisingWords text={italic} delay={0.2} />
          </em>
        )}
      </h2>
      {descriptions.map((line, i) => (
        <Reveal delay={0.15 + i * 0.08} key={line}>
          <p className={`mt-5 text-base leading-relaxed ${dark ? 'text-white/80' : 'text-muted'}`}>{line}</p>
        </Reveal>
      ))}
    </div>
  )
}
