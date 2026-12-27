import React from 'react';
import {
  CalendarRange,
  CheckCircle2,
  Clock,
  Gift,
  Info,
  Laptop,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';

const JOURNEY_STEPS = [
  { step: '01', title: 'Review Roles', desc: 'Explore the 5 internship tracks and expectations.' },
  { step: '02', title: 'Select Position', desc: 'Pick the role that fits your skills and goals.' },
  { step: '03', title: 'Book a Slot', desc: 'Share your details and pick a 30-min IST slot.' },
  { step: '04', title: 'Join Google Meet', desc: 'Receive your calendar invite and interview link.' },
];

export const InternshipExperience: React.FC = () => {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative bg-[#F6F3EC] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#1A7A3C]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Internship Structure &amp; Conditions
          </span>
          <h2
            id="experience-heading"
            className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.025em] text-[#071512]"
          >
            Clear Expectations.{' '}
            <span className="text-[#1A7A3C]">Complete Transparency.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#4B5563]">
            Before booking your interview, please carefully review how the internship is structured,
            how we collaborate remotely, and our compensation disclosure.
          </p>
        </div>

        {/* Duration & Work Arrangement Cards */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Duration Card */}
          <div className="rounded-3xl border border-[#071512]/10 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1A7A3C]/10 text-[#1A7A3C]">
                <CalendarRange className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#1A7A3C]">
                  Duration
                </p>
                <h3 className="text-xl font-black text-[#071512]">4-Week Cycles</h3>
              </div>
            </div>

            <ul className="mt-6 space-y-4">
              <li className="flex items-start gap-3 text-[15px] text-[#2A3038]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1A7A3C]" aria-hidden="true" />
                <span>
                  <strong className="text-[#071512]">Minimum commitment: 4 weeks.</strong> Gives you
                  enough time to onboard, collaborate, and contribute to meaningful deliverables.
                </span>
              </li>
              <li className="flex items-start gap-3 text-[15px] text-[#2A3038]">
                <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-[#1A7A3C]" aria-hidden="true" />
                <span>
                  <strong className="text-[#071512]">Extendable in 4-week cycles.</strong> The
                  internship duration can be extended in additional 4-week cycles.
                </span>
              </li>
              <li className="flex items-start gap-3 text-[15px] text-[#2A3038]">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#1A7A3C]" aria-hidden="true" />
                <span>
                  Extensions depend on <strong className="text-[#071512]">mutual agreement</strong>,
                  performance, availability, and business requirements.
                </span>
              </li>
            </ul>
          </div>

          {/* Work Arrangement Card */}
          <div className="rounded-3xl border border-[#071512]/10 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1A7A3C]/10 text-[#1A7A3C]">
                <Laptop className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#1A7A3C]">
                  Work Arrangement
                </p>
                <h3 className="text-xl font-black text-[#071512]">Remote &amp; Task-Oriented</h3>
              </div>
            </div>

            <ul className="mt-6 space-y-3.5">
              <li className="flex items-start gap-3 text-[15px] text-[#2A3038]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1A7A3C]" aria-hidden="true" />
                <span>Fully remote internship with digital collaboration across teams.</span>
              </li>
              <li className="flex items-start gap-3 text-[15px] text-[#2A3038]">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#1A7A3C]" aria-hidden="true" />
                <span>
                  Primarily <strong className="text-[#071512]">5 working days per week</strong>. A
                  5–6-day working structure may apply depending on project requirements.
                </span>
              </li>
              <li className="flex items-start gap-3 text-[15px] text-[#2A3038]">
                <Target className="mt-0.5 h-5 w-5 shrink-0 text-[#1A7A3C]" aria-hidden="true" />
                <span>
                  Flexible, task-oriented working approach —{' '}
                  <strong className="text-[#071512]">no fixed 9-to-5 schedule</strong>.
                </span>
              </li>
            </ul>

            <div className="mt-5 rounded-2xl border border-[#071512]/8 bg-[#F6F3EC] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#071512]/65">
                Key Evaluation Factors
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {['Deliverables', 'Deadlines', 'Quality', 'Accountability', 'Communication'].map(
                  (factor) => (
                    <span
                      key={factor}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#071512] ring-1 ring-[#071512]/8"
                    >
                      {factor}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compensation Disclosure Card */}
        <div className="mt-6 rounded-3xl border border-amber-700/20 bg-gradient-to-br from-amber-50/90 via-white to-[#F6F3EC] p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-amber-900">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Compensation Disclosure
              </div>
              <h3 className="mt-3 text-xl sm:text-2xl font-black text-[#071512]">
                Unpaid Internship Opportunity
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#2A3038]">
                This is currently an unpaid internship. There is no fixed salary or guaranteed
                stipend. However, exceptional performance and contributions may be considered for
                future paid opportunities or performance-based compensation, subject to separate
                agreement.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-[#1A7A3C]/18 bg-white/95 p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#1A7A3C]">
                <Gift className="h-4 w-4" aria-hidden="true" />
                Appreciation &amp; Recognition
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">
                BuizRocket will make efforts to provide company goodies, appreciation and other
                recognition wherever possible, subject to availability.
              </p>
              <p className="mt-2 text-[11.5px] font-medium text-[#6B7280]">
                Note: Compensation, paid roles, and recognition items are not guaranteed.
              </p>
            </div>
          </div>
        </div>

        {/* Candidate Journey Strip */}
        <div className="mt-14">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h3 className="text-lg sm:text-xl font-black text-[#071512]">
              Application &amp; Interview Journey
            </h3>
            <span className="hidden sm:inline-block text-xs font-bold uppercase tracking-widest text-[#1A7A3C]">
              Simple 4-Step Flow
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {JOURNEY_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#071512]/10 bg-white p-5 transition-all hover:border-[#1A7A3C]/35"
              >
                <span className="text-xs font-black tracking-widest text-[#1A7A3C]">
                  STEP {item.step}
                </span>
                <h4 className="mt-2 text-base font-extrabold text-[#071512]">{item.title}</h4>
                <p className="mt-1.5 text-sm leading-snug text-[#4B5563]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
