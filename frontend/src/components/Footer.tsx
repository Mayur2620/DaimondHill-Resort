import Image from 'next/image'
import { footer } from '@/lib/content'
import { contactInfo, callLink } from '@/lib/contact'

export default function Footer() {
  return (
    <footer id="find-us" className="section-pad bg-forest-deep pt-16 pb-8 text-white">
      <div className="mx-auto max-w-content">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <Image
              src="/images/logo-mark.png"
              alt="Diamond Hill Resort"
              width={112}
              height={112}
              className="h-16 w-16 object-contain"
            />
            <p className="mt-4 max-w-xs text-sm text-white/70">{footer.tagline}</p>
          </div>

          {footer.columns.map((col) => (
            <div key={col.heading}>
              <p className="text-sm font-semibold text-white">{col.heading}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-sm text-white/70 transition hover:text-white">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-sm font-semibold text-white">{footer.planHeading}</p>
            <a href={callLink} className="mt-4 block text-sm text-white/80">
              {contactInfo.phoneDisplay}
            </a>
            <p className="mt-3 text-sm text-white/70">
              {contactInfo.address.line1}
              <br />
              {contactInfo.address.line2}
            </p>
            <a
              href={footer.planCta.href}
              {...('isExternal' in footer.planCta ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="mt-5 inline-block border-b border-white pb-0.5 text-sm font-semibold"
            >
              {footer.planCta.label}
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>
          <div className="flex flex-wrap gap-5">
            {footer.legalLinks.map((link) => (
              <a key={link.label} href={link.href} className="hover:text-white">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
