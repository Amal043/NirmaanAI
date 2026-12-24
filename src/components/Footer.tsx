import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPrivacy,
  onOpenTerms,
}) => {
  return (
    <footer className="border-t border-[#11422D] bg-[#0A2E1F] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-sm">
            <BrandLogo variant="light" />
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              India&apos;s Visual AI Construction Operating System for
              homeowners, NRIs, architects, and contractors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-white/80">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Workspace
            </Link>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={onOpenTerms}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms of Use
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} NirmaanAI Technologies. Built for Indian Construction Sites.</p>
          <p>AI Construction OS • English &amp; Hindi Ready</p>
        </div>
      </div>
    </footer>
  );
};
