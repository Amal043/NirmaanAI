import {
  BlueprintZone,
  CONSTRUCTION_STAGES,
  ConstructionStage,
  ZoneStatus,
} from '../utils/demoStorage';
import { sanitizeAiText } from '../utils/validation';

export interface BlueprintDetectionResult {
  zones: BlueprintZone[];
  source: 'live-gemini' | 'simulated-ai';
}

function clampPercent(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(2, Math.min(95, Number(val.toFixed(1))));
}

function sanitizeZoneFromApi(raw: unknown, idx: number): BlueprintZone | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const item = raw as Record<string, unknown>;
  const name = sanitizeAiText(item.name, 40) || `Zone ${idx + 1}`;
  const x = clampPercent(item.x, 8 + (idx % 3) * 28);
  const y = clampPercent(item.y, 8 + Math.floor(idx / 3) * 40);
  const width = Math.min(98 - x, Math.max(10, clampPercent(item.width, 25)));
  const height = Math.min(98 - y, Math.max(10, clampPercent(item.height, 30)));

  const stage: ConstructionStage =
    typeof item.stage === 'string' &&
    CONSTRUCTION_STAGES.includes(item.stage as ConstructionStage)
      ? (item.stage as ConstructionStage)
      : 'Brickwork';

  const status: ZoneStatus =
    item.status === 'completed' ||
    item.status === 'in-progress' ||
    item.status === 'delayed' ||
    item.status === 'not-started'
      ? item.status
      : 'in-progress';

  const progress =
    typeof item.progress === 'number'
      ? Math.max(0, Math.min(100, Math.round(item.progress)))
      : 50;

  const areaSqFt =
    typeof item.areaSqFt === 'number' && item.areaSqFt > 0
      ? Math.round(item.areaSqFt)
      : 160;

  return {
    id: `ai-zone-${Date.now()}-${idx}`,
    name,
    x,
    y,
    width,
    height,
    areaSqFt,
    stage,
    status,
    progress,
  };
}

function generateSimulatedBlueprintZones(): BlueprintZone[] {
  const ts = Date.now();
  return [
    {
      id: `ai-zone-${ts}-1`,
      name: 'Main Hall / Living',
      x: 6,
      y: 8,
      width: 44,
      height: 42,
      areaSqFt: 280,
      stage: 'Plastering',
      status: 'in-progress',
      progress: 70,
    },
    {
      id: `ai-zone-${ts}-2`,
      name: 'Kitchen & Dining',
      x: 53,
      y: 8,
      width: 40,
      height: 36,
      areaSqFt: 165,
      stage: 'Brickwork',
      status: 'in-progress',
      progress: 50,
    },
    {
      id: `ai-zone-${ts}-3`,
      name: 'Master Suite',
      x: 6,
      y: 54,
      width: 38,
      height: 38,
      areaSqFt: 210,
      stage: 'Completed',
      status: 'completed',
      progress: 100,
    },
    {
      id: `ai-zone-${ts}-4`,
      name: 'Utility & Bath',
      x: 47,
      y: 54,
      width: 24,
      height: 38,
      areaSqFt: 95,
      stage: 'Electrical & Plumbing',
      status: 'delayed',
      progress: 35,
    },
    {
      id: `ai-zone-${ts}-5`,
      name: 'Front Veranda',
      x: 74,
      y: 48,
      width: 19,
      height: 44,
      areaSqFt: 110,
      stage: 'Foundation',
      status: 'not-started',
      progress: 10,
    },
  ];
}

export async function fileToBase64(
  file: File,
): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.split(',')[1] ?? '';
      resolve({ base64, mimeType: file.type });
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export async function detectZonesFromBlueprintImage(
  imageBase64: string,
  mimeType: string,
): Promise<BlueprintDetectionResult> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch('/api/analyze-blueprint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ imageBase64, mimeType }),
    });

    if (!res.ok) {
      await new Promise((r) => setTimeout(r, 1400));
      return {
        zones: generateSimulatedBlueprintZones(),
        source: 'simulated-ai',
      };
    }

    const data = (await res.json()) as { zones?: unknown[] };
    const parsedZones = Array.isArray(data.zones)
      ? data.zones
          .map((z, idx) => sanitizeZoneFromApi(z, idx))
          .filter((z): z is BlueprintZone => z !== null)
      : [];

    if (parsedZones.length === 0) {
      return {
        zones: generateSimulatedBlueprintZones(),
        source: 'simulated-ai',
      };
    }

    return { zones: parsedZones, source: 'live-gemini' };
  } catch {
    await new Promise((r) => setTimeout(r, 1400));
    return {
      zones: generateSimulatedBlueprintZones(),
      source: 'simulated-ai',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
