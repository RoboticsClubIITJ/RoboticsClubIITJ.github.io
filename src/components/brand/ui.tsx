'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { GEAR, gearPath } from '@/lib/logo';
import { cn } from '@/lib/utils';
import { LogoPart } from './Logo';

export type Ground = 'paper' | 'ink' | 'visor' | 'eye';

const GEAR_ICON = gearPath(GEAR.teeth, 0, 0, GEAR.rest);

/** The logo's 8-tooth gear as a plain shape, coloured by `currentColor`. */
export function GearShape({ className }: { className?: string }) {
  return (
    <svg viewBox="-27.1 -27.1 54.2 54.2" aria-hidden="true" className={className}>
      <path d={GEAR_ICON} fill="currentColor" />
    </svg>
  );
}

/** A gear biting the edge of its parent. Only for things you can click. */
export function Joint({ size, className, style, children }: { size: number; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <span className={cn('joint', className)} style={{ width: size, height: size, ...style }}>
      <GearShape />
      <span className="hub">{children}</span>
    </span>
  );
}

/**
 * A full-width band in one of the four moods. `rack` cuts gear teeth into its top edge. `gear` parks
 * a background gear across its bottom edge, where <Machine> paints it in both sections' colours.
 */
export function Section({
  ground = 'paper', rack = true, gear, className, children, ...rest
}: { ground?: Ground; rack?: boolean; gear?: { teeth: number; at: 'left' | 'right' }; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  return (
    <section data-ground={ground} className={cn('relative px-6 py-20 sm:px-8 md:py-32', rack && 'rack', className)} {...rest}>
      {gear && (
        <span
          data-gear={gear.teeth}
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute bottom-0 size-28 translate-y-1/2 md:size-48',
            gear.at === 'left' ? 'left-[8%]' : 'right-[14%]',
          )}
        />
      )}
      <div className="relative z-[2] mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

/** Cuts its content into view from left to right the first time it is seen. */
export function Reveal({ index = 0, className, children }: { index?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.firstElementChild?.classList.add('is-in');
      io.disconnect();
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      <div className="reveal h-full" style={{ '--k': index } as React.CSSProperties}>{children}</div>
    </div>
  );
}

type ButtonProps = { href: string; icon?: React.ReactNode; variant?: 'solid' | 'line'; className?: string; children: React.ReactNode };

export function SlabButton({ href, icon, variant = 'solid', className, children }: ButtonProps) {
  const cls = cn('btn', variant === 'solid' ? 'btn-solid' : 'btn-line', className);
  const content = (
    <>
      {children}
      {variant === 'solid' && (
        <Joint size={62} className="-right-4 top-1/2 -translate-y-1/2">{icon}</Joint>
      )}
    </>
  );
  return href.startsWith('http') ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{content}</a>
  ) : (
    <Link href={href} className={cls}>{content}</Link>
  );
}

/** Top band of every inner page: the title on the left, an enlarged piece of the logo on the right. */
export function PageHeader({
  ground, eyebrow, title, part, gear, children,
}: { ground: Ground; eyebrow: string; title: React.ReactNode; part: React.ComponentProps<typeof LogoPart>['part']; gear?: { teeth: number; at: 'left' | 'right' }; children?: React.ReactNode }) {
  return (
    <Section ground={ground} rack={false} gear={gear} className="pt-28 md:pt-40">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
        <div className="lg:order-1">
          <p className="mb-4 font-bold">{eyebrow}</p>
          <h1 className="display text-[clamp(2.75rem,7.5vw,5.75rem)]">{title}</h1>
          <div className="teeth my-8" />
          <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-[var(--soft)]">{children}</div>
        </div>
        <LogoPart part={part} className="order-first h-32 max-w-full justify-self-start sm:h-44 lg:order-2 lg:h-auto lg:w-full" />
      </div>
    </Section>
  );
}

/** Heading of a section inside a page. */
export function SectionHeading({ eyebrow, children, className }: { eyebrow?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-12', className)}>
      {eyebrow && <p className="mb-3 font-bold">{eyebrow}</p>}
      <h2 className="display text-[clamp(2.1rem,5vw,3.75rem)]">{children}</h2>
    </div>
  );
}
