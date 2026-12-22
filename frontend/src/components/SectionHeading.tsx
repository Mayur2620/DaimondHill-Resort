import Reveal from './Reveal'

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
  const alignClass = align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left'
  const descriptions = Array.isArray(description) ? description : description ? [description] : []

  return (
    <div className={`flex max-w-xl flex-col ${alignClass}`}>
      {eyebrow && (
        <Reveal>
          <p className={`label-caps mb-4 ${dark ? 'text-white/70' : ''}`}>{eyebrow}</p>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h2 className={`font-display text-4xl leading-[1.15] sm:text-5xl ${dark ? 'text-white' : 'text-forest'}`}>
          {plain} {italic && <em className="italic text-forest/80 font-normal">{italic}</em>}
        </h2>
      </Reveal>
      {descriptions.map((line, i) => (
        <Reveal delay={0.1 + i * 0.04} key={line}>
          <p className={`mt-4 text-base leading-relaxed ${dark ? 'text-white/80' : 'text-muted'}`}>{line}</p>
        </Reveal>
      ))}
    </div>
  )
}
