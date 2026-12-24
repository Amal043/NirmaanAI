import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { AudienceType } from '../utils/demoStorage';

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  highlight?: boolean;
  badge?: string;
  features: string[];
  audience: AudienceType;
}

const HOMEOWNER_PLANS: PricingPlan[] = [
  {
    id: 'homeowner-basic',
    name: 'Basic',
    price: '₹1,499',
    period: '/mo',
    description: 'Ideal for single-home renovations or independent floor builds.',
    audience: 'homeowners',
    features: [
      '1 Active Construction Site',
      'Tap-and-Capture 2D Blueprint Tracking',
      'GPS-Locked Daily Photo Timeline',
      'WhatsApp & PDF Daily Progress Reports',
      'Up to 3 Family / Supervisor Logins',
    ],
  },
  {
    id: 'homeowner-pro',
    name: 'Pro AI Guard',
    price: '₹2,999',
    period: '/mo',
    description: 'Complete protection for NRIs & homeowners building ground-up.',
    highlight: true,
    badge: 'Unlimited Site Users',
    audience: 'homeowners',
    features: [
      'Unlimited Site Users (Family, Architect, Supervisor)',
      'AI Material & Cement Theft Mismatch Alerts',
      '15-Sec Hindi/English Voice-to-Report AI',
      'Labor Attendance & Thekedar Advance Khata',
      'Priority NRI Timezone Support',
    ],
  },
];

const CONTRACTOR_PLANS: PricingPlan[] = [
  {
    id: 'contractor-starter',
    name: 'Starter',
    price: '₹999',
    period: '/mo',
    description: 'Built for independent contractors & boutique architectural studios.',
    audience: 'contractors',
    features: [
      'Up to 2 Active Client Sites',
      'Branded Client Progress Reports (PDF)',
      'Morning Group-Photo Attendance & Dihadi Payroll',
      'Challan & Material Inward Ledger',
      'Standard 2D Blueprint Tagging',
    ],
  },
  {
    id: 'contractor-pro',
    name: 'Multi-Site Pro',
    price: '₹2,499',
    period: '/mo',
    description: 'Scale across multiple residential & commercial sites effortlessly.',
    highlight: true,
    badge: 'Most Popular for Teams',
    audience: 'contractors',
    features: [
      'Up to 10 Active Sites & Unlimited Supervisors',
      'AI Blueprint Color-Coding & Delay Forecasting',
      'Cross-Site Cement & Steel Variance Alerts',
      'Sub-Contractor (Thekedar) Khata & Billing',
      'Dedicated Onboarding & Hindi/English Support',
    ],
  },
];

interface PricingSectionProps {
  audience: AudienceType;
  onAudienceChange: (audience: AudienceType) => void;
  onSelectPlan: (plan: PricingPlan) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  audience,
  onAudienceChange,
  onSelectPlan,
}) => {
  const plans = audience === 'homeowners' ? HOMEOWNER_PLANS : CONTRACTOR_PLANS;

  return (
    <section id="pricing" className="bg-[#F7FAF8] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-[#E2EBE6] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#11422D]">
            Transparent Pricing
          </span>
          <h2 className="mt-3 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F] sm:text-4xl">
            Plans tailored for every stakeholder on site.
          </h2>
          <p className="mt-3 text-base text-[#0A2E1F]/70">
            Start with free interactive demo access. No credit card or live
            billing required.
          </p>

          {/* Audience Toggle */}
          <div
            className="mt-8 inline-flex rounded-xl border border-[#E2EBE6] bg-white p-1.5 arch-shadow"
            role="tablist"
            aria-label="Pricing Audience"
          >
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'homeowners'}
              onClick={() => onAudienceChange('homeowners')}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer sm:px-5 ${
                audience === 'homeowners'
                  ? 'bg-[#0A2E1F] text-white shadow-sm'
                  : 'text-[#0A2E1F]/75 hover:text-[#0A2E1F]'
              }`}
            >
              For Homeowners &amp; NRIs
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'contractors'}
              onClick={() => onAudienceChange('contractors')}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer sm:px-5 ${
                audience === 'contractors'
                  ? 'bg-[#0A2E1F] text-white shadow-sm'
                  : 'text-[#0A2E1F]/75 hover:text-[#0A2E1F]'
              }`}
            >
              For Contractors &amp; Architects
            </button>
          </div>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-7 sm:p-8 ${
                plan.highlight
                  ? 'border-[#0A2E1F] bg-[#0A2E1F] text-white arch-shadow-lg'
                  : 'border-[#E2EBE6] bg-white text-[#0A2E1F] arch-shadow'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[Plus_Jakarta_Sans] text-xl font-bold">
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/20 px-3 py-1 text-xs font-semibold text-[#34D399]">
                      <Sparkles className="h-3 w-3" />
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-2 text-sm ${
                    plan.highlight ? 'text-white/75' : 'text-[#0A2E1F]/70'
                  }`}
                >
                  {plan.description}
                </p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="font-[Plus_Jakarta_Sans] text-4xl font-extrabold">
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      plan.highlight ? 'text-white/70' : 'text-[#0A2E1F]/60'
                    }`}
                  >
                    {plan.period}
                  </span>
                </div>

                <ul
                  className={`mt-6 space-y-3 border-t pt-6 ${
                    plan.highlight ? 'border-white/15' : 'border-[#E2EBE6]'
                  }`}
                >
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          plan.highlight
                            ? 'bg-[#10B981]/20 text-[#34D399]'
                            : 'bg-[#10B981]/15 text-[#059669]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span className={plan.highlight ? 'text-white/90' : 'text-[#0A2E1F]/85'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(plan)}
                className={`mt-8 w-full rounded-xl px-5 py-3.5 text-sm font-semibold transition-all cursor-pointer ${
                  plan.highlight
                    ? 'bg-[#10B981] text-white hover:bg-[#059669]'
                    : 'border border-[#0A2E1F] bg-[#0A2E1F] text-white hover:bg-[#11422D]'
                }`}
              >
                Activate Free Demo Access
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
