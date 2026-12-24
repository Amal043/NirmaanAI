import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Fingerprint,
  Lock,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BlueprintZone,
  CaptureLogEntry,
  ConstructionStage,
} from '../../utils/demoStorage';
import {
  analyzeSitePhoto,
  DemoSampleStageKey,
  VisionAnalysisResult,
} from '../../services/visionAnalysis';

interface CaptureProgressModalProps {
  isOpen: boolean;
  zone: BlueprintZone | null;
  onClose: () => void;
  onVerified: (zoneId: string, log: CaptureLogEntry) => void;
}

type CaptureTab = 'camera' | 'demo';

const CLAIMABLE_STAGES: ConstructionStage[] = [
  'Brickwork',
  'Electrical & Plumbing',
  'Plastering',
  'Putty & Paint',
  'Flooring & Tiles',
  'Completed',
];

const DEMO_CARDS: Array<{
  key: DemoSampleStageKey;
  title: string;
  subtitle: string;
  accent: string;
  bg: string;
}> = [
  {
    key: 'bare-brickwork',
    title: 'Bare Brickwork',
    subtitle: 'Exposed clay brick masonry & mortar joints',
    accent: '#B45309',
    bg: '#FEF3C7',
  },
  {
    key: 'plastering-progress',
    title: 'Plastering In Progress',
    subtitle: 'Cement-sand wall plaster partially cured',
    accent: '#0369A1',
    bg: '#E0F2FE',
  },
  {
    key: 'putty-paint',
    title: 'Putty & Paint',
    subtitle: 'Double-coat white putty & primer finish',
    accent: '#059669',
    bg: '#D1FAE5',
  },
  {
    key: 'flooring-complete',
    title: 'Flooring Complete',
    subtitle: 'Vitrified tiles, skirting & final coat done',
    accent: '#0A2E1F',
    bg: '#DCFCE7',
  },
];

const FALLBACK_GPS_LABEL = 'Demo Site GPS: 22.8046° N, 86.2029° E (Simulated)';

