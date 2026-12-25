import React from 'react';

const METRICS = [
  {
    value: '2D AI',
    label: 'Blueprint Room Tracking',
    detail: 'Upload any Naksha and track every room in Sq. Ft, Sq. m, Gaj, or Hectare.',
  },
  {
    value: '25%+',
    label: 'Leakage Threshold Guard',
    detail: 'Automated challan-to-consumption alerts when cement usage spikes.',
  },
  {
    value: '100%',
    label: 'GPS-Locked Live Proof',
    detail: 'Tamper-evident site photos with IST timestamp, SHA-256 hash & coordinates.',
  },
  {
    value: '15s',
    label: 'Hindi & English Voice DPR',
    detail: 'Speak a short site update and generate a WhatsApp & PDF report instantly.',
  },
];

export const TrustBar: React.FC = () => {
  return (
    <section
      aria-label="Core Platform Highlights"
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
