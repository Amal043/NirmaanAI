import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark' }) => {
  const isLight = variant === 'light';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
          isLight
            ? 'border-white/15 bg-[#11422D] text-[#10B981]'
            : 'border-[#0A2E1F]/15 bg-[#0A2E1F] text-[#10B981]'
        }`}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 20H21"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M5 20V8L12 4L19 8V20"
            stroke={isLight ? '#FFFFFF' : '#FFFFFF'}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 4V20"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="2.5 2.5"
          />
          <rect
            x="8"
            y="11"
            width="2.5"
            height="2.5"
            rx="0.5"
            fill="currentColor"
          />
          <rect
            x="13.5"
            y="11"
            width="2.5"
            height="2.5"
            rx="0.5"
            fill={isLight ? '#FFFFFF' : '#FFFFFF'}
          />
        </svg>
      </span>
      <span
        className={`font-[Plus_Jakarta_Sans] text-xl font-bold tracking-tight ${
          isLight ? 'text-white' : 'text-[#0A2E1F]'
        }`}
      >
        Nirmaan<span className="text-[#10B981]">AI</span>
      </span>
    </span>
  );
};
