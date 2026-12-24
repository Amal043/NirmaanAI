import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
} from 'lucide-react';

type RoomId = 'hall' | 'kitchen' | 'bedroom' | 'balcony';

interface PhoneMilestone {
  id: RoomId;
  title: string;
  meta: string;
  status: 'verified' | 'in-progress' | 'alert';
  percent: number;
  gps: string;
}

const MILESTONES: PhoneMilestone[] = [
  {
    id: 'hall',
    title: 'Hall • Vitrified Tiling',
    meta: 'Verified Today, 4:15 PM',
    status: 'verified',
    percent: 100,
    gps: '19.0760° N, 72.8777° E',
  },
  {
    id: 'kitchen',
    title: 'Kitchen • Plastering 85%',
    meta: 'Verified Today, 5:42 PM',
    status: 'in-progress',
    percent: 85,
    gps: '19.0760° N, 72.8777° E',
  },
  {
    id: 'bedroom',
    title: 'Bedroom 1 • Concealed Wiring',
    meta: 'Verified Today, 2:30 PM',
    status: 'verified',
    percent: 100,
    gps: '19.0760° N, 72.8777° E',
  },
  {
    id: 'balcony',
    title: 'Balcony • -4 Cement Bags Alert',
    meta: 'Flagged Today, 1:18 PM',
    status: 'alert',
    percent: 40,
    gps: '19.0760° N, 72.8777° E',
  },
];

