import React from 'react';
import {
  Check,
  FileAudio2,
  Layers,
  PackageCheck,
  Users,
} from 'lucide-react';

interface CapabilityModule {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badge: string;
  checklist: string[];
}

const MODULES: CapabilityModule[] = [
  {
    title: 'Tap-and-Capture AI Blueprint',
    subtitle: 'Visual room-by-room tracking anchored to your actual 2D Naksha.',
    icon: <Layers className="h-5 w-5 text-[#10B981]" />,
    badge: 'Visual Core',
    checklist: [
      'Upload 2D Naksha (PDF, CAD export, or floor plan image)',
      'Tap any room on the plan to log work progress',
      'Live photo check with automatic stage verification',
      'Green / Yellow / Red auto-coloring for instant clarity',
    ],
  },
  {
    title: 'Material & Cement Stock Guard',
    subtitle: 'Stop silent pilferage and billing discrepancies before they compound.',
    icon: <PackageCheck className="h-5 w-5 text-[#10B981]" />,
    badge: 'Theft Guard',
    checklist: [
      'Challan photo logging at site gate in seconds',
      'Daily cement bags & TMT steel bar ledger',
      'AI mismatch theft alerts when stock vs. work diverges',
      'Supplier delivery history tied to site milestones',
    ],
  },
  {
    title: 'Labor & Thekedar Management',
    subtitle: 'Transparent daily attendance and zero-dispute contractor payouts.',
    icon: <Users className="h-5 w-5 text-[#10B981]" />,
    badge: 'Workforce & Khata',
    checklist: [
      'Morning group-photo attendance with headcount check',
      'Automated daily wage (dihadi) payroll calculation',
      'Contractor advance khata & milestone deductions',
      'Role-wise muster roll across mistri & helpers',
    ],
  },
  {
    title: 'Zero-Typing Daily Reports',
    subtitle: 'Built for site supervisors who prefer speaking over spreadsheets.',
    icon: <FileAudio2 className="h-5 w-5 text-[#10B981]" />,
    badge: 'Hindi & English AI',
    checklist: [
      '15-second Hindi or English voice note capture',
      'Auto-converted into structured Daily Progress Reports',
      'One-tap WhatsApp & PDF summary for owners & NRIs',
      'Searchable chronological site log for audits',
    ],
  },
];

export const CapabilitiesSection: React.FC = () => {
  return (
    <section id="features" className="bg-[#F7FAF8] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full border border-[#E2EBE6] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#11422D]">
            Core Capabilities
          </span>
          <h2 className="mt-3 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F] sm:text-4xl">
            Four operating modules built for real Indian job sites.
          </h2>
          <p className="mt-3 text-base text-[#0A2E1F]/70">
            Replace scattered WhatsApp photos, paper registers, and guesswork
            with one unified architectural system.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {MODULES.map((mod) => (
            <article
              key={mod.title}
              className="flex flex-col justify-between rounded-2xl border border-[#E2EBE6] bg-white p-6 sm:p-8 arch-shadow transition-shadow hover:arch-shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2EBE6] bg-[#F7FAF8]">
                    {mod.icon}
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
