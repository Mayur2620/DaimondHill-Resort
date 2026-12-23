import Image from 'next/image'
import { gallery, reel } from '@/lib/content'
import { Fireflies, Foliage } from './JungleArt'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const holes = 'h-5 bg-[repeating-linear-gradient(90deg,transparent_0_14px,rgba(235,215,163,0.32)_14px_28px,transparent_28px_42px)] bg-clip-content py-[5px]'

function Film({ photos, back = false }: { photos: typeof gallery.photos; back?: boolean }) {
  return (
    <div className={`reel flex w-max ${back ? 'reel-back' : ''}`}>
      {[0, 1].map((copy) => (
        <div key={copy} className="bg-[#050d0a]" aria-hidden={copy === 1}>
          <div className={holes} />
          <ul className="flex">
            {photos.map((p) => (
              <li key={p.src} className="group relative mx-1.5 h-40 w-64 overflow-hidden rounded-md md:h-56 md:w-96">
                <Image
                  src={p.src}
                  alt={copy ? '' : p.caption}
                  fill
                  sizes="384px"
                  className="object-cover transition duration-1000 group-hover:scale-110"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 font-display text-sm italic text-white opacity-0 transition duration-500 group-hover:opacity-100">
                  {p.caption}
                </span>
              </li>
            ))}
          </ul>
          <div className={holes} />
        </div>
      ))}
    </div>
  )
}

/** Two strips of film, running opposite ways, with photos of the villa and grounds. */
export default function PhotoReel() {
  const half = Math.ceil(gallery.photos.length / 2)
  return (
    <section className="relative overflow-hidden bg-night py-16 md:py-24">
      <Fireflies count={16} seed={8} />
      <div className="section-pad relative">
        <SectionHeading dark align="center" eyebrow={reel.eyebrow} plain={reel.headingPlain} italic={reel.headingItalic} />
      </div>
      <Reveal from="scale" className="relative mt-12">
        <div className="reel-window -mx-4 -rotate-2 space-y-5 overflow-hidden py-2">
          <Film photos={gallery.photos.slice(0, half)} />
          <Film photos={gallery.photos.slice(half)} back />
        </div>
      </Reveal>
      <Foliage side="left" className="-bottom-24 -left-10 w-52 md:w-96" />
      <Foliage side="right" className="-bottom-24 -right-10 w-52 md:w-96" />
    </section>
  )
}
