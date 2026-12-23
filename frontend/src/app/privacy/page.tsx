import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { callLink, contactInfo, whatsappLink } from '@/lib/contact'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How Diamond Hill Resort handles the details you share when you enquire about a stay.',
}

const sections = [
  {
    heading: 'What this website collects',
    body: 'This website has no accounts, no online payments and no enquiry database. The dates and guest count you choose in the “Make it a getaway” form are not saved by the website. They are only used to write a WhatsApp message for you.',
  },
  {
    heading: 'When you contact us',
    body: 'Buttons such as “Plan your stay” open WhatsApp with a message ready to send. Nothing reaches us until you press send. After that we can see your phone number, your WhatsApp profile and whatever you write, and we use it to answer you and arrange your stay. WhatsApp handles your messages under its own privacy policy.',
  },
  {
    heading: 'Links to other services',
    body: 'Directions, reviews and nearby places open in Google Maps. Once you leave this website, the privacy policy of that service applies.',
  },
  {
    heading: 'Technical information',
    body: 'Like most websites, the company hosting this site may keep basic technical logs, such as IP addresses, to keep it secure and running. This website does not use advertising or analytics trackers.',
  },
]

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-cream pb-20">
      <div className="section-pad bg-night py-12 text-white md:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="inline-flex items-center gap-4 text-sm text-gold-soft">
            <Image src="/images/logo-mark.png" alt="" width={56} height={56} className="h-14 w-14" />
            <span className="link-vine">Back to the resort</span>
          </Link>
          <h1 className="mt-8 font-display text-5xl">Privacy</h1>
        </div>
      </div>
      <div className="section-pad">
        <div className="mx-auto max-w-3xl space-y-10 pt-12">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-display text-2xl text-forest">{s.heading}</h2>
              <p className="mt-3 leading-relaxed text-muted">{s.body}</p>
            </section>
          ))}
          <section>
            <h2 className="font-display text-2xl text-forest">Questions, or want your details removed?</h2>
            <p className="mt-3 leading-relaxed text-muted">
              Call{' '}
              <a href={callLink} className="text-forest underline underline-offset-4">
                {contactInfo.phoneDisplay}
              </a>{' '}
              or{' '}
              <a href={whatsappLink} target="_blank" rel="noreferrer" className="text-forest underline underline-offset-4">
                message us on WhatsApp
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
