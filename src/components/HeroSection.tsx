import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react';
import { HeroBlueprintPreview } from './HeroBlueprintPreview';

export const HeroSection: React.FC = () => {
  return (
    <section
      id="top"
      className="blueprint-grid-bg relative overflow-hidden border-b border-[#E2EBE6] py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-1.5 text-xs font-semibold text-[#0A2E1F]">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            <span>Built for Indian Construction Sites • English &amp; Hindi</span>
          </div>

          <h1 className="mt-5 font-[Plus_Jakarta_Sans] text-4xl font-extrabold leading-[1.12] tracking-tight text-[#0A2E1F] sm:text-5xl lg:text-[3.25rem]">
            Track Your Site Daily Without Visiting It.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#0A2E1F]/75 sm:text-lg">
            NirmaanAI turns any smartphone into a Tap-and-Capture 2D Blueprint AI
            command center. Verify room-by-room progress, automate labor &amp;
            thekedar khata, and catch cement or steel theft alerts in real time.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#059669]"
            >
              <span>Launch Interactive Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2EBE6] bg-white px-6 py-3.5 text-sm font-semibold text-[#0A2E1F] transition-colors hover:border-[#0A2E1F]/30 hover:bg-[#F7FAF8]"
            >
              <span>See How It Works</span>
              <ArrowDown className="h-4 w-4 text-[#0A2E1F]/70" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#0A2E1F]/65">
            <span>Works on 4G Android phones</span>
            <span aria-hidden="true">•</span>
            <span>WhatsApp &amp; PDF Daily Reports</span>
            <span aria-hidden="true">•</span>
            <span>NRI &amp; Multi-Site Ready</span>
          </div>
        </div>

        {/* Right Column: Interactive Mini-Preview Card */}
        <div className="lg:col-span-6">
          <HeroBlueprintPreview />
        </div>
      </div>
    </section>
  );
};
