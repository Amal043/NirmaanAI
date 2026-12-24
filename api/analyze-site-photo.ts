interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PAYLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse,
): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  const body =
    typeof req.body === 'object' && req.body !== null
      ? (req.body as Record<string, unknown>)
      : {};

  const imageBase64 =
    typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const mimeType =
    typeof body.mimeType === 'string' ? body.mimeType.trim() : '';
  const claimedStage =
    typeof body.claimedStage === 'string'
      ? body.claimedStage.replace(/[<>]/g, '').trim().slice(0, 60)
      : '';
  const zoneName =
    typeof body.zoneName === 'string'
      ? body.zoneName.replace(/[<>]/g, '').trim().slice(0, 40)
      : 'Site Zone';

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    res.status(400).json({
      error: 'Invalid mimeType. Only image/jpeg, image/png, or image/webp allowed.',
    });
    return;
  }

  if (!imageBase64) {
    res.status(400).json({ error: 'Missing imageBase64 payload.' });
    return;
  }

  const estimatedBytes = Math.ceil((imageBase64.length * 3) / 4);
  if (estimatedBytes > MAX_PAYLOAD_BYTES) {
    res.status(413).json({ error: 'Image payload exceeds 4 MB server limit.' });
    return;
  }

  if (!claimedStage) {
    res.status(400).json({ error: 'Missing supervisor claimedStage.' });
    return;
  }

  const prompt = [
    `You are NirmaanAI's Indian construction site verification vision auditor.`,
    `Inspect this site photograph for room/zone "${zoneName}".`,
    `The site supervisor claims the current stage is: "${claimedStage}".`,
    `Respond ONLY with valid JSON matching this exact schema:`,
    `{`,
    `  "detectedStage": "string (one of: Foundation, Brickwork, Electrical & Plumbing, Plastering, Putty & Paint, Flooring & Tiles, Completed)",`,
    `  "completionPercent": number (0 to 100),`,
    `  "recommendedStatus": "completed" | "in_progress" | "delayed",`,
    `  "mismatchAlert": boolean (true if the photo clearly contradicts the supervisor's claimed stage),`,
    `  "confidenceScore": number (0 to 100),`,
    `  "aiSummary": "string (concise 1-2 sentence verification note)"`,
    `}`,
  ].join('\n');

  try {
    const geminiRes = await fetch(
      `${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      },
    );

    if (!geminiRes.ok) {
      res.status(502).json({
        error: `Upstream Gemini API returned ${geminiRes.status}.`,
      });
      return;
    }

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText =
      geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = JSON.parse(rawText) as Record<string, unknown>;

    const recommendedStatus =
      parsed.recommendedStatus === 'completed' ||
      parsed.recommendedStatus === 'in_progress' ||
      parsed.recommendedStatus === 'delayed'
        ? parsed.recommendedStatus
        : 'in_progress';

    res.status(200).json({
      detectedStage:
        typeof parsed.detectedStage === 'string'
          ? parsed.detectedStage.replace(/[<>]/g, '').slice(0, 60)
          : claimedStage,
      completionPercent:
        typeof parsed.completionPercent === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.completionPercent)))
          : 50,
      recommendedStatus,
      mismatchAlert: Boolean(parsed.mismatchAlert),
      confidenceScore:
        typeof parsed.confidenceScore === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.confidenceScore)))
          : 85,
      aiSummary:
        typeof parsed.aiSummary === 'string'
          ? parsed.aiSummary.replace(/[<>]/g, '').slice(0, 280)
          : 'Site photo analyzed via Gemini Vision.',
    });
  } catch {
    res.status(500).json({ error: 'Failed to analyze site photo.' });
  }
}
