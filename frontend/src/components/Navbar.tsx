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
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${
        scrolled || open ? 'border-gold/25 bg-night/90 backdrop-blur-md' : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-content items-center justify-between px-6 py-3 md:px-10 lg:px-16">
        <a href="#top" className="flex items-center">
          <Image
            src="/images/logo-mark.png"
            alt="Diamond Hill Resort"
            width={112}
            height={112}
            priority
            className={`object-contain transition-all duration-500 ${scrolled ? 'h-12 w-12' : 'h-14 w-14 sm:h-20 sm:w-20'}`}
          />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-2 text-sm text-white/90 transition hover:text-gold-soft"
            >
              {link.label}
              <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
            </a>
          ))}
        </nav>

        <a
          href={planStayCta.href}
          target="_blank"
          rel="noreferrer"
          className="btn-gold hidden !px-6 !py-2.5 md:inline-flex"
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
        <nav className="flex flex-col gap-1 border-t border-white/10 bg-night px-6 pb-6 pt-2 md:hidden">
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
            className="btn-gold mt-2"
          >
            Plan your stay
          </a>
        </nav>
      )}
    </header>
  )
}
