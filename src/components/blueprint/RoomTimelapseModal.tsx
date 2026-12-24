import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { BlueprintZone } from '../../utils/demoStorage';

interface RoomTimelapseModalProps {
  isOpen: boolean;
  zone: BlueprintZone | null;
  onClose: () => void;
}

interface TimelapseFrame {
  dayLabel: string;
  stageTitle: string;
  dateStamp: string;
  completion: number;
  note: string;
  themeBg: string;
  accent: string;
}

export const RoomTimelapseModal: React.FC<RoomTimelapseModalProps> = ({
  isOpen,
  zone,
  onClose,
}) => {
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setFrameIndex(0);
      setIsPlaying(true);
    }
  }, [isOpen, zone?.id]);

  useEffect(() => {
    if (!isOpen || !isPlaying) return;
    const interval = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % 5);
    }, 1200);
    return () => window.clearInterval(interval);
  }, [isOpen, isPlaying]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !zone) return null;

  const frames: TimelapseFrame[] = [
    {
      dayLabel: 'Day 1',
      stageTitle: 'Brickwork',
      dateStamp: '10 Nov 2026 • 10:15 AM IST',
      completion: 25,
      note: '9-inch clay brick masonry walls raised and cured.',
      themeBg: '#FEF3C7',
      accent: '#B45309',
    },
    {
      dayLabel: 'Day 14',
      stageTitle: 'Electrical & Plumbing',
      dateStamp: '24 Nov 2026 • 03:40 PM IST',
      completion: 45,
      note: 'Concealed PVC conduits and CPVC plumbing lines pressure-tested.',
      themeBg: '#E0F2FE',
      accent: '#0369A1',
    },
    {
      dayLabel: 'Day 28',
      stageTitle: 'Plastering',
      dateStamp: '08 Dec 2026 • 05:10 PM IST',
      completion: 70,
      note: '12mm internal cement-sand plastering leveled with plumb check.',
      themeBg: '#F1F5F9',
      accent: '#334155',
    },
    {
      dayLabel: 'Day 45',
      stageTitle: 'Putty & Paint',
      dateStamp: '20 Dec 2026 • 04:25 PM IST',
      completion: 88,
      note: 'Double-coat Birla white putty and primer applied evenly.',
      themeBg: '#ECFDF5',
      accent: '#059669',
    },
    {
      dayLabel: 'Today',
      stageTitle: zone.latestCapture
        ? `Verified: ${zone.latestCapture.detectedStage}`
        : `Current: ${zone.stage}`,
      dateStamp: zone.latestCapture?.capturedAtIst ?? '24 Dec 2026 • Live IST',
      completion: zone.progress,
      note:
        zone.latestCapture?.aiSummary ??
        `Current room status is "${zone.stage}" at ${zone.progress}% completion.`,
      themeBg: '#D1FAE5',
      accent: '#0A2E1F',
    },
  ];

  const currentFrame = frames[frameIndex] ?? frames[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Room Time-Lapse for ${zone.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl border border-[#E2EBE6] bg-white p-6 arch-shadow-lg">
        <div className="flex items-start justify-between gap-4 border-b border-[#E2EBE6] pb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
              <Sparkles className="h-3 w-3" />
              Auto Room Time-Lapse
            </span>
            <h2 className="mt-1.5 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
              {zone.name} — Construction Progression
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close time-lapse modal"
            className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Visual Frame Viewport */}
        <div
          style={{ backgroundColor: currentFrame.themeBg }}
          className="mt-4 rounded-xl border border-[#E2EBE6] p-6 transition-colors duration-300"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ backgroundColor: currentFrame.accent }}
              className="rounded-full px-3 py-1 font-[Plus_Jakarta_Sans] text-xs font-bold text-white"
            >
              {currentFrame.dayLabel}: {currentFrame.stageTitle}
            </span>
            <span className="rounded-full bg-white px-3 py-1 font-[Plus_Jakarta_Sans] text-xs font-extrabold text-[#0A2E1F] shadow-xs">
              {currentFrame.completion}% Complete
            </span>
          </div>

          {/* Architectural Stage Visual */}
          <div className="my-5 flex h-40 items-center justify-center rounded-xl border border-[#0A2E1F]/15 bg-white/80 p-4">
            <div className="text-center">
              <CheckCircle2
                style={{ color: currentFrame.accent }}
                className="mx-auto h-10 w-10"
              />
              <p className="mt-2 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
                {zone.name} • {currentFrame.stageTitle}
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#0A2E1F]/75">
                {currentFrame.note}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-[#0A2E1F]/75">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#10B981]" />
              {currentFrame.dateStamp}
            </span>
            <span>
              Frame {frameIndex + 1} of {frames.length}
            </span>
          </div>
        </div>

        {/* Scrubber & Play/Pause Controls */}
        <div className="mt-5 space-y-3">
          <input
            type="range"
            min={0}
            max={frames.length - 1}
            value={frameIndex}
            aria-label="Time-lapse timeline scrubber"
            onChange={(e) => {
              setIsPlaying(false);
              setFrameIndex(Number(e.target.value));
            }}
            className="w-full accent-[#10B981] cursor-pointer"
          />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A2E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#11422D] cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#10B981]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#10B981]" />
                  <span>Play Time-Lapse</span>
                </>
              )}
            </button>

            <div className="flex gap-1.5">
              {frames.map((f, idx) => (
                <button
                  key={f.dayLabel}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIndex(idx);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    frameIndex === idx
                      ? 'bg-[#10B981] text-white'
                      : 'bg-[#F7FAF8] text-[#0A2E1F]/70 hover:bg-[#E2EBE6]'
                  }`}
                >
                  {f.dayLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
