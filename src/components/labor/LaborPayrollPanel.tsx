import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Plus,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  KhataEntry,
  LaborPayrollState,
} from '../../utils/demoStorage';
import {
  validatePositiveNumber,
  validateSafeLabel,
} from '../../utils/validation';

interface LaborPayrollPanelProps {
  laborState: LaborPayrollState;
  onUpdateLaborState: (next: LaborPayrollState) => void;
}

function formatIstStamp(date: Date): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

export const LaborPayrollPanel: React.FC<LaborPayrollPanelProps> = ({
  laborState,
  onUpdateLaborState,
}) => {
  // Morning Group Photo Modal
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Contractor Khata Form
  const [contractorName, setContractorName] = useState('Ramesh Thekedar');
  const [advanceDate, setAdvanceDate] = useState(
    () => new Date().toISOString().split('T')[0],
  );
  const [advanceAmount, setAdvanceAmount] = useState('');
  const [advanceNote, setAdvanceNote] = useState('');
  const [khataError, setKhataError] = useState<string | null>(null);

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

  const startGroupCamera = useCallback(async () => {
    stopCameraTracks();
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera not supported in this browser. Use Demo Crew Photo below.',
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
        'Camera permission denied or unavailable. Use Demo Crew Photo below.',
      );
    }
  }, [stopCameraTracks]);

  useEffect(() => {
    if (photoModalOpen) {
      void startGroupCamera();
    } else {
      stopCameraTracks();
    }
    return () => {
      stopCameraTracks();
    };
  }, [photoModalOpen, startGroupCamera, stopCameraTracks]);

  const totalWorkers = laborState.trades.reduce((sum, t) => sum + t.count, 0);
  const todayWageBurn = laborState.trades.reduce(
    (sum, t) => sum + t.count * t.dailyWage,
    0,
  );
  const weeklyPayrollEstimate = todayWageBurn * 6;
  const totalAdvancesPaid = laborState.khata.reduce(
    (sum, k) => sum + k.amount,
    0,
  );
  const netPayableBalance = weeklyPayrollEstimate - totalAdvancesPaid;

  const handleTradeCountChange = (tradeId: string, rawVal: string) => {
    const parsed = rawVal === '' ? 0 : Math.floor(Number(rawVal));
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 200) return;

    const nextTrades = laborState.trades.map((t) =>
      t.id === tradeId ? { ...t, count: parsed } : t,
    );
    onUpdateLaborState({
      ...laborState,
      trades: nextTrades,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleTradeWageChange = (tradeId: string, rawVal: string) => {
    const parsed = rawVal === '' ? 0 : Math.floor(Number(rawVal));
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 10000) return;

    const nextTrades = laborState.trades.map((t) =>
      t.id === tradeId ? { ...t, dailyWage: parsed } : t,
    );
    onUpdateLaborState({
      ...laborState,
      trades: nextTrades,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleStampAttendance = (mode: 'camera' | 'demo') => {
    stopCameraTracks();
    onUpdateLaborState({
      ...laborState,
      attendanceProof: {
        capturedAtIst: formatIstStamp(new Date()),
        mode,
        headcount: totalWorkers,
      },
      updatedAt: new Date().toISOString(),
    });
    setPhotoModalOpen(false);
  };

  const handleAddKhataEntry = (e: React.FormEvent) => {
    e.preventDefault();

    const contractorErr = validateSafeLabel(
      contractorName,
      'Contractor Name',
      60,
    );
    if (contractorErr) {
      setKhataError(contractorErr);
      return;
    }

    const parsedAmount = Number(advanceAmount);
    const amountErr = validatePositiveNumber(
      parsedAmount,
      'Advance Amount',
      1,
      1000000,
    );
    if (amountErr) {
      setKhataError(amountErr);
      return;
    }

    const noteErr = validateSafeLabel(advanceNote, 'Note / Purpose', 60);
    if (noteErr) {
      setKhataError(noteErr);
      return;
    }

    setKhataError(null);
    const entry: KhataEntry = {
      id: `kh-${Date.now()}`,
      date: advanceDate || new Date().toISOString().split('T')[0],
      contractorName: contractorName.trim(),
      amount: Math.round(parsedAmount),
      note: advanceNote.trim(),
    };

    onUpdateLaborState({
      ...laborState,
      khata: [entry, ...laborState.khata].slice(0, 40),
      updatedAt: new Date().toISOString(),
    });

    setAdvanceAmount('');
    setAdvanceNote('');
  };

  return (
    <div className="space-y-6">
      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2EBE6] bg-[#0A2E1F] p-5 text-white arch-shadow">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
            Workers Present Today
          </p>
          <p className="mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#10B981]">
            {totalWorkers}
          </p>
          <p className="mt-1 text-xs text-white/70">
            Across 5 construction trades
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 arch-shadow">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0A2E1F]/60">
            Today&apos;s Wage Burn
          </p>
          <p className="mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F]">
            ₹{todayWageBurn.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-[#0A2E1F]/65">
            Live dihadi calculation
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 arch-shadow">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0A2E1F]/60">
            Weekly Payroll (6 Days)
          </p>
          <p className="mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F]">
            ₹{weeklyPayrollEstimate.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-[#0A2E1F]/65">
            Estimated weekly crew earn
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 arch-shadow">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0A2E1F]/60">
            Net Payable Balance
          </p>
          <p
            className={`mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold ${
              netPayableBalance < 0 ? 'text-[#F59E0B]' : 'text-[#059669]'
            }`}
          >
            ₹{netPayableBalance.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-[#0A2E1F]/65">
            Advances paid: ₹{totalAdvancesPaid.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Morning Attendance & Trade Headcount */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EBE6] pb-4">
          <div>
            <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
              Morning Attendance &amp; Dihadi Payroll
            </h2>
            <p className="text-xs text-[#0A2E1F]/65">
              Adjust worker headcount or daily wage rates. Capture a morning
              group photo for IST proof.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {laborState.attendanceProof && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 px-3 py-1 text-xs font-semibold text-[#059669]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified {laborState.attendanceProof.headcount} Crew •{' '}
                {laborState.attendanceProof.capturedAtIst}
              </span>
            )}
            <button
              type="button"
              onClick={() => setPhotoModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>Snap Morning Group Photo</span>
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2EBE6] text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55">
                <th className="py-3 pr-4">Trade / Role</th>
                <th className="py-3 px-3">Workers Present</th>
                <th className="py-3 px-3">Dihadi Rate (₹/day)</th>
                <th className="py-3 pl-3 text-right">Daily Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE6]">
              {laborState.trades.map((trade) => (
                <tr key={trade.id} className="hover:bg-[#F7FAF8]/70">
                  <td className="py-3 pr-4 font-[Plus_Jakarta_Sans] font-bold text-[#0A2E1F]">
                    {trade.role}
                  </td>
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      min={0}
                      max={200}
                      aria-label={`${trade.role} headcount`}
                      value={trade.count}
                      onChange={(e) =>
                        handleTradeCountChange(trade.id, e.target.value)
                      }
                      className="w-24 rounded-lg border border-[#E2EBE6] bg-[#F7FAF8] px-3 py-1.5 text-sm font-semibold text-[#0A2E1F] outline-none focus:border-[#10B981]"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      aria-label={`${trade.role} daily wage`}
                      value={trade.dailyWage}
                      onChange={(e) =>
                        handleTradeWageChange(trade.id, e.target.value)
                      }
                      className="w-28 rounded-lg border border-[#E2EBE6] bg-[#F7FAF8] px-3 py-1.5 text-sm font-semibold text-[#0A2E1F] outline-none focus:border-[#10B981]"
                    />
                  </td>
                  <td className="py-3 pl-3 text-right font-[Plus_Jakarta_Sans] font-bold text-[#0A2E1F]">
                    ₹{(trade.count * trade.dailyWage).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contractor Advance Khata */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 lg:col-span-5 arch-shadow">
          <h3 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
            Log Thekedar Advance (Khata)
          </h3>
          <p className="mt-1 text-xs text-[#0A2E1F]/65">
            Record cash or UPI advances paid to your contractor against weekly
            work.
          </p>

          <form
            onSubmit={handleAddKhataEntry}
            noValidate
            className="mt-4 space-y-3.5"
          >
            {khataError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-medium text-[#DC2626]"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{khataError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="khata-contractor"
                className="block text-xs font-semibold text-[#0A2E1F]"
              >
                Contractor / Thekedar Name
              </label>
              <input
                id="khata-contractor"
                type="text"
                maxLength={60}
                value={contractorName}
                onChange={(e) => setContractorName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="khata-date"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Date
                </label>
                <input
                  id="khata-date"
                  type="date"
                  value={advanceDate}
                  onChange={(e) => setAdvanceDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2EBE6] px-3 py-2 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="khata-amount"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Amount (₹)
                </label>
                <input
                  id="khata-amount"
                  type="number"
                  min={1}
                  max={1000000}
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="mt-1 w-full rounded-xl border border-[#E2EBE6] px-3 py-2 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="khata-note"
                className="block text-xs font-semibold text-[#0A2E1F]"
              >
                Note / Purpose
              </label>
              <input
                id="khata-note"
                type="text"
                maxLength={60}
                value={advanceNote}
                onChange={(e) => setAdvanceNote(e.target.value)}
                placeholder="e.g. Kitchen plastering labor advance"
                className="mt-1 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                required
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0A2E1F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#11422D] cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#10B981]" />
              <span>Add Advance Entry</span>
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 lg:col-span-7 arch-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EBE6] pb-3.5">
            <h3 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
              Contractor Advance Khata Ledger
            </h3>
            <span className="text-xs font-semibold text-[#0A2E1F]/70">
              Earned: ₹{weeklyPayrollEstimate.toLocaleString('en-IN')} • Paid: ₹
              {totalAdvancesPaid.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2EBE6] text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 px-3">Contractor</th>
                  <th className="py-2.5 px-3">Note / Purpose</th>
                  <th className="py-2.5 pl-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE6]">
                {laborState.khata.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F7FAF8]/70">
                    <td className="py-3 pr-3 text-xs text-[#0A2E1F]/70">
                      {entry.date}
                    </td>
                    <td className="py-3 px-3 text-xs font-bold text-[#0A2E1F]">
                      {entry.contractorName}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#0A2E1F]/80">
                      {entry.note}
                    </td>
                    <td className="py-3 pl-3 text-right font-[Plus_Jakarta_Sans] text-xs font-bold text-[#DC2626]">
                      -₹{entry.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Morning Group Photo Modal */}
      {photoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Morning Crew Attendance Photo"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2EBE6] bg-white p-6 arch-shadow-lg">
            <div className="flex items-center justify-between border-b border-[#E2EBE6] pb-3.5">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#10B981]" />
                <h3 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
                  Morning Group Attendance
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
                aria-label="Close group photo modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-[#E2EBE6] bg-[#0A2E1F] p-3 text-white">
              {cameraError ? (
                <div className="py-8 text-center">
                  <ShieldAlert className="mx-auto h-8 w-8 text-[#F59E0B]" />
                  <p className="mt-2.5 text-xs text-white/85">{cameraError}</p>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-48 w-full rounded-lg bg-black/50 object-cover"
                />
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              {!cameraError && (
                <button
                  type="button"
                  disabled={!cameraReady}
                  onClick={() => handleStampAttendance('camera')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] disabled:opacity-50 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  <span>Capture Live Crew ({totalWorkers})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleStampAttendance('demo')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-white cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#10B981]" />
                <span>Use Demo Crew Photo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
