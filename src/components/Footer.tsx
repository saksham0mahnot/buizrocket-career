import React from 'react';
import { ArrowUp, Mail, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '@/config/siteConfig';
import {
  FooterDesignerIllustration,
  FooterFeaturesIllustration,
} from './FooterIllustrations';

interface FooterProps {
  onOpenPrivacy: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const FooterLink: React.FC<{
  title: string;
  active?: boolean;
  onClick?: () => void;
  href?: string;
}> = ({ title, active = false, onClick, href }) => {
  const content = (
    <>
      <span
        className={`absolute right-full mr-2.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] font-bold inline-block text-[#1a7a3c] ${
          active
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 -translate-x-4 group-hover:translate-x-0 group-hover:opacity-100'
        }`}
        aria-hidden="true"
      >
        [
      </span>
      <span
        className={`relative z-10 transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none ${
          active
            ? 'text-[#00050B] font-bold'
            : 'text-[#00050B]/70 group-hover:text-[#00050B]'
        }`}
      >
        {title}
      </span>
      <span
        className={`absolute left-full ml-2.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] font-bold inline-block text-[#1a7a3c] ${
          active
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 translate-x-4 group-hover:translate-x-0 group-hover:opacity-100'
        }`}
        aria-hidden="true"
      >
        ]
      </span>
    </>
  );

  const className =
    'relative group cursor-pointer inline-flex items-center justify-center mx-auto no-underline text-[24px] sm:text-[32px] lg:text-[36px] mb-2 leading-tight tracking-tight font-light w-max bg-transparent border-0 outline-none';

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
};

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacy, onNavigateSection }) => {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative w-full bg-[#1a7a3c]">
      {/* Main cream section with rounded bottom corners */}
      <div className="relative w-full bg-[#F0EBE3] rounded-b-[40px] sm:rounded-b-[60px] lg:rounded-b-[80px] shadow-2xl flex flex-col justify-end overflow-hidden pt-20 pb-12 z-20">
        <div className="relative w-full max-w-7xl mx-auto px-4 z-10 flex flex-col items-center flex-grow">
          {/* Central Box */}
          <div className="relative w-full max-w-[650px] lg:max-w-[680px] xl:max-w-[750px] bg-[#F0EBE3] z-20 flex flex-col items-center pt-14 pb-10 px-6 sm:px-10 shadow-[0_20px_50px_rgba(0,5,11,0.08)] rounded-2xl border border-[#00050B]/6">
            {/* Back to Top button */}
            <button
              type="button"
              onClick={scrollToTop}
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full px-4 py-2.5 flex items-center gap-1.5 text-[#00050B] hover:text-[#1a7a3c] transition-colors z-30 text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              title="Back to Top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {/* Primary Navigation Links */}
            <div className="flex flex-col items-center w-full space-y-1 mb-8">
              <FooterLink title="Home" active onClick={() => onNavigateSection('home')} />
              <FooterLink
                title="Internship Positions"
                onClick={() => onNavigateSection('positions')}
              />
              <FooterLink
                title="Internship Experience"
                onClick={() => onNavigateSection('experience')}
              />
              <FooterLink title="Benefits" onClick={() => onNavigateSection('benefits')} />
              <FooterLink
                title="Interview Booking"
                onClick={() => onNavigateSection('booking')}
              />
              <FooterLink title="Main Website" href={SITE_CONFIG.mainWebsiteUrl} />
            </div>

            {/* Secondary Links Row */}
            <div className="w-full pt-6 border-t border-[#00050B]/15 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-[#00050B]/80 mb-6">
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="hover:text-[#1a7a3c] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">&bull;</span>
              <a
                href={SITE_CONFIG.mainWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1a7a3c] transition-colors"
              >
                buizrocket.com
              </a>
              <span aria-hidden="true">&bull;</span>
              <button
                type="button"
                onClick={() => onNavigateSection('booking')}
                className="hover:text-[#1a7a3c] transition-colors font-bold text-[#1a7a3c] cursor-pointer"
              >
                Schedule Interview
              </button>
            </div>

            {/* Address & Connect With Us */}
            <div className="w-full pt-5 border-t border-[#00050B]/10 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#00050B]/80">
              <div className="flex flex-col gap-1 items-center sm:items-start text-center sm:text-left">
                <span className="font-bold text-[#00050B] uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1a7a3c]" aria-hidden="true" />
                  Head Office &amp; Address
                </span>
                <span>BuizRocket Inc., Tech Hub Tower 4</span>
                <span>Bengaluru, Karnataka 560103, India</span>
                {SITE_CONFIG.isRecruitmentEmailConfigured ? (
                  <a
                    href={`mailto:${SITE_CONFIG.recruitmentEmail}`}
                    className="flex items-center gap-1 mt-1 text-[#1a7a3c] font-semibold hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    {SITE_CONFIG.recruitmentEmail}
                  </a>
                ) : (
                  <span className="flex items-center gap-1 mt-1 text-amber-800 font-semibold">
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    [CONFIGURE OFFICIAL RECRUITMENT EMAIL]
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2.5 items-center sm:items-end justify-center">
                <span className="font-bold text-[#00050B] uppercase tracking-wider">
                  Connect With Us
                </span>
                <div className="flex items-center gap-3">
                  {/* Email */}
                  {SITE_CONFIG.isRecruitmentEmailConfigured && (
                    <a
                      href={`mailto:${SITE_CONFIG.recruitmentEmail}`}
                      className="w-9 h-9 rounded-full bg-[#00050B] text-white flex items-center justify-center hover:bg-[#1a7a3c] transition-colors"
                      title={`Email (${SITE_CONFIG.recruitmentEmail})`}
                      aria-label="Email BuizRocket"
                    >
                      <Mail className="w-4 h-4" />
                    </a>
                  )}

                  {/* LinkedIn */}
                  <a
                    href={SITE_CONFIG.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#00050B] text-white flex items-center justify-center hover:bg-[#1a7a3c] transition-colors"
                    title="BuizRocket on LinkedIn"
                    aria-label="BuizRocket on LinkedIn"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.78a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z" />
                    </svg>
                  </a>

                  {/* Instagram */}
                  <a
                    href={SITE_CONFIG.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#00050B] text-white flex items-center justify-center hover:bg-[#1a7a3c] transition-colors"
                    title="BuizRocket on Instagram"
                    aria-label="BuizRocket on Instagram"
                  >
                    <svg
                      className="w-4 h-4 stroke-current fill-none stroke-2"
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
            </div>
          </div>

          <div className="w-full max-w-[650px] lg:max-w-[680px] xl:max-w-[750px] flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 z-20 px-4">
            <div className="text-xs text-[#00050B]/70 text-center sm:text-left font-medium">
              BuizRocket - Take Off With BuizRocket &copy; {year}
            </div>
            <div className="text-xs text-[#00050B] text-center font-bold">
              Designed &amp; Built with Precision
            </div>
          </div>
        </div>

        {/* Side Decorative Illustrations */}
        <div className="absolute bottom-4 left-2 sm:left-4 xl:left-[2%] 2xl:left-[3%] w-[15vw] max-w-[160px] xl:w-[20vw] xl:max-w-[240px] 2xl:max-w-[280px] pointer-events-none z-10 origin-bottom hidden lg:block">
          <FooterFeaturesIllustration primaryColor="#1a7a3c" className="w-full h-auto drop-shadow-sm" />
        </div>

        <div className="absolute bottom-4 right-2 sm:right-4 xl:right-[2%] 2xl:right-[3%] w-[18vw] max-w-[180px] xl:w-[22vw] xl:max-w-[260px] 2xl:max-w-[310px] pointer-events-none z-10 hidden lg:flex origin-bottom justify-end items-end">
          <FooterDesignerIllustration primaryColor="#1a7a3c" className="w-full h-auto drop-shadow-sm" />
        </div>
      </div>

      {/* Bottom Green Bar */}
      <div className="w-full bg-[#1a7a3c] py-4 text-center z-10 text-white text-xs font-semibold">
        &copy; {year} BuizRocket Technologies Inc. All Rights Reserved.
      </div>
    </footer>
  );
};
