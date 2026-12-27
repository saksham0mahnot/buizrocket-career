import React from 'react';
import { ExternalLink, Mail, Shield } from 'lucide-react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenPrivacy: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacy, onNavigateSection }) => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#00050B] text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo variant="dark" />
            <p className="max-w-sm text-sm leading-relaxed text-white/65">
              Hands-on remote internship opportunities built around practical startup projects,
              cross-functional collaboration, and clear expectations.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={SITE_CONFIG.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BuizRocket on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white/75 transition-colors hover:border-[#3ECF6F]/50 hover:bg-[#1A7A3C] hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.78a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z" />
                </svg>
              </a>
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BuizRocket on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white/75 transition-colors hover:border-[#3ECF6F]/50 hover:bg-[#1A7A3C] hover:text-white"
              >
                <svg
                  className="h-4 w-4 stroke-current fill-none stroke-2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Portal Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#3ECF6F]">
              Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
              {[
                { id: 'home', label: 'Home' },
                { id: 'positions', label: 'Internship Positions' },
                { id: 'experience', label: 'Internship Experience' },
                { id: 'benefits', label: 'Benefits' },
                { id: 'booking', label: 'Interview Booking' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateSection(link.id)}
                    className="transition-colors hover:text-[#3ECF6F] cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Links & Contact */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#3ECF6F]">
              Company &amp; Recruitment
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li>
                <a
                  href={SITE_CONFIG.mainWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-[#3ECF6F]"
                >
                  <span>Main Website: buizrocket.com</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                {SITE_CONFIG.isRecruitmentEmailConfigured ? (
                  <a
                    href={`mailto:${SITE_CONFIG.recruitmentEmail}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#3ECF6F]"
                  >
                    <Mail className="h-4 w-4 text-[#3ECF6F] shrink-0" aria-hidden="true" />
                    <span className="break-all">{SITE_CONFIG.recruitmentEmail}</span>
                  </a>
                ) : (
                  <div className="inline-flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      [CONFIGURE OFFICIAL RECRUITMENT EMAIL] — Set{' '}
                      <code className="font-mono font-bold">VITE_RECRUITMENT_EMAIL</code> in your
                      environment configuration.
                    </span>
                  </div>
                )}
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="inline-flex items-center gap-2 transition-colors hover:text-[#3ECF6F] cursor-pointer"
                >
                  <Shield className="h-4 w-4 text-[#3ECF6F] shrink-0" aria-hidden="true" />
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-[#1A7A3C] py-3.5 text-center text-xs font-semibold text-white">
        &copy; {year} {SITE_CONFIG.companyLegalName}. All rights reserved. &bull;{' '}
        <span className="text-white/90">{SITE_CONFIG.tagline}</span>
      </div>
    </footer>
  );
};
