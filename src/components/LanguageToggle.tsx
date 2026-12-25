import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const LanguageToggle: React.FC = () => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-lg border border-[#E2EBE6] bg-[#F7FAF8] p-0.5"
      role="group"
      aria-label="Language selection"
    >
      <Languages className="ml-1.5 mr-1 h-3.5 w-3.5 text-[#10B981]" />
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-md px-2 py-1 text-xs font-bold transition-colors cursor-pointer ${
          lang === 'en'
            ? 'bg-[#0A2E1F] text-white'
            : 'text-[#0A2E1F]/70 hover:text-[#0A2E1F]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('hi')}
        className={`rounded-md px-2 py-1 text-xs font-bold transition-colors cursor-pointer ${
          lang === 'hi'
            ? 'bg-[#0A2E1F] text-white'
            : 'text-[#0A2E1F]/70 hover:text-[#0A2E1F]'
        }`}
      >
        हिंदी
      </button>
    </div>
  );
};
