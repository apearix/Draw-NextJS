'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronRight, ArrowUpRight, Sun } from 'lucide-react';

interface PageHeaderProps {
  badge?: string;
  title: string;
  subtitle: string;
  breadcrumbs?: { label: string; href: string }[];
  cta?: { label: string; href: string };
  statusPill?: string;
}

export function PageHeader({
  badge,
  title,
  subtitle,
  breadcrumbs,
  cta,
  statusPill,
}: PageHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);

  // Zero-rerender pointer spotlight tracking via CSS custom properties
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = headerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  const jsonLdBreadcrumb = breadcrumbs
    ? {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.apearix.com' },
        ...breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 2,
          name: crumb.label,
          item: `https://www.apearix.com${crumb.href}`,
        })),
      ],
    }
    : null;

  return (
    <header
      ref={headerRef}
      onMouseMove={handleMouseMove}
      className="group/header relative overflow-x-clip border-b border-border bg-linear-to-br from-white via-white to-primary-light/60 pt-24 pb-10 sm:pt-28 sm:pb-16 lg:pb-20"
    >
      {jsonLdBreadcrumb && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
        />
      )}

      {/* Base Subtle Dotted Matrix Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-size-[16px_16px] mask-[radial-gradient(ellipse_75%_65%_at_50%_25%,#000_45%,transparent_100%)] opacity-55"
      />

      {/* Interactive Cursor-Following Purple Matrix Highlight (Desktop Hover) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/header:opacity-100 bg-[radial-gradient(#6D28F5_1.2px,transparent_1.2px)] bg-size-[16px_16px]"
        style={{
          WebkitMaskImage:
            'radial-gradient(240px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), #000 0%, transparent 100%)',
          maskImage:
            'radial-gradient(240px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), #000 0%, transparent 100%)',
        }}
      />

      {/* Ambient Top-Right Architectural Glow & Geometric Rings (Balances empty right side) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 hidden lg:block h-105 w-105 rounded-full bg-[radial-gradient(closest-side,rgba(109,40,245,0.08),transparent)]"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        fill="none"
        className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 hidden lg:block h-80 w-80 text-primary/[0.07] transition-transform duration-700 ease-out group-hover/header:scale-105"
      >
        <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="140" stroke="currentColor" strokeWidth="1" />
        <circle cx="200" cy="200" r="90" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
        <path d="M200 10V390M10 200H390" stroke="currentColor" strokeWidth="0.75" />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 xl:px-0">
        {/* Main Split Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-3">
            {badge && (
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-xs border border-border-accent/80 text-xs font-semibold tracking-wider uppercase text-heading shadow-2xs transition-colors duration-300 hover:border-primary/40">
                <Sun className="h-3.5 w-3.5 text-primary animate-spin [animation-duration:20s]" />
                <span>{badge}</span>
              </span>
            )}

            <h1 className="pb-1 text-[2.35rem] sm:text-5xl md:text-6xl lg:text-[3.85rem] bg-linear-to-r from-heading via-primary to-[#7e4caf] bg-clip-text text-transparent text-balance">
              {title}
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-body leading-relaxed">
              {subtitle}
            </p>

            {breadcrumbs && (
              <nav aria-label="Breadcrumb" className="pt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                <Link
                  href="/"
                  className="rounded-md px-2 py-1 -ml-2 transition-colors hover:bg-primary-light hover:text-primary"
                >
                  Home
                </Link>
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <span key={crumb.href} className="flex items-center gap-1.5">
                      <ChevronRight className="w-3.5 h-3.5 text-muted/50" />
                      {isLast ? (
                        <span
                          className="rounded-md bg-surface-alt border border-border/80 px-2.5 py-1 font-semibold text-heading"
                          aria-current="page"
                        >
                          {crumb.label}
                        </span>
                      ) : (
                        <Link
                          href={crumb.href}
                          className="rounded-md px-2 py-1 transition-colors hover:bg-primary-light hover:text-primary"
                        >
                          {crumb.label}
                        </Link>
                      )}
                    </span>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Right Column (CTA + Optional Live Status Pill) */}
          {(cta || statusPill) && (
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-3 relative">
              {statusPill && (
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/80 backdrop-blur-xs px-3.5 py-1.5 text-xs font-medium text-body shadow-2xs">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <span>{statusPill}</span>
                </div>
              )}

              {cta && (
                <Link
                  href={cta.href}
                  className="group/cta inline-flex items-center gap-2.5 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-semibold text-heading shadow-xs transition-[border-color,color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary hover:shadow-md hover:shadow-primary/10"
                >
                  <span>{cta.label}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-light text-primary transition-colors duration-200 group-hover/cta:bg-primary group-hover/cta:text-white">
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                  </span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}