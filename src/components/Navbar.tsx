'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { navLinks } from '@/lib/data';
import { Logo } from '@/components/brand/Logo';
import { GearShape } from '@/components/brand/ui';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-2 border-black bg-white text-black">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-end gap-2.5">
          <Logo className="h-10 w-auto" />
          <span className="heavy text-xl leading-none">IITJ</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const cls = 'rounded-l-[12px] rounded-r-none px-3.5 py-2 text-[0.9375rem] font-semibold transition-colors';
            return link.external ? (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={cn(cls, 'hover:bg-eye')}>
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={cn(cls, isActive(link.href) ? 'bg-black text-white' : 'hover:bg-eye')}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu button: the logo's gear, turning as it opens */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          className="relative grid size-13 place-items-center lg:hidden"
        >
          <GearShape className={cn('absolute inset-0 size-full transition-transform duration-500', mobileOpen && 'rotate-[135deg]')} />
          <span className="relative grid size-8 place-items-center rounded-full bg-white">
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </span>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav id="mobile-menu" className="flex h-[calc(100dvh-72px)] flex-col gap-1 overflow-y-auto bg-black px-4 py-6 text-white [--focus:#ffe600] lg:hidden">
          {navLinks.map((link) => {
            const cls = 'display rounded-l-[18px] rounded-r-none px-4 py-3 text-[1.75rem]';
            return link.external ? (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" onClick={() => setMobileOpen(false)} className={cls}>
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
                className={cn(cls, isActive(link.href) && 'heavy bg-white text-black')}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
