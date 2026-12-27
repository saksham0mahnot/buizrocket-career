import React from 'react';
import {
  Award,
  Briefcase,
  CalendarCheck,
  Compass,
  FileBadge2,
  FolderGit2,
  Lightbulb,
  Rocket,
  Sparkles,
  Users,
} from 'lucide-react';

const BENEFITS = [
  {
    icon: Rocket,
    title: 'Real-World Project Exposure',
    description:
      'Work on practical tasks and product features connected to actual business needs instead of isolated practice exercises.',
  },
  {
    icon: Compass,
    title: 'Startup Environment Experience',
    description:
      'Understand how a growing startup operates, iterates, communicates, and ships work across fast-moving priorities.',
  },
  {
    icon: Users,
    title: 'Cross-Functional Collaboration',
    description:
      'Collaborate across engineering, mobile, QA, design, and operations teams to see how ideas move from concept to execution.',
  },
  {
    icon: Lightbulb,
    title: 'Hands-On Problem-Solving',
    description:
      'Build confidence tackling real challenges, researching practical solutions, and strengthening your professional judgment.',
  },
  {
    icon: CalendarCheck,
    title: 'Planning & Deliverables',
    description:
      'Gain direct exposure to task planning, timelines, deadlines, accountability, and structured team updates.',
  },
  {
    icon: Sparkles,
    title: 'Mentorship & Guidance',
    description:
      'Receive mentorship, feedback, and direction from team members wherever available throughout your internship cycle.',
  },
  {
    icon: FolderGit2,
    title: 'Portfolio-Building Opportunities',
    description:
      'Develop demonstrable work and strengthen your professional portfolio through relevant project contributions.',
  },
  {
    icon: Award,
    title: 'Performance-Based Recognition',
    description:
      'Consistent effort, ownership, and quality work are recognised through team appreciation and goodies subject to availability.',
  },
  {
    icon: FileBadge2,
    title: 'Letter of Recommendation',
    description:
      'A Letter of Recommendation may be provided upon successful completion, subject to satisfactory performance and contribution.',
  },
  {
    icon: Briefcase,
    title: 'Future Paid Opportunities',
    description:
      'Strong contributors may be considered for future paid opportunities, subject to separate agreement and without any guarantee.',
  },
];

export const BenefitsSection: React.FC = () => {
  return (
    <section
      id="benefits"
      aria-labelledby="benefits-heading"
      className="relative overflow-hidden bg-[#00050B] py-20 sm:py-24 text-white"
    >
      {/* Subtle emerald atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[380px] w-[760px] rounded-full bg-radial from-[#1A7A3C]/30 via-[#0B3A1E]/10 to-transparent blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#3ECF6F]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Learning &amp; Professional Benefits
          </span>
          <h2
            id="benefits-heading"
            className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.025em] text-white"
          >
            Designed for Growth,{' '}
            <span className="text-[#3ECF6F]">Not Just a Title.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-white/70">
            Every internship track is focused on practical skill-building, clear feedback, and
            real-world experience you can carry forward into your career.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BENEFITS.map((benefit, idx) => {
            const Icon = benefit.icon;
            const spanClass = idx === BENEFITS.length - 1 ? 'sm:col-span-2 lg:col-span-3' : '';
            const isFinalWide = idx === BENEFITS.length - 1;

            return (
              <div
                key={benefit.title}
                className={`group rounded-2xl border border-white/10 bg-[#0B141A]/90 p-6 transition-all duration-300 hover:border-[#3ECF6F]/45 hover:bg-[#0E1E19] hover:-translate-y-0.5 ${spanClass} ${
                  isFinalWide
                    ? 'flex flex-col sm:flex-row sm:items-center gap-4 bg-gradient-to-r from-[#0B2918]/90 via-[#0C1D19]/90 to-[#0B141A]/90 border-[#3ECF6F]/25'
                    : ''
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3ECF6F]/12 text-[#3ECF6F] ring-1 ring-[#3ECF6F]/25 transition-colors group-hover:bg-[#3ECF6F]/20">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className={isFinalWide ? '' : 'mt-4'}>
                  <h3 className="text-base font-extrabold text-white">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/68">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
