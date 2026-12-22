'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Menu, X } from 'lucide-react'
import { navLinks } from '@/lib/content'
import { whatsappCta } from '@/lib/contact'

const planStayCta = whatsappCta('Hi Diamond Hill Resort, I’d like to plan my stay.')

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      id="top"
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'bg-forest-deep/95 backdrop-blur' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-content items-center justify-between px-6 py-4 md:px-10 lg:px-16">
        <a href="#top" className="flex items-center">
          <Image
            src="/images/logo-mark.png"
            alt="Diamond Hill Resort"
            width={112}
            height={112}
            priority
            className="h-14 w-14 object-contain sm:h-16 sm:w-16"
          />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-white/90 transition hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href={planStayCta.href}
          target="_blank"
          rel="noreferrer"
          className="hidden rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-cream md:inline-block"
        >
          Plan your stay
        </a>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-md p-2 text-white md:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-white/10 bg-forest-deep px-6 pb-6 pt-2 md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-3 text-base text-white/90 hover:bg-white/5"
            >
              {link.label}
            </a>
          ))}
          <a
            href={planStayCta.href}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
            className="mt-2 rounded-md bg-white px-5 py-3 text-center text-sm font-semibold text-forest"
          >
            Plan your stay
          </a>
        </nav>
      )}
    </header>
  )
}
