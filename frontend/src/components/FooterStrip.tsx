import Image from 'next/image'

export default function FooterStrip() {
  return (
    <div className="relative w-full bg-forest-deep">
      <div className="relative aspect-[2172/295] w-full">
        <Image
          src="/images/wildlife-strip-2.png"
          alt="Illustrated silhouettes of deer, wild boar, peacock, rabbit, gaur, leopard, langur, hyena, and porcupine among the forested hills near Diamond Hill Resort"
          fill
          sizes="100vw"
          className="object-contain"
        />
      </div>
    </div>
  )
}
