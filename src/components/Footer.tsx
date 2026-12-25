import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[#11422D] bg-[#0A2E1F] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-sm">
            <BrandLogo variant="light" />
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              {t.footer.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-white/80">
            <a href="#features" className="hover:text-white transition-colors">
              {t.nav.features}
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              {t.nav.howItWorks}
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              {t.nav.pricing}
            </a>
            <Link to="/dashboard" className="hover:text-white transition-colors">
              {t.footer.workspace}
            </Link>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.privacy}
            </button>
            <button
              type="button"
              onClick={onOpenTerms}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.terms}
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
          <p>{t.footer.readyNote}</p>
        </div>
      </div>
    </footer>
  );
};
