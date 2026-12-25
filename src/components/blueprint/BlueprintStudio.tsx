import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileImage,
  Film,
  Fingerprint,
  Layers,
  MapPin,
  MousePointerClick,
  PencilRuler,
  Plus,
  Ruler,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  BlueprintProjectState,
  BlueprintZone,
  CaptureLogEntry,
  CONSTRUCTION_STAGES,
  ConstructionStage,
  formatAreaFromSqFt,
  MEASUREMENT_UNITS,
  MeasurementUnit,
  SAMPLE_3BHK_ZONES,
  toSqFt,
  ZoneStatus,
} from '../../utils/demoStorage';
import {
  validateBlueprintFile,
  validatePositiveNumber,
  validateZoneName,
} from '../../utils/validation';
import {
  detectZonesFromBlueprintImage,
  fileToBase64,
} from '../../services/blueprintVision';
import { CaptureProgressModal } from './CaptureProgressModal';
import { RoomTimelapseModal } from './RoomTimelapseModal';
import { SampleNakshaSvg } from './SampleNakshaSvg';

interface BlueprintStudioProps {
  projectState: BlueprintProjectState;
  onUpdateProjectState: (next: BlueprintProjectState) => void;
}

interface DraftBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

const STATUS_CONFIG: Record<
  ZoneStatus,
  {
    label: string;
    hex: string;
    overlayBg: string;
    overlayBorder: string;
    badgeBg: string;
    badgeText: string;
    dotBg: string;
  }
> = {
  completed: {
    label: 'Completed Today',
    hex: '#10B981',
    overlayBg: 'bg-[#10B981]/18 hover:bg-[#10B981]/28',
    overlayBorder: 'border-[#10B981]',
    badgeBg: 'bg-[#10B981]',
    badgeText: 'text-white',
    dotBg: 'bg-[#10B981]',
  },
  'in-progress': {
    label: 'In Progress',
    hex: '#F59E0B',
    overlayBg: 'bg-[#F59E0B]/18 hover:bg-[#F59E0B]/28',
    overlayBorder: 'border-[#F59E0B]',
    badgeBg: 'bg-[#F59E0B]',
    badgeText: 'text-white',
    dotBg: 'bg-[#F59E0B]',
  },
  delayed: {
    label: 'Delayed / Mismatch',
    hex: '#EF4444',
    overlayBg: 'bg-[#EF4444]/18 hover:bg-[#EF4444]/28',
    overlayBorder: 'border-[#EF4444]',
    badgeBg: 'bg-[#EF4444]',
    badgeText: 'text-white',
    dotBg: 'bg-[#EF4444]',
  },
  'not-started': {
    label: 'Not Started',
    hex: '#94A3B8',
    overlayBg: 'bg-[#94A3B8]/22 hover:bg-[#94A3B8]/32',
    overlayBorder: 'border-[#94A3B8]',
    badgeBg: 'bg-[#64748B]',
    badgeText: 'text-white',
    dotBg: 'bg-[#94A3B8]',
  },
};

const DEFAULT_PROGRESS_BY_STATUS: Record<ZoneStatus, number> = {
  completed: 100,
  'in-progress': 55,
  delayed: 30,
  'not-started': 0,
};

