import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileAudio2,
  Grid,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { validateSafeLabel } from '../utils/validation';

const CAPABILITY_STRIP = [
  { label: '2D Naksha AI', icon: <Grid className="h-3.5 w-3.5 text-[#10B981]" /> },
  { label: 'GPS-Locked Proof', icon: <MapPin className="h-3.5 w-3.5 text-[#10B981]" /> },
  { label: 'Hindi Voice DPR', icon: <FileAudio2 className="h-3.5 w-3.5 text-[#10B981]" /> },
  { label: 'Cement Guard', icon: <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" /> },
  { label: 'Owner-Verified Orders', icon: <PackageCheck className="h-3.5 w-3.5 text-[#10B981]" /> },
];

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const [siteInput, setSiteInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleLaunchSite = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = siteInput.trim();
    if (trimmed) {
      const err = validateSafeLabel(trimmed, 'Site Name', 60);
      if (err) {
        setInputError(err);
        return;
      }
      setInputError(null);
      navigate(`/dashboard?tab=blueprint&site=${encodeURIComponent(trimmed)}`);
      return;
    }
    setInputError(null);
    navigate('/dashboard?tab=blueprint');
  };

  return (
    <section
      id="top"
      className="blueprint-grid-bg relative border-b border-[#E2EBE6]"
    >
      <div className="mx-auto max-w-4xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
        {/* Honest Product Badge (No False Claims) */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-1.5 text-xs font-semibold text-[#059669]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
          <span>Built for Indian Construction • English &amp; Hindi</span>
        </div>

        {/* Two-Tone Centered Headline */}
        <h1 className="mt-6 font-[Plus_Jakarta_Sans] text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0A2E1F] sm:text-5xl lg:text-[3.75rem]">
          Track your site daily
          <span className="block text-[#10B981]">
            without ever visiting it.
          </span>
        </h1>

        {/* Clean Honest Subheadline (Zero Fake User Counts) */}
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#0A2E1F]/70 sm:text-lg">
          Built for Indian homeowners, NRIs, and contractors using NirmaanAI for
          AI blueprint tracking, labor khata, and cement theft alerts.
        </p>

        {/* Interactive Command Input Bar */}
        <form
          onSubmit={handleLaunchSite}
          noValidate
          className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[#E2EBE6] bg-white px-4 py-3.5 arch-shadow focus-within:border-[#10B981]">
            <input
              type="text"
              maxLength={60}
              aria-label="Enter site name or drop 2D Naksha"
              value={siteInput}
              onChange={(e) => {
                setSiteInput(e.target.value);
                if (inputError) setInputError(null);
              }}
              placeholder="Drop your 2D Naksha or enter site name..."
              className="w-full bg-transparent text-sm text-[#0A2E1F] placeholder-[#0A2E1F]/45 outline-none"
            />
            <button
              type="button"
              onClick={() => navigate('/dashboard?tab=blueprint')}
              title="Open 2D Naksha Uploader"
              aria-label="Open 2D Naksha Uploader"
              className="rounded-lg p-1.5 text-[#0A2E1F]/55 transition-colors hover:bg-[#F7FAF8] hover:text-[#10B981] cursor-pointer"
            >
              <Upload className="h-4 w-4" />
            </button>
          </div>

          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#059669] cursor-pointer"
          >
            <span>Launch Live Site</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {inputError && (
          <p className="mt-2 text-xs font-medium text-[#EF4444]">
            {inputError}
          </p>
        )}

        {/* Quick Action Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/dashboard?tab=blueprint&sample=1')}
            className="rounded-full border border-[#E2EBE6] bg-white px-4 py-1.5 text-xs font-semibold text-[#0A2E1F]/80 transition-colors hover:border-[#10B981]/50 hover:text-[#0A2E1F] cursor-pointer"
          >
            3BHK Villa Demo
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard?tab=materials')}
            className="rounded-full border border-[#E2EBE6] bg-white px-4 py-1.5 text-xs font-semibold text-[#0A2E1F]/80 transition-colors hover:border-[#10B981]/50 hover:text-[#0A2E1F] cursor-pointer"
          >
            Test Theft Alert
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard?tab=labor')}
            className="rounded-full border border-[#E2EBE6] bg-white px-4 py-1.5 text-xs font-semibold text-[#0A2E1F]/80 transition-colors hover:border-[#10B981]/50 hover:text-[#0A2E1F] cursor-pointer"
          >
            Labor Khata
          </button>
        </div>

        {/* Honest Feature Note (No Fabricated Metrics) */}
        <p className="mt-7 text-xs font-medium text-[#0A2E1F]/55">
          Interactive Demo Workspace • No Credit Card Required
        </p>
      </div>

      {/* Bottom Capability Strip */}
      <div className="border-t border-[#E2EBE6] bg-white/90 py-5 backdrop-blur-xs">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#0A2E1F]/50">
            BUILT FOR INDIAN CONSTRUCTION
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#0A2E1F]/75">
            {CAPABILITY_STRIP.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
