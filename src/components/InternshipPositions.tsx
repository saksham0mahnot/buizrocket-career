import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  GraduationCap,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { INTERNSHIP_POSITIONS } from '@/data/internships';
import type { InternshipId, InternshipPosition } from '@/types';

interface InternshipPositionsProps {
  selectedPositionId: InternshipId | '';
  onSelectPosition: (positionId: InternshipId) => void;
}

const CATEGORIES: Array<'All' | InternshipPosition['category']> = [
  'All',
  'Engineering',
  'Mobile',
  'Quality',
  'Design',
  'Operations',
];

function RoleIcon({ name, color }: { name: InternshipPosition['iconName']; color: string }) {
  const props = { className: 'h-6 w-6', style: { color }, 'aria-hidden': true as const };
  switch (name) {
    case 'code':
      return <Code2 {...props} />;
    case 'smartphone':
      return <Smartphone {...props} />;
    case 'shield-check':
      return <ShieldCheck {...props} />;
    case 'palette':
      return <Palette {...props} />;
    case 'briefcase':
      return <Briefcase {...props} />;
  }
}

export const InternshipPositions: React.FC<InternshipPositionsProps> = ({
  selectedPositionId,
  onSelectPosition,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | InternshipPosition['category']>(
    'All'
  );

  const visiblePositions =
    activeCategory === 'All'
      ? INTERNSHIP_POSITIONS
      : INTERNSHIP_POSITIONS.filter((role) => role.category === activeCategory);

  return (
    <section
      id="positions"
      aria-labelledby="positions-heading"
      className="relative bg-white py-20 sm:py-24 border-y border-[#071512]/8"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#1A7A3C]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Internship Opportunities
          </span>
          <h2
            id="positions-heading"
            className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.025em] text-[#071512]"
          >
            Five Hands-On Roles.{' '}
            <span className="text-[#1A7A3C]">Real Product Exposure.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#4B5563]">
            Review the responsibilities, helpful knowledge, and learning outcomes for each role.
            Select the position that matches your interests to jump straight into interview
            booking.
          </p>
        </div>

        {/* Filter Pills */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter internship positions by track"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const count =
              category === 'All'
                ? INTERNSHIP_POSITIONS.length
                : INTERNSHIP_POSITIONS.filter((p) => p.category === category).length;

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1A7A3C] text-white shadow-sm shadow-[#1A7A3C]/25'
                    : 'bg-[#F6F3EC] text-[#071512]/75 hover:bg-[#EAE3D7] hover:text-[#071512]'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold leading-none ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#071512]/8 text-[#071512]/65'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Role Cards Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visiblePositions.map((role, index) => {
            const isSelected = selectedPositionId === role.id;
            const isSpanFullOnDesktop =
              visiblePositions.length === 5 && index === visiblePositions.length - 1;

            return (
              <article
                key={role.id}
                className={`group flex flex-col justify-between rounded-3xl border bg-[#FCFBF8] p-6 sm:p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#071512]/6 ${
                  isSelected
                    ? 'border-[#1A7A3C] ring-2 ring-[#1A7A3C]/20 bg-white'
                    : 'border-[#071512]/10 hover:border-[#1A7A3C]/40'
                } ${isSpanFullOnDesktop ? 'lg:col-span-2' : ''}`}
              >
                <div>
                  {/* Card Top */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border ${role.accentBg} ${role.accentBorder}`}
                      >
                        <RoleIcon name={role.iconName} color={role.accentColor} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#071512]/6 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#071512]/70">
                            {role.category}
                          </span>
                          <span className="rounded-full bg-[#1A7A3C]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1A7A3C]">
                            {role.mode} &bull; {role.duration}
                          </span>
                        </div>
                        <h3 className="mt-2 text-xl sm:text-2xl font-black tracking-tight text-[#071512]">
                          {role.title}
                        </h3>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1A7A3C] px-3 py-1 text-xs font-bold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Selected
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-[15px] leading-relaxed text-[#374151]">{role.summary}</p>

                  {/* Body Content (2 columns on the wide 5th card for visual balance) */}
                  <div
                    className={`mt-6 grid gap-6 ${
                      isSpanFullOnDesktop ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {/* Responsibilities */}
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#071512]/60">
                        Key Responsibilities
                      </h4>
                      <ul className="mt-3 space-y-2">
                        {role.responsibilities.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-snug text-[#2A3038]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#1A7A3C]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-5">
                      {/* Preferred Knowledge */}
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#071512]/60">
                          Useful Skills &amp; Knowledge
                        </h4>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {role.preferredKnowledge.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-[#071512]/10 bg-white px-2.5 py-1 text-xs font-semibold text-[#071512]/85"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* What You'll Learn */}
                      <div className="rounded-2xl border border-[#1A7A3C]/15 bg-[#1A7A3C]/[0.04] p-4">
                        <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[#1A7A3C]">
                          <GraduationCap className="h-4 w-4" aria-hidden="true" />
                          What You Can Expect to Learn
                        </h4>
                        <ul className="mt-2.5 space-y-1.5">
                          {role.whatYouWillLearn.map((point) => (
                            <li
                              key={point}
                              className="flex items-start gap-2 text-[13.5px] leading-snug text-[#1F2937]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2DBA5A]"
                              />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer CTA */}
                <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#071512]/8 pt-5">
                  <p className="text-xs font-medium text-[#4B5563]">
                    30-minute remote interview &bull; Dec 28–30, 2026
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectPosition(role.id)}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B3A1E] text-white hover:bg-[#146330]'
                        : 'bg-[#1A7A3C] text-white shadow-sm shadow-[#1A7A3C]/20 hover:bg-[#146330] group-hover:shadow-md'
                    }`}
                  >
                    {isSelected ? 'Selected — Book Interview Slot' : 'Apply / Select This Position'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
