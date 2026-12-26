import React from 'react';

/**
 * Custom geometric CSS/SVG illustration representing VoteSphere's digital voting
 * identity: sphere orbits, layered translucent ballot cards, and verified checkmark
 * in Deep Indigo (#312E81 / #4338CA), Electric Violet (#7C3AED), and Cyan (#06B6D4).
 * Pure inline vector — zero external images, instant load on any GitHub Pages subpath.
 */
export const HeroBallotGraphic: React.FC = () => {
  return (
    <div
      className="relative w-full aspect-[4/3] max-w-[540px] mx-auto select-none"
      role="img"
      aria-label="Illustration of a VoteSphere digital ballot card moving inside a geometric voting sphere"
    >
      {/* Soft architectural ambient backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-3xl bg-gradient-to-br from-[#312E81]/10 via-[#7C3AED]/8 to-[#06B6D4]/12 dark:from-[#312E81]/35 dark:via-[#7C3AED]/20 dark:to-[#06B6D4]/18 border border-[#312E81]/12 dark:border-white/10"
      />

      <svg
        viewBox="0 0 560 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="vs-sphere-ring" x1="120" y1="70" x2="440" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="vs-box-front" x1="150" y1="196" x2="410" y2="348" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#312E81" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
          <linearGradient id="vs-slot-glow" x1="205" y1="194" x2="355" y2="194" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="vs-check-circle" x1="244" y1="104" x2="316" y2="176" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <filter id="vs-soft-shadow" x="96" y="40" width="368" height="330" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#0F172A" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Subtle geometric grid ticks */}
        <g className="stroke-[#312E81]/12 dark:stroke-white/10" strokeWidth="1">
          <line x1="72" y1="108" x2="72" y2="320" strokeDasharray="3 7" />
          <line x1="488" y1="108" x2="488" y2="320" strokeDasharray="3 7" />
          <line x1="120" y1="364" x2="440" y2="364" strokeDasharray="3 7" />
        </g>

        {/* Concentric sphere orbit rings */}
        <circle cx="280" cy="208" r="154" stroke="url(#vs-sphere-ring)" strokeWidth="1.5" strokeOpacity="0.45" />
        <circle cx="280" cy="208" r="122" stroke="url(#vs-sphere-ring)" strokeWidth="1" strokeOpacity="0.28" strokeDasharray="5 6" />

        {/* Orbital accent nodes */}
        <circle cx="152" cy="122" r="5" fill="#06B6D4" />
        <circle cx="422" cy="148" r="4" fill="#7C3AED" />
        <circle cx="412" cy="298" r="5.5" fill="#4338CA" />
        <circle cx="138" cy="268" r="3.5" fill="#7C3AED" fillOpacity="0.7" />

        {/* Subtle floating secondary card — left */}
        <g transform="translate(54 150) rotate(-6)">
          <rect
            width="104"
            height="64"
            rx="12"
            className="fill-white dark:fill-[#1A2338] stroke-slate-200 dark:stroke-[#2D3B5C]"
            strokeWidth="1.25"
          />
          <rect x="14" y="16" width="24" height="6" rx="3" fill="#06B6D4" fillOpacity="0.85" />
          <rect x="14" y="30" width="74" height="6" rx="3" className="fill-slate-200 dark:fill-[#2D3B5C]" />
          <rect x="14" y="42" width="52" height="6" rx="3" className="fill-slate-200 dark:fill-[#2D3B5C]" />
        </g>

        {/* Subtle floating secondary card — right */}
        <g transform="translate(402 184) rotate(5)">
          <rect
            width="108"
            height="72"
            rx="12"
            className="fill-white dark:fill-[#1A2338] stroke-slate-200 dark:stroke-[#2D3B5C]"
            strokeWidth="1.25"
          />
          <rect x="16" y="18" width="14" height="28" rx="3" fill="#4338CA" />
          <rect x="38" y="26" width="14" height="20" rx="3" fill="#7C3AED" />
          <rect x="60" y="14" width="14" height="32" rx="3" fill="#06B6D4" />
          <rect x="82" y="30" width="10" height="16" rx="3" className="fill-slate-200 dark:fill-[#33415E]" />
          <rect x="16" y="54" width="76" height="5" rx="2.5" className="fill-slate-200 dark:fill-[#2D3B5C]" />
        </g>

        {/* Main Ballot Box + Sliding Ballot Card */}
        <g filter="url(#vs-soft-shadow)">
          {/* Sliding Digital Ballot Card */}
          <rect
            x="208"
            y="68"
            width="144"
            height="148"
            rx="14"
            className="fill-white dark:fill-[#1E2942] stroke-slate-200 dark:stroke-[#36466B]"
            strokeWidth="1.5"
          />
          {/* Card top accent bar */}
          <rect x="230" y="84" width="100" height="5" rx="2.5" fill="#06B6D4" fillOpacity="0.8" />
          {/* Checkmark emblem */}
          <circle cx="280" cy="134" r="30" fill="url(#vs-check-circle)" />
          <path
            d="M266.5 134.5L276 144L295 123.5"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Ballot choice lines */}
          <rect x="234" y="176" width="92" height="6" rx="3" className="fill-slate-200 dark:fill-[#33415E]" />
          <rect x="248" y="188" width="64" height="5" rx="2.5" className="fill-slate-100 dark:fill-[#293550]" />

          {/* Ballot Box Top Lid */}
          <path
            d="M168 186L392 186C399 186 405 190 408 196L412 204L148 204L152 196C155 190 161 186 168 186Z"
            fill="#4338CA"
          />
          {/* Slot Opening */}
          <rect x="196" y="191" width="168" height="8" rx="4" fill="#0B1020" />
          <rect x="200" y="193" width="160" height="4" rx="2" fill="url(#vs-slot-glow)" />

          {/* Ballot Box Body */}
          <rect x="148" y="202" width="264" height="132" rx="18" fill="url(#vs-box-front)" />
          {/* Subtle inner bevel stroke */}
          <rect
            x="156"
            y="210"
            width="248"
            height="116"
            rx="12"
            stroke="#FFFFFF"
            strokeOpacity="0.14"
            strokeWidth="1.25"
          />

          {/* Centered minimalist sphere emblem on box front */}
          <circle cx="280" cy="268" r="30" stroke="#7C3AED" strokeWidth="2.5" strokeOpacity="0.9" />
          <path
            d="M254 268C254 253.64 265.64 242 280 242"
            stroke="#22D3EE"
            strokeWidth="2.75"
            strokeLinecap="round"
          />
          <path
            d="M270 268.5L277 275.5L291 260"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle horizontal base reflection */}
          <rect x="190" y="346" width="180" height="6" rx="3" fill="#0F172A" fillOpacity="0.12" />
        </g>
      </svg>
    </div>
  );
};
