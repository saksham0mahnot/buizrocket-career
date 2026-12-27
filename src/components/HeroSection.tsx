import React from 'react';
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  CalendarDays,
  Clock,
  Globe,
  Layers,
  Sparkles,
} from 'lucide-react';
import { INTERNSHIP_POSITIONS } from '@/data/internships';
import { INTERVIEW_DATES } from '@/utils/schedule';
import type { InternshipId } from '@/types';

interface HeroSectionProps {
  onExplorePositions: () => void;
  onScheduleInterview: () => void;
  onSelectPosition: (positionId: InternshipId) => void;
}

const HIGHLIGHTS = [
  {
    icon: Briefcase,
    label: '5 Internship Opportunities',
    sub: 'Across tech, QA, design & ops',
  },
  {
    icon: Globe,
    label: 'Fully Remote',
    sub: 'Work from anywhere in India',
  },
  {
    icon: Clock,
    label: 'Minimum 4-Week Commitment',
    sub: 'Extendable in 4-week cycles',
  },
  {
    icon: Layers,
    label: 'Practical Project Experience',
    sub: 'Real startup deliverables',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplorePositions,
  onScheduleInterview,
  onSelectPosition,
}) => {
  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[#F6F3EC] bg-subtle-grid pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      {/* Subtle ambient brand gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-[-10%] h-[460px] w-[460px] rounded-full bg-radial from-[#3ECF6F]/25 via-[#2DBA5A]/8 to-transparent blur-3xl animate-soft-pulse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-[-8%] h-[360px] w-[360px] rounded-full bg-radial from-[#1A7A3C]/12 via-transparent to-transparent blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1A7A3C]/20 bg-white/90 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[#1A7A3C] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#2DBA5A]" aria-hidden="true" />
              BuizRocket Careers &bull; Internship Cohort
            </div>

            <h1
              id="hero-heading"
              className="mt-6 text-4xl sm:text-5xl lg:text-[54px] font-black leading-[1.08] tracking-[-0.03em] text-[#071512]"
            >
              Build Your Skills.{' '}
              <span className="bg-gradient-to-r from-[#1A7A3C] via-[#1D8F46] to-[#2DBA5A] bg-clip-text text-transparent">
                Create Real Impact.
              </span>{' '}
              Grow With BuizRocket.
            </h1>

            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#374151]">
              Start your professional journey with BuizRocket through hands-on internship
              opportunities, real-world projects, collaborative learning and exposure to startup
              operations.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={onExplorePositions}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A7A3C] px-7 py-4 text-[15px] font-bold text-white shadow-lg shadow-[#1A7A3C]/25 transition-all hover:bg-[#146330] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#1A7A3C]/30 cursor-pointer"
              >
                Explore Internship Positions
                <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onScheduleInterview}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#071512]/18 bg-white px-7 py-4 text-[15px] font-bold text-[#071512] shadow-xs transition-all hover:border-[#1A7A3C]/50 hover:text-[#1A7A3C] hover:-translate-y-0.5 cursor-pointer"
              >
                <CalendarDays className="h-4.5 w-4.5 text-[#1A7A3C]" aria-hidden="true" />
                Schedule Your Interview
              </button>
            </div>

            {/* 4 Key Highlights */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#071512]/8 bg-white/85 p-4 backdrop-blur-sm shadow-xs transition-all hover:border-[#1A7A3C]/25 hover:bg-white"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1A7A3C]/10 text-[#1A7A3C]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#071512]">{item.label}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#4B5563]">{item.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Overview Card */}
          <div className="lg:col-span-5 animate-fade-up" style={{ animationDelay: '100ms' }}>
            <div className="relative overflow-hidden rounded-3xl border border-[#0F4D26]/30 bg-gradient-to-br from-[#00050B] via-[#072116] to-[#0B3A1E] p-6 sm:p-8 text-white shadow-2xl shadow-[#071512]/25">
              {/* Decorative corner glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#3ECF6F]/20 blur-3xl"
              />

              <div className="relative">
                {/* Official emblem header */}
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-2xl ring-1 ring-white/20 bg-[#05351F] shrink-0">
                      <img
                        src="/buizrocket-emblem.png"
                        alt="BuizRocket green B-rocket emblem"
                        width={48}
                        height={48}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#3ECF6F]">
                        Open Tracks
                      </p>
                      <h2 className="text-lg font-extrabold text-white">
                        Choose Your Role
                      </h2>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3ECF6F]/15 px-3 py-1 text-[11px] font-bold text-[#9BF0B8] ring-1 ring-[#3ECF6F]/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3ECF6F]" />
                    Remote
                  </span>
                </div>

                {/* Quick Role Links */}
                <div className="mt-5 space-y-2.5">
                  {INTERNSHIP_POSITIONS.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => onSelectPosition(role.id)}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/5 px-4 py-3 text-left transition-all hover:border-[#3ECF6F]/45 hover:bg-white/10 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white group-hover:text-[#9BF0B8] transition-colors">
                          {role.title}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-white/60">
                          {role.category} &bull; {role.duration}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#3ECF6F]" />
                    </button>
                  ))}
                </div>

                {/* Interview Window Summary */}
                <div className="mt-6 rounded-2xl border border-[#3ECF6F]/25 bg-black/30 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3ECF6F]">
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    Interview Dates &bull; 30-Min Google Meet
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {INTERVIEW_DATES.map((d) => (
                      <div
                        key={d.date}
                        className="rounded-xl border border-white/10 bg-white/6 px-2.5 py-2 text-center"
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                          {d.shortDay}
                        </p>
                        <p className="text-base font-black text-white">{d.dayNumber} Dec</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2.5 text-center text-[11.5px] font-medium text-white/70">
                    10:30 AM – 8:00 PM IST (Asia/Kolkata) &bull; Live slot availability
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
