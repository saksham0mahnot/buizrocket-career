import React, { useCallback, useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { InternshipPositions } from '@/components/InternshipPositions';
import { InternshipExperience } from '@/components/InternshipExperience';
import { BenefitsSection } from '@/components/BenefitsSection';
import { InterviewBooking } from '@/components/InterviewBooking';
import { PrivacyPolicyPage } from '@/components/PrivacyPolicyPage';
import { Footer } from '@/components/Footer';
import type { InternshipId } from '@/types';

const SECTION_IDS = ['home', 'positions', 'experience', 'benefits', 'booking'] as const;

function getRouteFromLocation(): 'home' | 'privacy' {
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.replace(/^#/, '');
  if (path === '/privacy' || hash === 'privacy') {
    return 'privacy';
  }
  return 'home';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<'home' | 'privacy'>(() => getRouteFromLocation());
  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedPositionId, setSelectedPositionId] = useState<InternshipId | ''>('');

  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Track active navigation link while scrolling
  useEffect(() => {
    if (route !== 'home') return;

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [route]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      if (route !== 'home') {
        window.history.pushState({}, '', '/');
        setRoute('home');
        window.setTimeout(() => {
          const target = document.getElementById(sectionId);
          target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setActiveSection(sectionId);
        }, 80);
        return;
      }

      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(sectionId);
      }
    },
    [route]
  );

  const handleSelectPosition = useCallback(
    (positionId: InternshipId) => {
      setSelectedPositionId(positionId);
      scrollToSection('booking');
    },
    [scrollToSection]
  );

  const handleOpenPrivacy = useCallback(() => {
    window.history.pushState({}, '', '/privacy');
    setRoute('privacy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoHome = useCallback(() => {
    if (route !== 'home') {
      window.history.pushState({}, '', '/');
      setRoute('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveSection('home');
  }, [route]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F3EC] text-[#071512]">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-[#1A7A3C] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Header
        activeSection={route === 'home' ? activeSection : ''}
        onNavigateSection={scrollToSection}
        onGoHome={handleGoHome}
      />

      {route === 'privacy' ? (
        <div id="main-content" className="flex-1">
          <PrivacyPolicyPage onBack={handleGoHome} />
        </div>
      ) : (
        <main id="main-content" className="flex-1">
          <HeroSection
            onExplorePositions={() => scrollToSection('positions')}
            onScheduleInterview={() => scrollToSection('booking')}
            onSelectPosition={handleSelectPosition}
          />

          <InternshipPositions
            selectedPositionId={selectedPositionId}
            onSelectPosition={handleSelectPosition}
          />

          <InternshipExperience />

          <BenefitsSection />

          <InterviewBooking
            selectedPositionId={selectedPositionId}
            onPositionChange={setSelectedPositionId}
            onOpenPrivacy={handleOpenPrivacy}
          />
        </main>
      )}

      <Footer onOpenPrivacy={handleOpenPrivacy} onNavigateSection={scrollToSection} />
    </div>
  );
};

export default App;
