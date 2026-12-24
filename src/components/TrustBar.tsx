import React from 'react';

const METRICS = [
  {
    value: '90%',
    label: 'Fewer Site Visits',
    detail: 'Monitor every slab, wall, and finishing stage remotely.',
  },
  {
    value: '20–30%',
    label: 'Material Leakage Stopped',
    detail: 'Automated challan-to-consumption reconciliation.',
  },
  {
    value: '100%',
    label: 'GPS-Locked Live Proof',
    detail: 'Tamper-evident site photos with timestamp & coordinates.',
  },
  {
    value: '24/7',
    label: 'AI Blueprint Verification',
    detail: 'Instant Green / Amber / Red room status updates.',
  },
];

export const TrustBar: React.FC = () => {
  return (
    <section
      aria-label="Key Impact Metrics"
      className="bg-[#0A2E1F] py-12 text-white sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-white/10 bg-[#11422D]/60 p-5"
            >
              <p className="font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#10B981] sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1.5 font-[Plus_Jakarta_Sans] text-base font-bold text-white">
                {metric.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/70">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
