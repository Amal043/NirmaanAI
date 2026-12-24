import { ConstructionStage } from '../utils/demoStorage';
import { sanitizeAiText } from '../utils/validation';

export type DemoSampleStageKey =
  | 'bare-brickwork'
  | 'plastering-progress'
  | 'putty-paint'
  | 'flooring-complete';

export interface VisionAnalysisRequest {
  imageBase64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  claimedStage: ConstructionStage;
  zoneName: string;
  demoSampleKey?: DemoSampleStageKey;
}

export interface VisionAnalysisResult {
  detectedStage: ConstructionStage;
  completionPercent: number;
  recommendedStatus: 'completed' | 'in_progress' | 'delayed';
  mismatchAlert: boolean;
  confidenceScore: number;
  aiSummary: string;
  source: 'live-gemini' | 'simulated-ai';
}

const VALID_STAGES: ReadonlySet<string> = new Set([
  'Foundation',
  'Brickwork',
  'Electrical & Plumbing',
  'Plastering',
  'Putty & Paint',
  'Flooring & Tiles',
  'Completed',
]);

const STAGE_ORDER: Record<ConstructionStage, number> = {
  Foundation: 1,
  Brickwork: 2,
  'Electrical & Plumbing': 3,
  Plastering: 4,
  'Putty & Paint': 5,
  'Flooring & Tiles': 6,
  Completed: 7,
};

function normalizeStage(raw: unknown, fallback: ConstructionStage): ConstructionStage {
  if (typeof raw === 'string' && VALID_STAGES.has(raw)) {
    return raw as ConstructionStage;
  }
  return fallback;
}

async function runSimulatedVisionAnalysis(
  req: VisionAnalysisRequest,
): Promise<VisionAnalysisResult> {
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const sampleStageMap: Record<
    DemoSampleStageKey,
    { stage: ConstructionStage; progress: number; desc: string }
  > = {
    'bare-brickwork': {
      stage: 'Brickwork',
      progress: 35,
      desc: 'Exposed red clay brick masonry with mortar joints; no plaster or electrical conduits visible.',
    },
    'plastering-progress': {
      stage: 'Plastering',
      progress: 70,
      desc: 'Cement-sand wall plastering partially cured across primary wall surfaces.',
    },
    'putty-paint': {
      stage: 'Putty & Paint',
      progress: 85,
      desc: 'Double-coat white wall putty and primer finish detected cleanly.',
    },
    'flooring-complete': {
      stage: 'Completed',
      progress: 100,
      desc: 'Vitrified tile flooring, skirting, and final wall coat verified complete.',
    },
  };

  if (req.demoSampleKey) {
    const detected = sampleStageMap[req.demoSampleKey];
    const claimedRank = STAGE_ORDER[req.claimedStage];
    const detectedRank = STAGE_ORDER[detected.stage];
    const mismatch = claimedRank > detectedRank;

    return {
      detectedStage: detected.stage,
      completionPercent: detected.progress,
      recommendedStatus: mismatch
        ? 'delayed'
        : detected.progress === 100
          ? 'completed'
          : 'in_progress',
      mismatchAlert: mismatch,
      confidenceScore: mismatch ? 94 : 92,
      aiSummary: mismatch
        ? `Mismatch Alert: Supervisor claimed "${req.claimedStage}", but visual evidence shows "${detected.stage}". ${detected.desc}`
        : `Verified "${detected.stage}" for ${req.zoneName}. ${detected.desc}`,
      source: 'simulated-ai',
    };
  }

  // Live camera fallback simulation when /api/analyze-site-photo is unavailable locally
  const isCompletedClaim = req.claimedStage === 'Completed';
  return {
    detectedStage: req.claimedStage,
    completionPercent: isCompletedClaim ? 100 : 65,
    recommendedStatus: isCompletedClaim ? 'completed' : 'in_progress',
    mismatchAlert: false,
    confidenceScore: 89,
    aiSummary: sanitizeAiText(
      `Live site frame captured for ${req.zoneName}. Visual texture aligns with claimed stage "${req.claimedStage}".`,
    ),
    source: 'simulated-ai',
  };
}

export async function analyzeSitePhoto(
  req: VisionAnalysisRequest,
): Promise<VisionAnalysisResult> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch('/api/analyze-site-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        imageBase64: req.imageBase64,
        mimeType: req.mimeType,
        claimedStage: req.claimedStage,
        zoneName: req.zoneName,
      }),
    });

    if (!response.ok) {
      return await runSimulatedVisionAnalysis(req);
    }

    const data = (await response.json()) as Record<string, unknown>;
    const detectedStage = normalizeStage(data.detectedStage, req.claimedStage);
    const completionPercent =
      typeof data.completionPercent === 'number'
        ? Math.max(0, Math.min(100, Math.round(data.completionPercent)))
        : 60;
    const recommendedStatus =
      data.recommendedStatus === 'completed' ||
      data.recommendedStatus === 'in_progress' ||
      data.recommendedStatus === 'delayed'
        ? data.recommendedStatus
        : 'in_progress';
    const mismatchAlert = Boolean(data.mismatchAlert);
    const confidenceScore =
      typeof data.confidenceScore === 'number'
        ? Math.max(0, Math.min(100, Math.round(data.confidenceScore)))
        : 85;
    const aiSummary =
      sanitizeAiText(data.aiSummary) ||
      `Verified ${detectedStage} for ${req.zoneName}.`;

    return {
      detectedStage,
      completionPercent,
      recommendedStatus,
      mismatchAlert,
      confidenceScore,
      aiSummary,
      source: 'live-gemini',
    };
  } catch {
    return await runSimulatedVisionAnalysis(req);
  } finally {
    window.clearTimeout(timeoutId);
  }
}
