import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandLogo } from './BrandLogo';
import { LanguageToggle } from './LanguageToggle';

interface NavbarProps {
  onOpenLogin: () => void;
  onOpenDemo: () => void;
  onSelectContractors?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenLogin,
  onOpenDemo,
  onSelectContractors,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

  const navLinks = [
    { label: t.nav.features, href: '#features' },
    { label: t.nav.howItWorks, href: '#how-it-works' },
    { label: t.nav.forContractors, href: '#pricing', isContractorTab: true },
    { label: t.nav.pricing, href: '#pricing' },
  ];

  const handleLinkClick = (isContractorTab?: boolean) => {
    setMobileOpen(false);
    if (isContractorTab && onSelectContractors) {
      onSelectContractors();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2EBE6] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] rounded-lg"
        >
          <BrandLogo variant="dark" />
        </a>

        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Primary Navigation"
        >
          {navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => handleLinkClick(item.isContractorTab)}
              className="text-sm font-medium text-[#0A2E1F]/80 transition-colors hover:text-[#0A2E1F]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <LanguageToggle />
          <button
            type="button"
            onClick={onOpenLogin}
            className="rounded-lg border border-[#E2EBE6] bg-white px-4 py-2 text-sm font-semibold text-[#0A2E1F] transition-colors hover:border-[#0A2E1F]/30 hover:bg-[#F7FAF8] cursor-pointer"
          >
            {t.nav.login}
          </button>
          <button
            type="button"
            onClick={onOpenDemo}
            className="rounded-lg bg-[#10B981] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#059669] cursor-pointer"
          >
            {t.nav.tryDemo}
          </button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-[#E2EBE6] p-2 text-[#0A2E1F] cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2EBE6] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile Navigation">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => handleLinkClick(item.isContractorTab)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#0A2E1F] hover:bg-[#F7FAF8]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E2EBE6] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenLogin();
              }}
              className="w-full rounded-lg border border-[#E2EBE6] bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2E1F]"
            >
              {t.nav.login}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenDemo();
              }}
              className="w-full rounded-lg bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-white"
            >
              {t.nav.tryDemo}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
