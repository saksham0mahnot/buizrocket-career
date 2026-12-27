import React from 'react';
import { ArrowLeft, Database, Eye, Lock, Mail, Shield } from 'lucide-react';
import { SITE_CONFIG } from '@/config/siteConfig';

interface PrivacyPolicyPageProps {
  onBack: () => void;
}

const PolicySection: React.FC<{
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}> = ({ icon, title, children }) => (
  <div className="space-y-3">
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1A7A3C]/10 text-[#1A7A3C]">
        {icon}
      </div>
      <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#071512]">{title}</h2>
    </div>
    <div className="pl-12 space-y-2.5 text-[15px] leading-relaxed text-[#374151]">{children}</div>
  </div>
);

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onBack }) => {
  return (
    <main className="min-h-screen bg-[#F6F3EC] pb-20">
      <div className="bg-gradient-to-br from-[#0B3A1E] via-[#146330] to-[#1A7A3C] px-4 py-14 sm:py-18 text-white">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <Shield className="h-7 w-7 text-[#9BF0B8]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl sm:text-4xl font-black tracking-tight">
            Careers Privacy Policy
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/80">
            How BuizRocket collects, uses, and protects candidate information submitted on{' '}
            careers.buizrocket.com.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1A7A3C] hover:text-[#0F4D26] mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Careers Portal
        </button>

        <div className="rounded-3xl border border-[#071512]/10 bg-white p-6 sm:p-10 shadow-sm space-y-9">
          <PolicySection icon={<Database className="h-5 w-5" />} title="1. Information We Collect">
            <p>When you book an interview through BuizRocket Careers, we collect:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Full name and email address (required to schedule your interview).</li>
              <li>Mobile number (optional, used only if follow-up coordination is needed).</li>
              <li>Preferred internship position.</li>
              <li>Selected interview date, time slot, and timezone.</li>
              <li>Any optional message or portfolio links you choose to share.</li>
            </ul>
          </PolicySection>

          <PolicySection icon={<Eye className="h-5 w-5" />} title="2. How We Use Your Data">
            <p>Your information is used strictly for internship recruitment purposes:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Checking interview slot availability and preventing double bookings.</li>
              <li>Creating your Google Calendar invitation and Google Meet video link.</li>
              <li>Sending booking confirmations and notifications to you and our hiring team.</li>
              <li>Evaluating internship applications and communicating next steps.</li>
            </ul>
            <p>We do not sell or rent candidate personal information to third parties.</p>
          </PolicySection>

          <PolicySection icon={<Lock className="h-5 w-5" />} title="3. Third-Party Services & Security">
            <p>
              Interview scheduling relies on Google Calendar, Google Meet, and email delivery
              services. Only authorised recruitment personnel can access your booking details. We
              apply server-side validation, HTTPS encryption, and access controls to safeguard
              submitted information.
            </p>
          </PolicySection>

          <PolicySection icon={<Shield className="h-5 w-5" />} title="4. Data Retention & Your Rights">
            <p>
              We retain recruitment records only as long as necessary to complete the internship
              selection process and maintain reasonable administrative records. You may request
              access to, correction of, or deletion of your candidate information at any time.
            </p>
          </PolicySection>

          <PolicySection icon={<Mail className="h-5 w-5" />} title="5. Contact">
            <p>
              For privacy questions, interview rescheduling, or data deletion requests, contact the
              BuizRocket recruitment team
              {SITE_CONFIG.isRecruitmentEmailConfigured ? (
                <>
                  {' '}
                  at{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.recruitmentEmail}`}
                    className="font-bold text-[#1A7A3C] hover:underline"
                  >
                    {SITE_CONFIG.recruitmentEmail}
                  </a>
                </>
              ) : (
                <> via the official recruitment email configured for this portal</>
              )}
              .
            </p>
          </PolicySection>

          <div className="border-t border-[#071512]/10 pt-5 text-xs text-[#6B7280]">
            Last updated: December 2026 &bull; {SITE_CONFIG.companyLegalName} &bull;{' '}
            <a
              href={SITE_CONFIG.mainWebsiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1A7A3C] hover:underline"
            >
              buizrocket.com
            </a>
          </div>
        </div>
      </div>
    </main>
  );
};
