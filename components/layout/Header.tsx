'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { copy } from '@/content';
import { BetaCta } from '@/components/waitlist/BetaCta';
import { Close, Menu } from '@/components/ui/icons';
import { LogoMark } from '@/components/ui/LogoMark';
import { cn, container } from '@/lib/utils/cn';

const NAV_IDS = copy.header.nav.map((item) => item.id);

/**
 * Header premium sticky : fond noir, blur extrêmement discret au scroll,
 * navigation par ancres avec état actif, menu hamburger mobile simple.
 */
export function Header() {
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  /* Blur au scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Lien de navigation actif (sections de la landing uniquement) */
  useEffect(() => {
    setActiveId(null);
    if (pathname !== '/' || typeof IntersectionObserver === 'undefined') return;
    const sections = NAV_IDS.map((id) => document.getElementById(id)).filter(
      (node): node is HTMLElement => node !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  /* Verrouiller le scroll quand le menu mobile est ouvert */
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => setMenuOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        menuButton.current?.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', close);
    document.addEventListener('keydown', onKey);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 transition-colors duration-500 ease-ember',
        menuOpen ? 'z-[96]' : 'z-50',
        scrolled || menuOpen
          ? 'border-b border-line/70 bg-coal-950/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className={cn(container, 'flex h-[4.5rem] items-center justify-between md:h-20')}>
        {/* Marque */}
        <Link
          href="/#top"
          className="group flex items-center gap-2.5 py-2"
          aria-label="Charbon — retour en haut"
          onClick={() => setMenuOpen(false)}
        >
          <LogoMark className="h-3.5 w-3.5 text-ember-500 transition-transform duration-300 group-hover:scale-110" />
          <span className="text-[0.82rem] font-semibold uppercase tracking-[0.32em] text-ink-100">Charbon</span>
        </Link>

        {/* Navigation desktop */}
        <nav aria-label="Navigation principale" className="hidden items-center gap-9 lg:flex">
          {copy.header.nav.map((item) => (
            <Link
              key={item.id}
              href={`/#${item.id}`}
              aria-current={activeId === item.id ? 'true' : undefined}
              className={cn(
                'relative py-2 text-[0.88rem] transition-colors duration-300',
                activeId === item.id ? 'text-ink-100' : 'text-ink-400 hover:text-ink-100',
              )}
            >
              {item.label}
              <span
                aria-hidden
                className={cn(
                  'absolute -bottom-0.5 left-0 h-px bg-ember-500 transition-all duration-300 ease-ember',
                  activeId === item.id ? 'w-full opacity-100' : 'w-0 opacity-0',
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 md:gap-3">
          {/* CTA desktop */}
          <BetaCta source="header" variant="ghost" size="sm" beforeOpen={() => setMenuOpen(false)}
            className={menuOpen ? 'hidden md:inline-flex' : 'max-md:min-h-11 max-md:px-3'}
          >
            <span className="md:hidden">Bêta</span>
            <span className="hidden md:inline">{copy.header.cta}</span>
          </BetaCta>

          {/* Hamburger mobile */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-pill text-ink-100 transition-colors hover:bg-coal-800 lg:hidden"
            ref={menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <Close className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {menuOpen ? (
        <div id="mobile-menu" className="animate-fade-in max-h-[calc(100dvh-4.5rem-1px)] md:max-h-[calc(100dvh-5rem-1px)] overflow-y-auto overscroll-contain border-t border-line/70 bg-coal-950 backdrop-blur-xl lg:hidden">
          <nav aria-label="Navigation mobile" className={cn(container, 'flex flex-col pb-8 pt-2')}>
            {copy.header.nav.map((item) => (
              <Link
                key={item.id}
                href={`/#${item.id}`}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line/60 py-4 text-base text-ink-200 transition-colors hover:text-ember-500"
              >
                {item.label}
              </Link>
            ))}
            <BetaCta
              source="header_mobile"
              full
              size="lg"
              className="mt-6 md:hidden"
              beforeOpen={() => {
                menuButton.current?.focus();
                setMenuOpen(false);
              }}
            >
              {copy.header.cta}
            </BetaCta>
            <Link
              href="/support"
              onClick={() => setMenuOpen(false)}
              className="mt-5 text-center text-sm text-ink-500 transition-colors hover:text-ink-200 md:hidden"
            >
              Support
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