async function computeSha256Hex(base64: string): Promise<string> {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function formatIstTimestamp(date: Date): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

function renderDemoStageToCanvas(
  sampleKey: DemoSampleStageKey,
  zoneName: string,
): { dataUrl: string; base64: string } {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#F7FAF8';
    ctx.fillRect(0, 0, 640, 400);

    if (sampleKey === 'bare-brickwork') {
      ctx.fillStyle = '#9A3412';
      ctx.fillRect(40, 40, 560, 280);
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 3;
      for (let row = 0; row < 7; row += 1) {
        const y = 40 + row * 40;
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(600, y);
        ctx.stroke();
        const offset = row % 2 === 0 ? 0 : 40;
        for (let col = 40 + offset; col < 600; col += 80) {
          ctx.beginPath();
          ctx.moveTo(col, y);
          ctx.lineTo(col, y + 40);
          ctx.stroke();
        }
      }
    } else if (sampleKey === 'plastering-progress') {
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(40, 40, 560, 280);
      ctx.fillStyle = '#9A3412';
      ctx.fillRect(410, 40, 190, 130);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(40, 240, 560, 80);
    } else if (sampleKey === 'putty-paint') {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(40, 40, 560, 280);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 4;
      ctx.strokeRect(40, 40, 560, 280);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(40, 270, 560, 50);
    } else {
      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(40, 40, 560, 280);
      ctx.strokeStyle = '#A7F3D0';
      ctx.lineWidth = 2;
      for (let x = 40; x <= 600; x += 70) {
        ctx.beginPath();
        ctx.moveTo(x, 40);
        ctx.lineTo(x, 320);
        ctx.stroke();
      }
      for (let y = 40; y <= 320; y += 70) {
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(600, y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#0A2E1F';
    ctx.fillRect(40, 336, 560, 42);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`NirmaanAI Demo Frame • ${zoneName} • ${sampleKey}`, 56, 362);
  }

  const dataUrl = canvas.toDataURL('image/png');
  const base64 = dataUrl.split(',')[1] ?? '';
  return { dataUrl, base64 };
}

export const CaptureProgressModal: React.FC<CaptureProgressModalProps> = ({
  isOpen,
  zone,
  onClose,
  onVerified,
}) => {
  const [activeTab, setActiveTab] = useState<CaptureTab>('camera');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const [gpsLabel, setGpsLabel] = useState<string>('Acquiring GPS lock...');
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(
    null,
  );
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);
  const [capturedMimeType, setCapturedMimeType] = useState<
    'image/jpeg' | 'image/png'
  >('image/jpeg');
  const [capturedAtIst, setCapturedAtIst] = useState<string>('');
  const [sha256Hash, setSha256Hash] = useState<string>('');
  const [isDuplicateHash, setIsDuplicateHash] = useState(false);
  const [selectedDemoKey, setSelectedDemoKey] = useState<
    DemoSampleStageKey | undefined
  >(undefined);

  const [claimedStage, setClaimedStage] =
    useState<ConstructionStage>('Plastering');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<VisionAnalysisResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCameraTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    stopCameraTracks();
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Live camera is not supported in this browser. Switch to Investor Demo Mode.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraReady(true);
    } catch {
      setCameraError(
        'Camera permission denied or no camera device found. Use Investor Demo Mode below.',
      );
    }
  }, [stopCameraTracks]);

  // Reset state & acquire GPS on modal open; guarantee stream cleanup on close/unmount
  useEffect(() => {
    if (!isOpen || !zone) {
      stopCameraTracks();
      return;
    }

    setActiveTab('camera');
    setCapturedPreviewUrl(null);
    setCapturedBase64(null);
    setCapturedAtIst('');
    setSha256Hash('');
    setIsDuplicateHash(false);
    setSelectedDemoKey(undefined);
    setAnalysisResult(null);
    setAnalyzing(false);
    setClaimedStage(
      CLAIMABLE_STAGES.includes(zone.stage) ? zone.stage : 'Plastering',
    );

    if (navigator.geolocation) {
      setGpsLabel('Acquiring GPS lock...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(4);
          const lng = pos.coords.longitude.toFixed(4);
          setGpsLabel(`GPS Locked: ${lat}° N, ${lng}° E`);
        },
        () => {
          setGpsLabel(FALLBACK_GPS_LABEL);
        },
        { enableHighAccuracy: true, timeout: 5000 },
      );
    } else {
      setGpsLabel(FALLBACK_GPS_LABEL);
    }

    return () => {
      stopCameraTracks();
    };
  }, [isOpen, zone, stopCameraTracks]);

  // Start or stop camera when switching tabs or retaking photo
  useEffect(() => {
    if (!isOpen) return;
    if (activeTab === 'camera' && !capturedPreviewUrl) {
      void startCamera();
    } else {
      stopCameraTracks();
    }
  }, [isOpen, activeTab, capturedPreviewUrl, startCamera, stopCameraTracks]);

  // Escape key closes modal safely
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopCameraTracks();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, stopCameraTracks]);

  if (!isOpen || !zone) return null;

  const finalizeCapturedFrame = async (
    previewUrl: string,
    base64: string,
    mimeType: 'image/jpeg' | 'image/png',
    demoKey?: DemoSampleStageKey,
  ) => {
    const hash = await computeSha256Hex(base64);
    const duplicate = Boolean(zone.captureHashes?.includes(hash));

    setCapturedPreviewUrl(previewUrl);
    setCapturedBase64(base64);
    setCapturedMimeType(mimeType);
    setCapturedAtIst(formatIstTimestamp(new Date()));
    setSha256Hash(hash);
    setIsDuplicateHash(duplicate);
    setSelectedDemoKey(demoKey);
    setAnalysisResult(null);
  };

  const handleSnapLivePhoto = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = dataUrl.split(',')[1] ?? '';

    stopCameraTracks();
    await finalizeCapturedFrame(dataUrl, base64, 'image/jpeg', undefined);
  };

  const handleSelectDemoCard = async (sampleKey: DemoSampleStageKey) => {
    const { dataUrl, base64 } = renderDemoStageToCanvas(sampleKey, zone.name);
    await finalizeCapturedFrame(dataUrl, base64, 'image/png', sampleKey);
  };

  const handleRetake = () => {
    setCapturedPreviewUrl(null);
    setCapturedBase64(null);
    setSha256Hash('');
    setIsDuplicateHash(false);
    setSelectedDemoKey(undefined);
    setAnalysisResult(null);
  };

  const handleRunVerification = async () => {
    if (!capturedBase64) return;
    setAnalyzing(true);

    const result = await analyzeSitePhoto({
      imageBase64: capturedBase64,
      mimeType: capturedMimeType,
      claimedStage,
      zoneName: zone.name,
      demoSampleKey: selectedDemoKey,
    });

    setAnalyzing(false);
    setAnalysisResult(result);

    const logEntry: CaptureLogEntry = {
      id: `cap-${Date.now()}`,
      capturedAtIst: capturedAtIst || formatIstTimestamp(new Date()),
      gpsLabel,
      sha256Hash,
      claimedStage,
      detectedStage: result.detectedStage,
      completionPercent: result.completionPercent,
      recommendedStatus: result.recommendedStatus,
      mismatchAlert: result.mismatchAlert,
      confidenceScore: result.confidenceScore,
      aiSummary: result.aiSummary,
      source: result.source,
    };

    onVerified(zone.id, logEntry);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Capture Live Progress for ${zone.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopCameraTracks();
          onClose();
        }
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E2EBE6] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0A2E1F] px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                <Lock className="h-3 w-3" />
                Gallery Disabled • Anti-Fraud Trust Lock
              </span>
            </div>
            <h2 className="mt-2 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F] sm:text-xl">
              Verify Progress: {zone.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCameraTracks();
              onClose();
            }}
            aria-label="Close capture modal"
            className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div
          className="mt-4 inline-flex rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-1"
          role="tablist"
          aria-label="Capture Source Mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'camera'}
            onClick={() => {
              setActiveTab('camera');
              handleRetake();
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'camera'
                ? 'bg-[#0A2E1F] text-white shadow-sm'
                : 'text-[#0A2E1F]/70 hover:text-[#0A2E1F]'
            }`}
          >
            <Camera className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Live Camera</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'demo'}
            onClick={() => {
              setActiveTab('demo');
              handleRetake();
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'demo'
                ? 'bg-[#0A2E1F] text-white shadow-sm'
                : 'text-[#0A2E1F]/70 hover:text-[#0A2E1F]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Investor Demo Mode</span>
          </button>
        </div>

        {/* Capture Surface */}
        <div className="mt-4">
          {capturedPreviewUrl ? (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-xl border border-[#E2EBE6] bg-[#0A2E1F]">
                <img
                  src={capturedPreviewUrl}
                  alt="Captured site verification frame"
                  className="mx-auto max-h-64 w-full object-contain"
                />
                <button
                  type="button"
                  onClick={handleRetake}
                  className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#0A2E1F] shadow-sm hover:bg-white cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retake</span>
                </button>
              </div>

              {/* Forensic Metadata Strip */}
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-3 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-1.5 text-[#0A2E1F]/80">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span className="truncate">{gpsLabel}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#0A2E1F]/80">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span className="truncate">{capturedAtIst}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#0A2E1F]/80">
                  <Fingerprint className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span className="truncate font-mono text-[11px]">
                    SHA-256: {sha256Hash.slice(0, 12)}…
                  </span>
                </div>
              </div>

              {isDuplicateHash && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3.5 py-2.5 text-xs font-semibold text-[#B45309]"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Duplicate Photo Hash Detected: This exact image was already
                    submitted for {zone.name}.
                  </span>
                </div>
              )}
            </div>
          ) : activeTab === 'camera' ? (
            <div className="overflow-hidden rounded-xl border border-[#E2EBE6] bg-[#0A2E1F] p-3 text-white">
              {cameraError ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center p-6 text-center">
                  <ShieldAlert className="h-8 w-8 text-[#F59E0B]" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    {cameraError}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('demo')}
                    className="mt-4 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                  >
                    Switch to Investor Demo Mode
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-56 w-full rounded-lg bg-black/50 object-cover"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-white/75">
                      <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
                      {gpsLabel}
                    </span>
                    <button
                      type="button"
                      disabled={!cameraReady}
                      onClick={handleSnapLivePhoto}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] disabled:opacity-50 cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Snap Verified Photo</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DEMO_CARDS.map((card) => (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => void handleSelectDemoCard(card.key)}
                  className="flex items-start gap-3 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-3.5 text-left transition-all hover:border-[#10B981] hover:bg-white cursor-pointer"
                >
                  <span
                    style={{ backgroundColor: card.bg, color: card.accent }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-[Plus_Jakarta_Sans] text-xs font-extrabold"
                  >
                    AI
                  </span>
                  <div>
                    <p className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0A2E1F]">
                      {card.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#0A2E1F]/70">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Supervisor Claim + Run AI Verification */}
        <div className="mt-5 space-y-4 border-t border-[#E2EBE6] pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
            <div>
              <label
                htmlFor="claimed-stage-select"
                className="block text-xs font-semibold text-[#0A2E1F]"
              >
                Supervisor Claimed Stage
              </label>
              <select
                id="claimed-stage-select"
                value={claimedStage}
                onChange={(e) =>
                  setClaimedStage(e.target.value as ConstructionStage)
                }
                className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-2.5 text-sm font-medium text-[#0A2E1F] outline-none focus:border-[#10B981]"
              >
                {CLAIMABLE_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={!capturedBase64 || analyzing}
              onClick={() => void handleRunVerification()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#059669] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {analyzing ? 'AI Analyzing Site Photo...' : 'Run AI Verification'}
              </span>
            </button>
          </div>

          {/* AI Verification Result */}
          {analysisResult && (
            <div
              className={`rounded-xl border p-4 ${
                analysisResult.mismatchAlert
                  ? 'border-[#EF4444]/40 bg-[#EF4444]/10'
                  : 'border-[#10B981]/40 bg-[#10B981]/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {analysisResult.mismatchAlert ? (
                    <ShieldAlert className="h-5 w-5 text-[#DC2626]" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                  )}
                  <span
                    className={`font-[Plus_Jakarta_Sans] text-sm font-bold ${
                      analysisResult.mismatchAlert
                        ? 'text-[#DC2626]'
                        : 'text-[#059669]'
                    }`}
                  >
                    {analysisResult.mismatchAlert
                      ? 'Red Mismatch / Fraud Alert Flagged'
                      : 'AI Verification Complete'}
                  </span>
                </div>

                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0A2E1F]">
                  {analysisResult.source === 'live-gemini'
                    ? 'Live Gemini 3.5 Flash-Lite'
                    : 'Simulated AI • Add GEMINI_API_KEY for Live Vision'}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#0A2E1F]/85">
                {analysisResult.aiSummary}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#0A2E1F]/10 pt-2.5 text-xs font-semibold text-[#0A2E1F]">
                <span>
                  Detected: {analysisResult.detectedStage} (
                  {analysisResult.completionPercent}%) • Confidence:{' '}
                  {analysisResult.confidenceScore}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    stopCameraTracks();
                    onClose();
                  }}
                  className="rounded-lg bg-[#0A2E1F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#11422D] cursor-pointer"
                >
                  Done &amp; View Blueprint
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