export const HeroBlueprintPreview: React.FC = () => {
  const [selectedId, setSelectedId] = useState<RoomId>('kitchen');
  const activeMilestone =
    MILESTONES.find((m) => m.id === selectedId) ?? MILESTONES[1];

  return (
    <div className="relative mx-auto flex w-full max-w-[600px] flex-col items-center justify-center gap-5 sm:min-h-[490px] sm:flex-row sm:gap-0">
      {/* Soft Radial Backdrop Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-3xl bg-gradient-to-br from-[#10B981]/12 via-[#F7FAF8] to-[#0A2E1F]/10 blur-xl"
      />

      {/* Left/Center: Architectural Building & Construction Scene (Gentle Float) */}
      <div className="animate-float-vertical-slow relative w-full overflow-hidden rounded-3xl border border-[#E2EBE6] bg-gradient-to-b from-[#ECFDF5] via-[#F7FAF8] to-[#E2EBE6]/60 p-3 arch-shadow-lg sm:mr-20 sm:w-[78%]">
        <svg
          viewBox="0 0 520 400"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Modern Indian residential building under construction with tower crane"
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6F4EE" />
              <stop offset="100%" stopColor="#F7FAF8" />
            </linearGradient>
            <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0A2E1F" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Sky & Subtle Blueprint Horizon */}
          <rect width="520" height="400" rx="16" fill="url(#skyGrad)" />
          <circle cx="430" cy="68" r="32" fill="#F59E0B" fillOpacity="0.18" />
          <circle cx="430" cy="68" r="20" fill="#F59E0B" fillOpacity="0.3" />

          {/* Tower Crane (Background Right-Center) */}
          <g stroke="#0A2E1F" strokeWidth="2.5" fill="none">
            {/* Crane Mast */}
            <rect x="338" y="64" width="14" height="270" fill="#0A2E1F" fillOpacity="0.1" />
            <line x1="338" y1="90" x2="352" y2="110" />
            <line x1="352" y1="90" x2="338" y2="110" />
            <line x1="338" y1="130" x2="352" y2="150" />
            <line x1="352" y1="130" x2="338" y2="150" />
            {/* Crane Jib */}
            <path d="M 150 64 H 415 L 345 40 Z" fill="#10B981" fillOpacity="0.15" />
            {/* Counterweight */}
            <rect x="390" y="64" width="24" height="14" fill="#0A2E1F" />
            {/* Hook & Suspended Beam */}
            <line x1="210" y1="64" x2="210" y2="112" strokeDasharray="3 2" />
            <rect x="184" y="112" width="52" height="8" rx="2" fill="#F59E0B" stroke="#0A2E1F" />
          </g>

          {/* Ground Foundation */}
          <rect x="24" y="334" width="472" height="18" rx="4" fill="#0A2E1F" />
          <rect x="36" y="324" width="320" height="10" fill="#11422D" />

          {/* Main Modern 3-Story Building Under Construction */}
          {/* Ground Floor (Finished Modern Facade) */}
          <rect x="64" y="252" width="250" height="72" fill="#FFFFFF" stroke="#0A2E1F" strokeWidth="2.5" />
          <rect x="82" y="268" width="76" height="44" rx="3" fill="url(#glassGrad)" stroke="#0A2E1F" strokeWidth="2" />
          <rect x="174" y="268" width="54" height="56" rx="3" fill="#0A2E1F" />
          <rect x="242" y="268" width="54" height="44" rx="3" fill="url(#glassGrad)" stroke="#0A2E1F" strokeWidth="2" />
          {/* Porch Canopy */}
          <rect x="56" y="244" width="266" height="10" rx="2" fill="#0A2E1F" />

          {/* 1st Floor (Plastering & Balcony Railing) */}
          <rect x="64" y="176" width="250" height="68" fill="#F7FAF8" stroke="#0A2E1F" strokeWidth="2.5" />
          <rect x="82" y="190" width="90" height="40" rx="3" fill="url(#glassGrad)" stroke="#0A2E1F" strokeWidth="2" />
          <rect x="190" y="190" width="106" height="40" rx="3" fill="#E2EBE6" stroke="#0A2E1F" strokeWidth="2" />
          {/* Balcony Glass Railing */}
          <rect x="184" y="220" width="118" height="24" fill="#10B981" fillOpacity="0.18" stroke="#10B981" strokeWidth="1.75" />
          {/* Floor Slab */}
          <rect x="58" y="168" width="262" height="9" rx="2" fill="#11422D" />

          {/* 2nd Floor (Active Brickwork & RCC Columns) */}
          <rect x="64" y="102" width="14" height="66" fill="#94A3B8" stroke="#0A2E1F" strokeWidth="2" />
          <rect x="180" y="102" width="14" height="66" fill="#94A3B8" stroke="#0A2E1F" strokeWidth="2" />
          <rect x="300" y="102" width="14" height="66" fill="#94A3B8" stroke="#0A2E1F" strokeWidth="2" />
          {/* Red Clay Brickwork Wall Section */}
          <rect x="78" y="118" width="102" height="50" fill="#B45309" fillOpacity="0.82" stroke="#0A2E1F" strokeWidth="2" />
          <line x1="78" y1="134" x2="180" y2="134" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="78" y1="150" x2="180" y2="150" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.6" />
          {/* Top Formwork / Shuttering */}
          <rect x="58" y="96" width="262" height="8" rx="2" fill="#F59E0B" stroke="#0A2E1F" strokeWidth="1.5" />

          {/* Scaffolding Grid on Left Side */}
          <g stroke="#0A2E1F" strokeWidth="1.5" strokeOpacity="0.45">
            <line x1="48" y1="96" x2="48" y2="324" />
            <line x1="48" y1="145" x2="64" y2="145" />
            <line x1="48" y1="210" x2="64" y2="210" />
            <line x1="48" y1="275" x2="64" y2="275" />
          </g>

          {/* Landscaping Trees */}
          <circle cx="38" cy="308" r="16" fill="#10B981" fillOpacity="0.8" />
          <rect x="36" y="314" width="4" height="14" fill="#0A2E1F" />
        </svg>

        {/* Bottom Site Telemetry Pill inside Building Card */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0A2E1F] px-3.5 py-2 text-[11px] text-white">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            Plot 42 • Indiranagar Site
          </span>
          <span className="text-[#34D399] font-semibold">
            GPS Locked • Live AI Feed
          </span>
        </div>
      </div>

      {/* Right Foreground: Floating Smartphone Mockup (Moves Top & Bottom) */}
      <div className="animate-float-vertical relative z-20 w-full max-w-[285px] shrink-0 rounded-[2rem] border-[6px] border-[#0A2E1F] bg-white p-3 arch-shadow-lg sm:-ml-28 sm:w-[270px]">
        {/* Phone Notch */}
        <div className="mx-auto mb-2.5 h-4 w-24 rounded-full bg-[#0A2E1F]" />

        {/* App Header */}
        <div className="flex items-center justify-between border-b border-[#E2EBE6] pb-2">
          <div>
            <p className="font-[Plus_Jakarta_Sans] text-xs font-extrabold text-[#0A2E1F]">
              Nirmaan<span className="text-[#10B981]">AI</span>
            </p>
            <p className="text-[10px] font-medium text-[#0A2E1F]/60">
              Site #NA-42 • Today
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-bold text-[#059669]">
            <Camera className="h-2.5 w-2.5" />
            Live
          </span>
        </div>

        {/* Active Room Progress Highlight */}
        <div className="mt-2.5 rounded-xl bg-[#0A2E1F] p-2.5 text-white">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-semibold text-[#34D399]">
              Selected Room Status
            </span>
            <span className="font-bold">{activeMilestone.percent}%</span>
          </div>
          <p className="mt-1 truncate font-[Plus_Jakarta_Sans] text-xs font-bold">
            {activeMilestone.title}
          </p>
          <p className="mt-1 flex items-center gap-1 text-[10px] text-white/70">
            <MapPin className="h-2.5 w-2.5 text-[#10B981]" />
            {activeMilestone.gps}
          </p>
        </div>

        {/* Interactive Milestone Timeline */}
        <div className="mt-2.5 space-y-1.5">
          {MILESTONES.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`flex w-full items-start gap-2 rounded-xl border p-2 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#0A2E1F] bg-[#F7FAF8] shadow-xs'
                    : 'border-[#E2EBE6] bg-white hover:bg-[#F7FAF8]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {item.status === 'verified' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                  ) : item.status === 'in-progress' ? (
                    <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-[#0A2E1F]">
                    {item.title}
                  </p>
                  <p className="text-[9px] text-[#0A2E1F]/60">{item.meta}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom CTA inside Phone */}
        <Link
          to="/dashboard"
          className="mt-3 block w-full rounded-xl bg-[#10B981] py-2 text-center text-[11px] font-bold text-white transition-colors hover:bg-[#059669]"
        >
          Open Live Site Workspace
        </Link>
      </div>
    </div>
  );
};
