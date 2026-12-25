import React from 'react';
import {
  Check,
  FileAudio2,
  Layers,
  PackageCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const MODULE_ICONS = [
  <Layers key="layers" className="h-5 w-5 text-[#10B981]" />,
  <PackageCheck key="pkg" className="h-5 w-5 text-[#10B981]" />,
  <Users key="users" className="h-5 w-5 text-[#10B981]" />,
  <FileAudio2 key="audio" className="h-5 w-5 text-[#10B981]" />,
];

export const CapabilitiesSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="features" className="bg-[#F7FAF8] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full border border-[#E2EBE6] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#11422D]">
            {t.capabilities.badge}
          </span>
          <h2 className="mt-3 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F] sm:text-4xl">
            {t.capabilities.title}
          </h2>
          <p className="mt-3 text-base text-[#0A2E1F]/70">
            {t.capabilities.subtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {t.capabilities.modules.map((mod, idx) => (
            <article
              key={mod.title}
              className="flex flex-col justify-between rounded-2xl border border-[#E2EBE6] bg-white p-6 sm:p-8 arch-shadow transition-shadow hover:arch-shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2EBE6] bg-[#F7FAF8]">
                    {MODULE_ICONS[idx]}
                  </div>
                  <span className="rounded-full bg-[#0A2E1F]/5 px-3 py-1 text-xs font-semibold text-[#0A2E1F]">
                    {mod.badge}
                  </span>
                </div>

                <h3 className="mt-5 font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0A2E1F]">
                  {mod.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0A2E1F]/70">
                  {mod.subtitle}
                </p>

                <ul className="mt-6 space-y-3 border-t border-[#E2EBE6] pt-5">
                  {mod.checklist.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#0A2E1F]/85"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#059669]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
