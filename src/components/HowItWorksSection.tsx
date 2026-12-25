import React from 'react';
import { Camera, FileCheck2, UploadCloud } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const STEP_ICONS = [
  <UploadCloud key="up" className="h-5 w-5 text-[#10B981]" />,
  <Camera key="cam" className="h-5 w-5 text-[#10B981]" />,
  <FileCheck2 key="file" className="h-5 w-5 text-[#10B981]" />,
];

export const HowItWorksSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section
      id="how-it-works"
      className="border-y border-[#E2EBE6] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-[#E2EBE6] bg-[#F7FAF8] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#11422D]">
            {t.howItWorks.badge}
          </span>
          <h2 className="mt-3 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F] sm:text-4xl">
            {t.howItWorks.title}
          </h2>
          <p className="mt-3 text-base text-[#0A2E1F]/70">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {t.howItWorks.steps.map((step, idx) => (
            <div
              key={step.number}
              className="relative flex flex-col justify-between rounded-2xl border border-[#E2EBE6] bg-[#F7FAF8] p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F]/20">
                    {step.number}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2EBE6] bg-white">
                    {STEP_ICONS[idx]}
                  </div>
                </div>

                <h3 className="mt-5 font-[Plus_Jakarta_Sans] text-lg font-bold leading-snug text-[#0A2E1F]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#0A2E1F]/75">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 h-1 w-14 rounded-full bg-[#10B981]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
