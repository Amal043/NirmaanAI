import React from 'react';

export const SampleNakshaSvg: React.FC = () => {
  return (
    <svg
      viewBox="0 0 1000 620"
      className="h-auto w-full select-none bg-[#FDFEFD]"
      role="img"
      aria-label="Sample 3BHK Architectural 2D Floor Plan"
    >
      {/* Subtle Blueprint Grid */}
      <defs>
        <pattern
          id="naksha-grid"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="#E2EBE6"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="1000" height="620" fill="url(#naksha-grid)" />

      {/* Outer Boundary & Dimension Callouts */}
      <rect
        x="42"
        y="36"
        width="916"
        height="548"
        fill="#FFFFFF"
        fillOpacity="0.85"
        stroke="#0A2E1F"
        strokeWidth="6"
      />

      {/* Living Hall (Top-Left: 5%, 7%, 48%, 45%) */}
      <rect
        x="50"
        y="44"
        width="480"
        height="278"
        fill="none"
        stroke="#0A2E1F"
        strokeWidth="3"
      />
      <text
        x="290"
        y="175"
        textAnchor="middle"
        fill="#0A2E1F"
        fontSize="20"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        LIVING HALL
      </text>
      <text
        x="290"
        y="202"
        textAnchor="middle"
        fill="#11422D"
        fontSize="13"
        fontFamily="Inter, sans-serif"
      >
        22&apos; 0&quot; × 14&apos; 6&quot;
      </text>
      {/* Sofa & Table Architectural Symbols */}
      <rect
        x="95"
        y="80"
        width="140"
        height="46"
        rx="4"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="1.75"
      />
      <rect
        x="125"
        y="148"
        width="80"
        height="36"
        rx="4"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="1.5"
      />

      {/* Kitchen (Top-Right: 55%, 7%, 40%, 35%) */}
      <rect
        x="550"
        y="44"
        width="400"
        height="216"
        fill="none"
        stroke="#0A2E1F"
        strokeWidth="3"
      />
      <text
        x="750"
        y="148"
        textAnchor="middle"
        fill="#0A2E1F"
        fontSize="19"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        KITCHEN &amp; UTILITY
      </text>
      <text
        x="750"
        y="174"
        textAnchor="middle"
        fill="#11422D"
        fontSize="13"
        fontFamily="Inter, sans-serif"
      >
        14&apos; 0&quot; × 11&apos; 0&quot;
      </text>
      {/* L-shaped Counter */}
      <path
        d="M 575 64 H 925 V 110 H 625 V 225 H 575 Z"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="1.75"
      />

      {/* Master Bedroom (Bottom-Left: 5%, 55%, 42%, 38%) */}
      <rect
        x="50"
        y="340"
        width="420"
        height="236"
        fill="none"
        stroke="#0A2E1F"
        strokeWidth="3"
      />
      <text
        x="260"
        y="455"
        textAnchor="middle"
        fill="#0A2E1F"
        fontSize="19"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        MASTER BEDROOM
      </text>
      <text
        x="260"
        y="482"
        textAnchor="middle"
        fill="#11422D"
        fontSize="13"
        fontFamily="Inter, sans-serif"
      >
        16&apos; 0&quot; × 13&apos; 0&quot;
      </text>
      {/* Bed Symbol */}
      <rect
        x="85"
        y="375"
        width="110"
        height="135"
        rx="4"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="1.75"
      />

      {/* Bathroom (Bottom-Center: 49%, 55%, 24%, 38%) */}
      <rect
        x="490"
        y="340"
        width="240"
        height="236"
        fill="none"
        stroke="#0A2E1F"
        strokeWidth="3"
      />
      <text
        x="610"
        y="455"
        textAnchor="middle"
        fill="#0A2E1F"
        fontSize="18"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        BATHROOM
      </text>
      <text
        x="610"
        y="482"
        textAnchor="middle"
        fill="#11422D"
        fontSize="13"
        fontFamily="Inter, sans-serif"
      >
        8&apos; 6&quot; × 10&apos; 0&quot;
      </text>
      <rect
        x="645"
        y="362"
        width="64"
        height="64"
        rx="6"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="1.5"
      />

      {/* Balcony (Right: 75%, 44%, 20%, 49%) */}
      <rect
        x="750"
        y="274"
        width="200"
        height="302"
        fill="none"
        stroke="#0A2E1F"
        strokeWidth="2.5"
        strokeDasharray="10 6"
      />
      <text
        x="850"
        y="420"
        textAnchor="middle"
        fill="#0A2E1F"
        fontSize="18"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        BALCONY
      </text>
      <text
        x="850"
        y="446"
        textAnchor="middle"
        fill="#11422D"
        fontSize="13"
        fontFamily="Inter, sans-serif"
      >
        7&apos; 6&quot; × 15&apos; 0&quot;
      </text>

      {/* Architectural Door Arcs */}
      <path
        d="M 270 322 A 42 42 0 0 1 312 340"
        fill="none"
        stroke="#10B981"
        strokeWidth="2"
      />
      <path
        d="M 530 140 A 38 38 0 0 1 550 178"
        fill="none"
        stroke="#10B981"
        strokeWidth="2"
      />

      {/* North & Scale Footer */}
      <text
        x="50"
        y="605"
        fill="#11422D"
        fontSize="12"
        fontWeight="600"
        fontFamily="Inter, sans-serif"
      >
        SCALE: 1:100 • 3BHK SAMPLE NAKSHA • NIRMAANAI STUDIO
      </text>
    </svg>
  );
};