export const BlueprintStudio: React.FC<BlueprintStudioProps> = ({
  projectState,
  onUpdateProjectState,
}) => {
  const { t } = useLanguage();
  const bp = t.panels.blueprint;
  const [canvasMode, setCanvasMode] = useState<'inspect' | 'draw'>('inspect');
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [customImageBase64, setCustomImageBase64] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [isDetectingZones, setIsDetectingZones] = useState(false);
  const [aiDetectionBanner, setAiDetectionBanner] = useState<string | null>(
    null,
  );

  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(
    projectState.zones[0]?.id ?? null,
  );

  // Drawing state
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const [draftBox, setDraftBox] = useState<DraftBox | null>(null);
  const [pendingBox, setPendingBox] = useState<DraftBox | null>(null);

  // New Zone modal form state
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneArea, setNewZoneArea] = useState('');
  const [newZoneStage, setNewZoneStage] =
    useState<ConstructionStage>('Brickwork');
  const [newZoneStatus, setNewZoneStatus] = useState<ZoneStatus>('in-progress');
  const [newZoneError, setNewZoneError] = useState<string | null>(null);

  // Inspector Quick-Edit Name & Area state
  const [editingName, setEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');
  const [editNameError, setEditNameError] = useState<string | null>(null);

  const [editingArea, setEditingArea] = useState(false);
  const [editAreaValue, setEditAreaValue] = useState('');
  const [editAreaError, setEditAreaError] = useState<string | null>(null);

  const [captureModalOpen, setCaptureModalOpen] = useState(false);
  const [timelapseModalOpen, setTimelapseModalOpen] = useState(false);

  // Clean up object URL on change or unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (customImageUrl) {
        URL.revokeObjectURL(customImageUrl);
      }
    };
  }, [customImageUrl]);

  const activeUnit: MeasurementUnit = projectState.unit ?? 'sqft';
  const unitMeta =
    MEASUREMENT_UNITS.find((u) => u.id === activeUnit) ?? MEASUREMENT_UNITS[0];

  const zones = projectState.zones;
  const totalZones = zones.length;
  const completedCount = zones.filter((z) => z.status === 'completed').length;
  const inProgressCount = zones.filter((z) => z.status === 'in-progress').length;
  const delayedCount = zones.filter((z) => z.status === 'delayed').length;
  const overallCompletion =
    totalZones > 0
      ? Math.round(
          zones.reduce((sum, z) => sum + z.progress, 0) / totalZones,
        )
      : 0;
  const totalMappedSqFt = zones.reduce(
    (sum, z) => sum + (z.areaSqFt ?? 150),
    0,
  );

  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? null;

  const hasBlueprintVisual =
    projectState.mode === 'sample' ||
    (projectState.mode === 'custom' && customImageUrl !== null);

  const handleUnitChange = (nextUnit: MeasurementUnit) => {
    onUpdateProjectState({
      ...projectState,
      unit: nextUnit,
      updatedAt: new Date().toISOString(),
    });
    setEditingArea(false);
  };

  const handleLoadSample = () => {
    setUploadError(null);
    setAiDetectionBanner(null);
    if (customImageUrl) {
      URL.revokeObjectURL(customImageUrl);
      setCustomImageUrl(null);
    }
    setCustomImageBase64(null);
    const nextState: BlueprintProjectState = {
      mode: 'sample',
      unit: activeUnit,
      zones: SAMPLE_3BHK_ZONES,
      updatedAt: new Date().toISOString(),
    };
    onUpdateProjectState(nextState);
    setSelectedZoneId(SAMPLE_3BHK_ZONES[0].id);
    setCanvasMode('inspect');
  };

  const runAiDetectionOnImage = async (
    base64: string,
    mimeType: string,
    fileName: string,
  ) => {
    setIsDetectingZones(true);
    setAiDetectionBanner('AI is interpreting your 2D map and drawing rooms...');

    const result = await detectZonesFromBlueprintImage(base64, mimeType);

    setIsDetectingZones(false);
    const nextState: BlueprintProjectState = {
      mode: 'custom',
      unit: activeUnit,
      customFileName: fileName.slice(0, 100),
      zones: result.zones,
      updatedAt: new Date().toISOString(),
    };
    onUpdateProjectState(nextState);
    setSelectedZoneId(result.zones[0]?.id ?? null);
    setCanvasMode('inspect');
    setAiDetectionBanner(
      result.source === 'live-gemini'
        ? `Live Gemini Vision detected & drew ${result.zones.length} rooms on your 2D map.`
        : `AI Auto-Detected & drew ${result.zones.length} rooms on your 2D map (Simulated AI • Add GEMINI_API_KEY for Live Vision). You can edit, resize, or add more rooms anytime.`,
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateBlueprintFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploadError(null);
    if (customImageUrl) {
      URL.revokeObjectURL(customImageUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setCustomImageUrl(nextUrl);

    try {
      const { base64, mimeType } = await fileToBase64(file);
      setCustomImageBase64({ base64, mimeType });
      await runAiDetectionOnImage(base64, mimeType, file.name);
    } catch {
      const nextState: BlueprintProjectState = {
        mode: 'custom',
        unit: activeUnit,
        customFileName: file.name.slice(0, 100),
        zones: [],
        updatedAt: new Date().toISOString(),
      };
      onUpdateProjectState(nextState);
      setSelectedZoneId(null);
      setCanvasMode('draw');
    }
  };

  const handleReRunAiDetect = async () => {
    if (projectState.mode === 'custom' && customImageBase64) {
      await runAiDetectionOnImage(
        customImageBase64.base64,
        customImageBase64.mimeType,
        projectState.customFileName ?? 'Uploaded 2D Map',
      );
      return;
    }
    if (projectState.mode === 'sample') {
      handleLoadSample();
      setAiDetectionBanner(
        'AI re-verified all 5 rooms on the Sample 3BHK Naksha.',
      );
    }
  };

  const getRelativePercentCoords = (
    clientX: number,
    clientY: number,
  ): { x: number; y: number } | null => {
    const el = canvasRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.max(
      0,
      Math.min(100, ((clientX - rect.left) / rect.width) * 100),
    );
    const y = Math.max(
      0,
      Math.min(100, ((clientY - rect.top) / rect.height) * 100),
    );
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (canvasMode !== 'draw' || !hasBlueprintVisual || pendingBox) return;
    if (e.button !== 0) return;

    const coords = getRelativePercentCoords(e.clientX, e.clientY);
    if (!coords) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = coords;
    setDraftBox({ x: coords.x, y: coords.y, width: 0, height: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const coords = getRelativePercentCoords(e.clientX, e.clientY);
    if (!coords) return;

    const start = dragStartRef.current;
    const x = Math.min(start.x, coords.x);
    const y = Math.min(start.y, coords.y);
    const width = Math.abs(coords.x - start.x);
    const height = Math.abs(coords.y - start.y);

    setDraftBox({
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      width: Number(width.toFixed(2)),
      height: Number(height.toFixed(2)),
    });
  };

  const openCreateZoneModal = (box: DraftBox) => {
    setPendingBox(box);
    setNewZoneName('');
    setNewZoneArea('');
    setNewZoneStage('Brickwork');
    setNewZoneStatus('in-progress');
    setNewZoneError(null);
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;

    if (draftBox && draftBox.width >= 3 && draftBox.height >= 3) {
      openCreateZoneModal(draftBox);
    }
    setDraftBox(null);
  };

  const handleQuickAddZone = () => {
    const offset = (zones.length % 4) * 6;
    openCreateZoneModal({
      x: 12 + offset,
      y: 12 + offset,
      width: 24,
      height: 22,
    });
  };

  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingBox) return;

    const nameErr = validateZoneName(newZoneName);
    if (nameErr) {
      setNewZoneError(nameErr);
      return;
    }

    let areaSqFt = 150;
    if (newZoneArea.trim() !== '') {
      const parsedArea = Number(newZoneArea);
      const areaErr = validatePositiveNumber(
        parsedArea,
        `Area (${unitMeta.shortLabel})`,
        0.0001,
        1000000,
      );
      if (areaErr) {
        setNewZoneError(areaErr);
        return;
      }
      areaSqFt = toSqFt(parsedArea, activeUnit);
    }

    const newZone: BlueprintZone = {
      id: `zone-${Date.now()}`,
      name: newZoneName.trim(),
      x: pendingBox.x,
      y: pendingBox.y,
      width: pendingBox.width,
      height: pendingBox.height,
      areaSqFt,
      stage: newZoneStage,
      status: newZoneStatus,
      progress: DEFAULT_PROGRESS_BY_STATUS[newZoneStatus],
    };

    const nextZones = [...zones, newZone];
    onUpdateProjectState({
      ...projectState,
      unit: activeUnit,
      zones: nextZones,
      updatedAt: new Date().toISOString(),
    });

    setPendingBox(null);
    setSelectedZoneId(newZone.id);
    setCanvasMode('inspect');
  };

  const updateZoneById = (
    zoneId: string,
    patch: Partial<BlueprintZone>,
  ) => {
    const nextZones = zones.map((z) =>
      z.id === zoneId ? { ...z, ...patch } : z,
    );
    onUpdateProjectState({
      ...projectState,
      zones: nextZones,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteZone = (zoneId: string) => {
    const nextZones = zones.filter((z) => z.id !== zoneId);
    onUpdateProjectState({
      ...projectState,
      zones: nextZones,
      updatedAt: new Date().toISOString(),
    });
    if (selectedZoneId === zoneId) {
      setSelectedZoneId(nextZones[0]?.id ?? null);
    }
    setEditingName(false);
    setEditingArea(false);
  };

  const handleStartEditName = () => {
    if (!selectedZone) return;
    setEditNameValue(selectedZone.name);
    setEditNameError(null);
    setEditingName(true);
  };

  const handleSaveEditName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedZone) return;
    const err = validateZoneName(editNameValue);
    if (err) {
      setEditNameError(err);
      return;
    }
    updateZoneById(selectedZone.id, { name: editNameValue.trim() });
    setEditingName(false);
    setEditNameError(null);
  };

  const handleStartEditArea = () => {
    if (!selectedZone) return;
    const rawInUnit =
      (selectedZone.areaSqFt ?? 150) * unitMeta.perSqFtFactor;
    const decimals =
      activeUnit === 'hectare' || activeUnit === 'acre'
        ? 4
        : activeUnit === 'sqft'
          ? 0
          : 1;
    setEditAreaValue(rawInUnit.toFixed(decimals));
    setEditAreaError(null);
    setEditingArea(true);
  };

  const handleSaveEditArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedZone) return;
    const parsed = Number(editAreaValue);
    const err = validatePositiveNumber(
      parsed,
      `Area (${unitMeta.shortLabel})`,
      0.0001,
      1000000,
    );
    if (err) {
      setEditAreaError(err);
      return;
    }
    updateZoneById(selectedZone.id, { areaSqFt: toSqFt(parsed, activeUnit) });
    setEditingArea(false);
    setEditAreaError(null);
  };

  const handleZoneVerified = (zoneId: string, log: CaptureLogEntry) => {
    const nextStatus: ZoneStatus =
      log.mismatchAlert || log.recommendedStatus === 'delayed'
        ? 'delayed'
        : log.recommendedStatus === 'completed'
          ? 'completed'
          : 'in-progress';

    const nextZones = zones.map((z) => {
      if (z.id !== zoneId) return z;
      const existingHashes = z.captureHashes ?? [];
      const updatedHashes =
        log.sha256Hash && !existingHashes.includes(log.sha256Hash)
          ? [...existingHashes, log.sha256Hash].slice(-20)
          : existingHashes;

      return {
        ...z,
        stage: CONSTRUCTION_STAGES.includes(log.detectedStage as ConstructionStage)
          ? (log.detectedStage as ConstructionStage)
          : z.stage,
        progress: log.completionPercent,
        status: nextStatus,
        latestCapture: log,
        captureHashes: updatedHashes,
      };
    });

    onUpdateProjectState({
      ...projectState,
      zones: nextZones,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-5">
      {/* Live Project Progress Summary Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-[#E2EBE6] bg-white p-4 arch-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/60">
            {bp.totalZones}
          </p>
          <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold text-[#0A2E1F]">
            {totalZones}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2EBE6] bg-white p-4 arch-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/60">
            {bp.mappedArea}
          </p>
          <p className="mt-1 font-[Plus_Jakarta_Sans] text-lg font-extrabold text-[#0A2E1F]">
            {totalZones > 0
              ? formatAreaFromSqFt(totalMappedSqFt, activeUnit)
              : `0 ${unitMeta.shortLabel}`}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2EBE6] bg-[#0A2E1F] p-4 text-white arch-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
            {bp.siteCompletion}
          </p>
          <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold text-[#10B981]">
            {overallCompletion}%
          </p>
        </div>

        <div className="rounded-xl border border-[#E2EBE6] bg-white p-4 arch-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
            {bp.completed}
          </p>
          <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold text-[#10B981]">
            {completedCount}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2EBE6] bg-white p-4 arch-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
            {bp.inProgress}
          </p>
          <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold text-[#F59E0B]">
            {inProgressCount}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2EBE6] bg-white p-4 arch-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#DC2626]">
            {bp.alerts}
          </p>
          <p className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold text-[#EF4444]">
            {delayedCount}
          </p>
        </div>
      </div>

      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2EBE6] bg-white p-4 arch-shadow">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-2 text-xs font-semibold text-[#0A2E1F] transition-colors hover:border-[#0A2E1F]/30 hover:bg-white cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#10B981]" />
            <span>{bp.uploadMap}</span>
          </button>

          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A2E1F] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#11422D] cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#10B981]" />
            <span>{bp.loadSample}</span>
          </button>

          {hasBlueprintVisual && (
            <>
              <button
                type="button"
                disabled={isDetectingZones}
                onClick={() => void handleReRunAiDetect()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 px-3.5 py-2 text-xs font-semibold text-[#059669] hover:bg-[#10B981]/20 disabled:opacity-50 cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>
                  {isDetectingZones ? bp.aiDetecting : bp.aiDetect}
                </span>
              </button>

              <button
                type="button"
                onClick={handleQuickAddZone}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2EBE6] bg-white px-3.5 py-2 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#10B981]" />
                <span>{bp.addZone}</span>
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Measurement Unit Selector */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-2.5 py-1.5">
            <Ruler className="h-3.5 w-3.5 text-[#10B981]" />
            <select
              aria-label="Measurement unit"
              value={activeUnit}
              onChange={(e) =>
                handleUnitChange(e.target.value as MeasurementUnit)
              }
              className="bg-transparent text-xs font-semibold text-[#0A2E1F] outline-none cursor-pointer"
            >
              {MEASUREMENT_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          {/* Mode Switcher */}
          <div
            className="inline-flex rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-1"
            role="group"
            aria-label="Canvas Interaction Mode"
          >
            <button
              type="button"
              onClick={() => setCanvasMode('inspect')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                canvasMode === 'inspect'
                  ? 'bg-white text-[#0A2E1F] shadow-sm'
                  : 'text-[#0A2E1F]/65 hover:text-[#0A2E1F]'
              }`}
            >
              <Eye className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{bp.inspectMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setCanvasMode('draw')}
              disabled={!hasBlueprintVisual}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                canvasMode === 'draw'
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'text-[#0A2E1F]/65 hover:text-[#0A2E1F]'
              }`}
            >
              <PencilRuler className="h-3.5 w-3.5" />
              <span>{bp.drawMode}</span>
            </button>
          </div>
        </div>
      </div>

      {aiDetectionBanner && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 px-4 py-3 text-xs font-medium text-[#0A2E1F]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#10B981]" />
            <span>{aiDetectionBanner}</span>
          </div>
          {!isDetectingZones && (
            <button
              type="button"
              onClick={() => setAiDetectionBanner(null)}
              className="rounded p-1 hover:bg-[#10B981]/15 cursor-pointer"
              aria-label="Dismiss AI banner"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {uploadError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-3 text-xs font-medium text-[#DC2626]"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="rounded p-1 hover:bg-[#EF4444]/15 cursor-pointer"
            aria-label="Dismiss upload error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Studio Grid: Canvas (Left) + Inspector Drawer (Right) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Blueprint Canvas */}
        <div className="xl:col-span-8">
          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-4 arch-shadow">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EBE6] pb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0A2E1F]">
                <Layers className="h-4 w-4 text-[#10B981]" />
                <span>
                  {projectState.mode === 'sample'
                    ? 'Sample 3BHK Architectural Naksha'
                    : projectState.mode === 'custom' && customImageUrl
                      ? `2D Map: ${projectState.customFileName ?? 'Uploaded Floor Plan'}`
                      : 'No Floor Plan Loaded'}
                </span>
              </div>

              {hasBlueprintVisual && (
                <span className="text-[11px] font-medium text-[#0A2E1F]/65">
                  {canvasMode === 'draw'
                    ? 'Click and drag on the map to draw a new room/zone'
                    : 'Click any zone to edit name, area, or verify progress'}
                </span>
              )}
            </div>

            {!hasBlueprintVisual ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-[#0A2E1F]/20 bg-[#F7FAF8] p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2EBE6] bg-white text-[#10B981]">
                  <FileImage className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
                  Upload your 2D Map / Naksha — AI Auto-Draws Rooms
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#0A2E1F]/70">
                  Upload any JPG, PNG, or WEBP 2D floor plan (≤ 5 MB). NirmaanAI
                  automatically interprets the map, draws room zones, and lets
                  you measure in Sq. Ft, Sq. m, Gaj, Hectare, or Acre.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                  >
                    Upload 2D Map (AI Auto-Detect)
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="rounded-xl border border-[#E2EBE6] bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
                  >
                    Load Sample 3BHK Naksha
                  </button>
                </div>
              </div>
            ) : (
              <div
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className={`relative overflow-hidden rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] select-none touch-none ${
                  canvasMode === 'draw' ? 'cursor-crosshair' : 'cursor-default'
                }`}
              >
                {projectState.mode === 'sample' ? (
                  <SampleNakshaSvg />
                ) : (
                  customImageUrl && (
                    <img
                      src={customImageUrl}
                      alt="Uploaded 2D construction map"
                      draggable={false}
                      className="block h-auto w-full max-h-[580px] object-contain"
                    />
                  )
                )}

                {/* Rendered Zone Overlays */}
                {zones.map((zone) => {
                  const style = STATUS_CONFIG[zone.status];
                  const isSelected = selectedZoneId === zone.id;

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onPointerDown={(e) => {
                        if (canvasMode === 'inspect') {
                          e.stopPropagation();
                        }
                      }}
                      onClick={(e) => {
                        if (canvasMode === 'inspect') {
                          e.stopPropagation();
                          setSelectedZoneId(zone.id);
                          setEditingName(false);
                          setEditingArea(false);
                        }
                      }}
                      style={{
                        left: `${zone.x}%`,
                        top: `${zone.y}%`,
                        width: `${zone.width}%`,
                        height: `${zone.height}%`,
                      }}
                      className={`absolute flex flex-col items-start justify-between rounded-lg border-2 p-1.5 text-left transition-all sm:p-2 ${
                        style.overlayBg
                      } ${style.overlayBorder} ${
                        isSelected
                          ? 'ring-2 ring-[#0A2E1F] ring-offset-1 shadow-md'
                          : ''
                      } ${
                        canvasMode === 'draw'
                          ? 'pointer-events-none opacity-80'
                          : 'cursor-pointer'
                      }`}
                    >
                      <span className="max-w-full truncate rounded bg-white/95 px-1.5 py-0.5 font-[Plus_Jakarta_Sans] text-[10px] font-bold text-[#0A2E1F] shadow-xs sm:text-xs">
                        {zone.name}
                      </span>

                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold shadow-xs ${style.badgeBg} ${style.badgeText}`}
                        >
                          {zone.progress}%
                        </span>
                        <span className="hidden rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-[#0A2E1F]/80 sm:inline">
                          {formatAreaFromSqFt(zone.areaSqFt, activeUnit)}
                        </span>
                      </div>
                    </button>
                  );
                })}

                {/* Active Drag Preview Box */}
                {draftBox && (
                  <div
                    style={{
                      left: `${draftBox.x}%`,
                      top: `${draftBox.y}%`,
                      width: `${draftBox.width}%`,
                      height: `${draftBox.height}%`,
                    }}
                    className="pointer-events-none absolute rounded-lg border-2 border-dashed border-[#10B981] bg-[#10B981]/20"
                  />
                )}
              </div>
            )}

            {/* Status Legend */}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-[#0A2E1F]/70">
              {(Object.keys(STATUS_CONFIG) as ZoneStatus[]).map((key) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${STATUS_CONFIG[key].dotBg}`}
                  />
                  {STATUS_CONFIG[key].label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right-Side Inspector Drawer */}
        <div className="xl:col-span-4">
          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 arch-shadow">
            <div className="flex items-center justify-between border-b border-[#E2EBE6] pb-3.5">
              <h2 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
                {bp.inspectorTitle}
              </h2>
              {selectedZone && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    STATUS_CONFIG[selectedZone.status].badgeBg
                  } ${STATUS_CONFIG[selectedZone.status].badgeText}`}
                >
                  {STATUS_CONFIG[selectedZone.status].label}
                </span>
              )}
            </div>

            {!selectedZone ? (
              <div className="py-12 text-center">
                <MousePointerClick className="mx-auto h-8 w-8 text-[#0A2E1F]/30" />
                <p className="mt-3 text-sm font-semibold text-[#0A2E1F]">
                  No Zone Selected
                </p>
                <p className="mt-1 text-xs text-[#0A2E1F]/65">
                  Click a colored zone on the map, use Draw Zone Mode, or click
                  Add Zone to create a room.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {/* Room Name + Quick Edit */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55">
                      Room / Zone Name
                    </span>
                    {!editingName && (
                      <button
                        type="button"
                        onClick={handleStartEditName}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981] hover:text-[#059669] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>

                  {editingName ? (
                    <form onSubmit={handleSaveEditName} className="mt-1.5 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={40}
                          value={editNameValue}
                          onChange={(e) => setEditNameValue(e.target.value)}
                          className="w-full rounded-lg border border-[#E2EBE6] px-3 py-1.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-[#10B981] px-3 py-1.5 text-white hover:bg-[#059669] cursor-pointer"
                          aria-label="Save zone name"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingName(false);
                            setEditNameError(null);
                          }}
                          className="rounded-lg border border-[#E2EBE6] px-2.5 py-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
                          aria-label="Cancel edit"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      {editNameError && (
                        <p className="text-xs font-medium text-[#EF4444]">
                          {editNameError}
                        </p>
                      )}
                    </form>
                  ) : (
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
                      {selectedZone.name}
                    </p>
                  )}
                </div>

                {/* Area / Measurement + Edit */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55">
                      Area ({unitMeta.shortLabel})
                    </span>
                    {!editingArea && (
                      <button
                        type="button"
                        onClick={handleStartEditArea}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981] hover:text-[#059669] cursor-pointer"
                      >
                        <Ruler className="h-3.5 w-3.5" />
                        <span>Edit Size</span>
                      </button>
                    )}
                  </div>

                  {editingArea ? (
                    <form onSubmit={handleSaveEditArea} className="mt-1.5 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="any"
                          min={0.0001}
                          value={editAreaValue}
                          onChange={(e) => setEditAreaValue(e.target.value)}
                          className="w-full rounded-lg border border-[#E2EBE6] px-3 py-1.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-[#10B981] px-3 py-1.5 text-white hover:bg-[#059669] cursor-pointer"
                          aria-label="Save zone area"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingArea(false);
                            setEditAreaError(null);
                          }}
                          className="rounded-lg border border-[#E2EBE6] px-2.5 py-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
                          aria-label="Cancel area edit"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      {editAreaError && (
                        <p className="text-xs font-medium text-[#EF4444]">
                          {editAreaError}
                        </p>
                      )}
                    </form>
                  ) : (
                    <p className="mt-1 text-sm font-bold text-[#0A2E1F]">
                      {formatAreaFromSqFt(selectedZone.areaSqFt, activeUnit)}
                    </p>
                  )}
                </div>

                {/* Construction Stage */}
                <div>
                  <label
                    htmlFor="inspector-stage"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55"
                  >
                    Construction Stage
                  </label>
                  <select
                    id="inspector-stage"
                    value={selectedZone.stage}
                    onChange={(e) =>
                      updateZoneById(selectedZone.id, {
                        stage: e.target.value as ConstructionStage,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-2.5 text-sm font-medium text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  >
                    {CONSTRUCTION_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Progress Slider */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="inspector-progress"
                      className="text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55"
                    >
                      Stage Completion
                    </label>
                    <span className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0A2E1F]">
                      {selectedZone.progress}%
                    </span>
                  </div>
                  <input
                    id="inspector-progress"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={selectedZone.progress}
                    onChange={(e) =>
                      updateZoneById(selectedZone.id, {
                        progress: Number(e.target.value),
                      })
                    }
                    className="mt-2 w-full accent-[#10B981] cursor-pointer"
                  />
                </div>

                {/* Status Toggle */}
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55">
                    Verification Status
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(Object.keys(STATUS_CONFIG) as ZoneStatus[]).map(
                      (statusKey) => {
                        const cfg = STATUS_CONFIG[statusKey];
                        const isActive = selectedZone.status === statusKey;
                        return (
                          <button
                            key={statusKey}
                            type="button"
                            onClick={() =>
                              updateZoneById(selectedZone.id, {
                                status: statusKey,
                                progress:
                                  statusKey === 'completed'
                                    ? 100
                                    : statusKey === 'not-started'
                                      ? 0
                                      : selectedZone.progress,
                              })
                            }
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                              isActive
                                ? 'border-[#0A2E1F] bg-[#0A2E1F] text-white'
                                : 'border-[#E2EBE6] bg-[#F7FAF8] text-[#0A2E1F] hover:bg-white'
                            }`}
                          >
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${cfg.dotBg}`}
                            />
                            <span className="truncate">{cfg.label}</span>
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                {/* Latest Verified Proof Card */}
                {selectedZone.latestCapture && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs ${
                      selectedZone.latestCapture.mismatchAlert
                        ? 'border-[#EF4444]/35 bg-[#EF4444]/5'
                        : 'border-[#10B981]/35 bg-[#10B981]/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#0A2E1F]">
                        {selectedZone.latestCapture.mismatchAlert ? (
                          <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                        )}
                        Latest Verified Proof
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#0A2E1F] border border-[#E2EBE6]">
                        {selectedZone.latestCapture.confidenceScore}% AI Conf.
                      </span>
                    </div>

                    <p className="mt-1.5 leading-relaxed text-[#0A2E1F]/80">
                      {selectedZone.latestCapture.aiSummary}
                    </p>

                    <div className="mt-2.5 space-y-1 border-t border-[#0A2E1F]/10 pt-2 text-[11px] text-[#0A2E1F]/70">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3 shrink-0 text-[#10B981]" />
                        <span>{selectedZone.latestCapture.capturedAtIst}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 shrink-0 text-[#10B981]" />
                        <span className="truncate">
                          {selectedZone.latestCapture.gpsLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px]">
                        <Fingerprint className="h-3 w-3 shrink-0 text-[#10B981]" />
                        <span>
                          SHA-256:{' '}
                          {selectedZone.latestCapture.sha256Hash.slice(0, 14)}…
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Phase 3 & 5 CTAs + Delete */}
                <div className="space-y-2.5 border-t border-[#E2EBE6] pt-4">
                  <button
                    type="button"
                    onClick={() => setCaptureModalOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#059669] cursor-pointer"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{bp.captureProgress}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTimelapseModalOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0A2E1F]/20 bg-[#F7FAF8] px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] transition-colors hover:bg-white cursor-pointer"
                  >
                    <Film className="h-4 w-4 text-[#10B981]" />
                    <span>{bp.watchTimelapse}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteZone(selectedZone.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/25 bg-[#EF4444]/5 px-4 py-2.5 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-[#EF4444]/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{bp.deleteZone}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Drawn / Added Zone Modal */}
      {pendingBox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="New Blueprint Zone Details"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2EBE6] bg-white p-6 arch-shadow-lg">
            <div className="flex items-center justify-between border-b border-[#E2EBE6] pb-3.5">
              <h3 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
                Add / Label Blueprint Zone
              </h3>
              <button
                type="button"
                onClick={() => setPendingBox(null)}
                className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
                aria-label="Cancel zone creation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateZone}
              noValidate
              className="mt-4 space-y-4"
            >
              {newZoneError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-medium text-[#DC2626]"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{newZoneError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="new-zone-name"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Room / Zone Name
                </label>
                <input
                  id="new-zone-name"
                  type="text"
                  maxLength={40}
                  value={newZoneName}
                  onChange={(e) => setNewZoneName(e.target.value)}
                  placeholder="e.g. Kitchen, Hall, Plot Sector A"
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  autoFocus
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="new-zone-area"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Area / Size ({unitMeta.label}) — Optional
                </label>
                <input
                  id="new-zone-area"
                  type="number"
                  step="any"
                  min={0.0001}
                  value={newZoneArea}
                  onChange={(e) => setNewZoneArea(e.target.value)}
                  placeholder={`e.g. 180 ${unitMeta.shortLabel}`}
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label
                  htmlFor="new-zone-stage"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Current Construction Stage
                </label>
                <select
                  id="new-zone-stage"
                  value={newZoneStage}
                  onChange={(e) =>
                    setNewZoneStage(e.target.value as ConstructionStage)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                >
                  {CONSTRUCTION_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="new-zone-status"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Initial Status Color
                </label>
                <select
                  id="new-zone-status"
                  value={newZoneStatus}
                  onChange={(e) =>
                    setNewZoneStatus(e.target.value as ZoneStatus)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                >
                  {(Object.keys(STATUS_CONFIG) as ZoneStatus[]).map((key) => (
                    <option key={key} value={key}>
                      {STATUS_CONFIG[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingBox(null)}
                  className="flex-1 rounded-xl border border-[#E2EBE6] bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                >
                  Save Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CaptureProgressModal
        isOpen={captureModalOpen}
        zone={selectedZone}
        onClose={() => setCaptureModalOpen(false)}
        onVerified={handleZoneVerified}
      />

      <RoomTimelapseModal
        isOpen={timelapseModalOpen}
        zone={selectedZone}
        onClose={() => setTimelapseModalOpen(false)}
      />
    </div>
  );
};
