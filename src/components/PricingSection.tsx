import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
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
  const { t } = useLanguage();

  const rawPlans =
    audience === 'homeowners'
      ? t.pricing.homeownerPlans
      : t.pricing.contractorPlans;

  const plans: PricingPlan[] = rawPlans.map((p, idx) => ({
    ...p,
    highlight: idx === 1,
    audience,
  }));

  return (
    <section id="pricing" className="bg-[#F7FAF8] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-[#E2EBE6] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#11422D]">
            {t.pricing.badge}
          </span>
          <h2 className="mt-3 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F] sm:text-4xl">
            {t.pricing.title}
          </h2>
          <p className="mt-3 text-base text-[#0A2E1F]/70">
            {t.pricing.subtitle}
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
              {t.pricing.tabHomeowners}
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
              {t.pricing.tabContractors}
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
                {t.pricing.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
