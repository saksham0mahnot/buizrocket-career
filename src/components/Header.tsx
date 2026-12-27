import React, { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'positions', label: 'Internship Positions', href: '#positions' },
  { id: 'experience', label: 'Internship Experience', href: '#experience' },
  { id: 'benefits', label: 'Benefits', href: '#benefits' },
  { id: 'booking', label: 'Interview Booking', href: '#booking' },
];

interface HeaderProps {
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onNavigateSection,
  onGoHome,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    if (mobileMenuOpen) {
      document.addEventListener('keydown', onKeyDown);
      return () => document.removeEventListener('keydown', onKeyDown);
    }
  }, [mobileMenuOpen]);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#F6F3EC]/95 backdrop-blur-md border-b border-[#071512]/10 shadow-xs py-2.5'
          : 'bg-[#F6F3EC]/80 backdrop-blur-sm border-b border-transparent py-3.5 sm:py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            onGoHome();
          }}
          className="shrink-0 rounded-xl focus-visible:outline-[#1A7A3C]"
          aria-label="BuizRocket Careers Home"
        >
          <BrandLogo compact={scrolled} />
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-0.5 2xl:gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`relative rounded-lg px-2.5 2xl:px-3 py-2 text-[13px] 2xl:text-[13.5px] font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[#1A7A3C] bg-[#1A7A3C]/8'
                    : 'text-[#071512]/75 hover:text-[#1A7A3C] hover:bg-[#071512]/4'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <a
            href="#booking"
            onClick={(e) => handleLinkClick(e, 'booking')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#071512]/18 bg-white/80 px-3.5 2xl:px-4 py-2.5 text-[12.5px] 2xl:text-[13px] font-bold text-[#071512] transition-all hover:border-[#1A7A3C]/40 hover:bg-white hover:text-[#1A7A3C] whitespace-nowrap"
          >
            Schedule Interview
          </a>
          <a
            href="#positions"
            onClick={(e) => handleLinkClick(e, 'positions')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A7A3C] px-3.5 2xl:px-4.5 py-2.5 text-[12.5px] 2xl:text-[13px] font-bold text-white shadow-sm shadow-[#1A7A3C]/25 transition-all hover:bg-[#146330] hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#1A7A3C]/30 whitespace-nowrap"
          >
            Explore Opportunities
            <span aria-hidden="true">&rarr;</span>
          </a>
        </div>

        {/* Tablet & Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#071512]/12 bg-white/90 text-[#071512] transition-colors hover:bg-white hover:text-[#1A7A3C] cursor-pointer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? (
            <span aria-hidden="true" className="text-xl leading-none font-bold">&times;</span>
          ) : (
            <span aria-hidden="true" className="flex flex-col gap-1.5 w-5">
              <span className="block h-0.5 w-full rounded-full bg-current" />
              <span className="block h-0.5 w-full rounded-full bg-current" />
              <span className="block h-0.5 w-full rounded-full bg-current" />
            </span>
          )}
        </button>
      </div>

      {/* Mobile / Compact Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="xl:hidden mx-4 sm:mx-6 mt-3 rounded-2xl border border-[#071512]/10 bg-white/98 backdrop-blur-xl p-4 shadow-xl shadow-[#071512]/8 animate-fade-up"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#1A7A3C] text-white'
                      : 'text-[#071512]/85 hover:bg-[#F6F3EC] hover:text-[#1A7A3C]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-[#071512]/10 pt-4">
            <a
              href="#positions"
              onClick={(e) => handleLinkClick(e, 'positions')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A7A3C] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#146330]"
            >
              Explore Opportunities
              <span aria-hidden="true">&rarr;</span>
            </a>
            <a
              href="#booking"
              onClick={(e) => handleLinkClick(e, 'booking')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#071512]/15 bg-[#F6F3EC] px-4 py-3 text-sm font-bold text-[#071512] hover:border-[#1A7A3C]/40"
            >
              Schedule Interview
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
