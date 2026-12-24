import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Mic,
  MicOff,
  Printer,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  BlueprintZone,
  computeCementMismatch,
  DprReportEntry,
  LaborPayrollState,
  MaterialStockState,
} from '../../utils/demoStorage';
import { validateVoiceTranscript } from '../../utils/validation';

interface DailyReportsPanelProps {
  zones: BlueprintZone[];
  materialState: MaterialStockState;
  laborState: LaborPayrollState;
  dprHistory: DprReportEntry[];
  onSaveDpr: (entry: DprReportEntry) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

const SAMPLE_HINGLISH_NOTE =
  'Aaj hall ka plastering 85% complete ho gaya, 4 mistri aur 6 helper aaye the, 12 bag cement use hua, kal kitchen tiling start karenge';

function formatIstDateTime(date: Date): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

function extractBulletsFromTranscript(transcript: string): string[] {
  const parts = transcript
    .split(/[.,;\n]+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (parts.length > 0) {
    return parts.slice(0, 8);
  }
  return [transcript.trim()];
}

export const DailyReportsPanel: React.FC<DailyReportsPanelProps> = ({
  zones,
  materialState,
  laborState,
  dprHistory,
  onSaveDpr,
}) => {
  const [speechLang, setSpeechLang] = useState<'en-IN' | 'hi-IN'>('hi-IN');
  const [isRecording, setIsRecording] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [activeDpr, setActiveDpr] = useState<DprReportEntry | null>(
    dprHistory[0] ?? null,
  );
  const [copiedToast, setCopiedToast] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopRecording = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  const handleStartVoiceRecording = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setSpeechError(null);
    setFormError(null);

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpeechError(
        'Web Speech API is not available in this browser. Click "Load Sample Hinglish Voice Note" to test.',
      );
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = speechLang;
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        const collected: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i]?.[0]?.transcript;
          if (item) collected.push(item);
        }
        const combined = collected.join(' ').trim().slice(0, 600);
        if (combined) {
          setTranscript(combined);
        }
      };

      recognition.onerror = () => {
        setSpeechError(
          'Microphone unavailable or permission denied. Use the sample Hinglish note or type directly.',
        );
        stopRecording();
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);

      // Auto-stop after 15 seconds
      timerRef.current = window.setTimeout(() => {
        stopRecording();
      }, 15000);
    } catch {
      setSpeechError(
        'Could not start voice recording. Use the sample Hinglish note below.',
      );
      stopRecording();
    }
  };

  const handleLoadSampleNote = () => {
    stopRecording();
    setSpeechError(null);
    setFormError(null);
    setTranscript(SAMPLE_HINGLISH_NOTE);
  };

  const handleGenerateDpr = (e: React.FormEvent) => {
    e.preventDefault();
    const { sanitized, error } = validateVoiceTranscript(transcript);
    if (error) {
      setFormError(error);
      return;
    }

    setFormError(null);
    const totalZones = zones.length;
    const overallCompletion =
      totalZones > 0
        ? Math.round(
            zones.reduce((sum, z) => sum + z.progress, 0) / totalZones,
          )
        : 0;
    const completedZones = zones.filter((z) => z.status === 'completed').length;
    const inProgressZones = zones.filter(
      (z) => z.status === 'in-progress',
    ).length;
    const delayedZones = zones.filter((z) => z.status === 'delayed').length;

    const cementItem = materialState.items.find((i) => i.id === 'cement');
    const cementUsedToday = cementItem?.usedToday ?? 0;
    const mismatch = computeCementMismatch(cementUsedToday, zones);

    const workersPresent = laborState.trades.reduce(
      (sum, t) => sum + t.count,
      0,
    );
    const wageBurn = laborState.trades.reduce(
      (sum, t) => sum + t.count * t.dailyWage,
      0,
    );

    const entry: DprReportEntry = {
      id: `dpr-${Date.now()}`,
      dateIst: formatIstDateTime(new Date()),
      overallCompletion,
      voiceBullets: extractBulletsFromTranscript(sanitized),
      completedZones,
      inProgressZones,
      delayedZones,
      cementUsedToday,
      cementMismatchAlert: mismatch.isMismatch,
      workersPresent,
      wageBurn,
      rawTranscript: sanitized,
    };

    setActiveDpr(entry);
    onSaveDpr(entry);
  };

  const handleCopyWhatsApp = async () => {
    if (!activeDpr) return;

    const bulletsText = activeDpr.voiceBullets
      .map((b) => `• ${b}`)
      .join('\n');

    const whatsappText = [
      `🏗️ *NirmaanAI Verified Daily Progress Report*`,
      `📅 ${activeDpr.dateIst}`,
      `📊 Overall Site Completion: *${activeDpr.overallCompletion}%*`,
      ``,
      `🎙️ *Site Voice Summary:*`,
      bulletsText,
      ``,
      `📐 *Blueprint Status:*`,
      `✅ Completed: ${activeDpr.completedZones} | 🟡 In Progress: ${activeDpr.inProgressZones} | 🔴 Alerts: ${activeDpr.delayedZones}`,
      ``,
      `🧱 *Material Guard:*`,
      `Cement Used Today: ${activeDpr.cementUsedToday} Bags ${
        activeDpr.cementMismatchAlert
          ? '⚠️ (THEFT/LEAKAGE MISMATCH FLAGGED)'
          : '✅ (Within Norm)'
      }`,
      ``,
      `👷 *Labor & Dihadi:*`,
      `${activeDpr.workersPresent} Workers Present | Wage Burn: ₹${activeDpr.wageBurn.toLocaleString('en-IN')}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2500);
    } catch {
      setFormError('Clipboard access blocked. Please copy manually.');
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Voice Note Capture Studio (Hidden during Print) */}
      <div className="no-print rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EBE6] pb-4">
          <div>
            <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
              Zero-Typing Voice-to-DPR Studio
            </h2>
            <p className="text-xs text-[#0A2E1F]/65">
              Speak a 15-second Hindi, Hinglish, or English update—NirmaanAI
              merges blueprint, stock, and labor metrics automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Voice recognition language"
              value={speechLang}
              onChange={(e) =>
                setSpeechLang(e.target.value as 'en-IN' | 'hi-IN')
              }
              className="rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3 py-2 text-xs font-semibold text-[#0A2E1F] outline-none focus:border-[#10B981]"
            >
              <option value="hi-IN">Hindi (hi-IN)</option>
              <option value="en-IN">English India (en-IN)</option>
            </select>

            <button
              type="button"
              onClick={handleStartVoiceRecording}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer ${
                isRecording
                  ? 'bg-[#EF4444] hover:bg-[#DC2626]'
                  : 'bg-[#10B981] hover:bg-[#059669]'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="h-4 w-4" />
                  <span>Stop Recording</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  <span>Record 15-Sec Site Voice Note</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLoadSampleNote}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-2 text-xs font-semibold text-[#0A2E1F] hover:bg-white cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
              <span>Load Sample Hinglish Voice Note (Investor Demo)</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleGenerateDpr} noValidate className="mt-4 space-y-3">
          {speechError && (
            <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3.5 py-2.5 text-xs font-medium text-[#B45309]">
              {speechError}
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="voice-transcript"
                className="text-xs font-semibold text-[#0A2E1F]"
              >
                Supervisor Voice Transcript (Editable)
              </label>
              <span className="text-[11px] text-[#0A2E1F]/55">
                {transcript.length}/600 chars
              </span>
            </div>
            <textarea
              id="voice-transcript"
              rows={3}
              maxLength={600}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Record a 15-second voice note or click 'Load Sample Hinglish Voice Note'..."
              className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-3.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981] focus:bg-white"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A2E1F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#11422D] cursor-pointer"
            >
              <FileText className="h-4 w-4 text-[#10B981]" />
              <span>Generate Verified DPR</span>
            </button>
          </div>
        </form>
      </div>

      {/* Auto-Generated Structured DPR Card (Printable) */}
      {activeDpr && (
        <div className="print-container rounded-2xl border border-[#E2EBE6] bg-white p-6 sm:p-8 arch-shadow">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2EBE6] pb-5">
            <div>
              <span className="inline-block rounded-full bg-[#10B981]/15 px-3 py-1 text-[11px] font-bold text-[#059669]">
                NirmaanAI Verified Daily Progress Report
              </span>
              <h3 className="mt-2 font-[Plus_Jakarta_Sans] text-xl font-extrabold text-[#0A2E1F]">
                Site Summary • {activeDpr.dateIst}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 no-print">
              <button
                type="button"
                onClick={() => void handleCopyWhatsApp()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
              >
                {copiedToast ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy WhatsApp Summary</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-white cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Print / Save as PDF</span>
              </button>
            </div>
          </div>

          {/* 4-Column Executive Snapshot */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E2EBE6] bg-[#0A2E1F] p-4 text-white">
              <p className="text-[11px] font-semibold uppercase text-white/70">
                Blueprint Completion
              </p>
              <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold text-[#10B981]">
                {activeDpr.overallCompletion}%
              </p>
            </div>

            <div className="rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-4">
              <p className="text-[11px] font-semibold uppercase text-[#0A2E1F]/60">
                Zone Breakdown
              </p>
              <p className="mt-1 text-xs font-bold text-[#0A2E1F]">
                <span className="text-[#059669]">
                  {activeDpr.completedZones} Done
                </span>{' '}
                •{' '}
                <span className="text-[#B45309]">
                  {activeDpr.inProgressZones} Active
                </span>{' '}
                •{' '}
                <span className="text-[#DC2626]">
                  {activeDpr.delayedZones} Alert
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-4">
              <p className="text-[11px] font-semibold uppercase text-[#0A2E1F]/60">
                Cement &amp; Theft Guard
              </p>
              <p className="mt-1 font-[Plus_Jakarta_Sans] text-lg font-extrabold text-[#0A2E1F]">
                {activeDpr.cementUsedToday} Bags
              </p>
              <p
                className={`text-[11px] font-bold ${
                  activeDpr.cementMismatchAlert
                    ? 'text-[#DC2626]'
                    : 'text-[#059669]'
                }`}
              >
                {activeDpr.cementMismatchAlert
                  ? 'Mismatch Alert Active'
                  : 'Verified Within Norm'}
              </p>
            </div>

            <div className="rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-4">
              <p className="text-[11px] font-semibold uppercase text-[#0A2E1F]/60">
                Labor &amp; Wage Burn
              </p>
              <p className="mt-1 font-[Plus_Jakarta_Sans] text-lg font-extrabold text-[#0A2E1F]">
                ₹{activeDpr.wageBurn.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-[#0A2E1F]/65">
                {activeDpr.workersPresent} workers present
              </p>
            </div>
          </div>

          {/* Voice Note Summary Bullets */}
          <div className="mt-6 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-5">
            <h4 className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0A2E1F]">
              Supervisor Voice Note Summary
            </h4>
            <ul className="mt-3 space-y-2">
              {activeDpr.voiceBullets.map((bullet, idx) => (
                <li
                  key={`${activeDpr.id}-${idx}`}
                  className="flex items-start gap-2 text-sm text-[#0A2E1F]/85"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#10B981]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* DPR History (Hidden during Print) */}
      {dprHistory.length > 0 && (
        <div className="no-print rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow">
          <h3 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
            Generated DPR Archive ({dprHistory.length})
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dprHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveDpr(item)}
                className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  activeDpr?.id === item.id
                    ? 'border-[#0A2E1F] bg-[#F7FAF8]'
                    : 'border-[#E2EBE6] bg-white hover:bg-[#F7FAF8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0A2E1F]">
                    {item.dateIst}
                  </span>
                  <span className="rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-bold text-[#059669]">
                    {item.overallCompletion}%
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#0A2E1F]/70">
                  {item.rawTranscript}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
