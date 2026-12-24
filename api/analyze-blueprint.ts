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
const MAX_PAYLOAD_BYTES = 5 * 1024 * 1024;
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

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    res.status(400).json({ error: 'Invalid mimeType.' });
    return;
  }

  if (!imageBase64) {
    res.status(400).json({ error: 'Missing imageBase64 payload.' });
    return;
  }

  const estimatedBytes = Math.ceil((imageBase64.length * 3) / 4);
  if (estimatedBytes > MAX_PAYLOAD_BYTES) {
    res.status(413).json({ error: 'Image payload exceeds 5 MB limit.' });
    return;
  }

  const prompt = [
    'You are an architectural 2D floor plan (Naksha) AI parser.',
    'Analyze this 2D map / floor plan image and detect 4 to 8 distinct rooms or plot zones.',
    'Return ONLY valid JSON with this exact shape:',
    '{',
    '  "zones": [',
    '    {',
    '      "name": "string (e.g. Living Hall, Kitchen, Bedroom 1, Plot Sector A)",',
    '      "x": number (left percentage 2 to 90),',
    '      "y": number (top percentage 2 to 90),',
    '      "width": number (width percentage 8 to 80),',
    '      "height": number (height percentage 8 to 80),',
    '      "areaSqFt": number (estimated area in sq ft, e.g. 120 to 600),',
    '      "stage": "Foundation" | "Brickwork" | "Electrical & Plumbing" | "Plastering" | "Putty & Paint" | "Flooring & Tiles" | "Completed",',
    '      "status": "completed" | "in-progress" | "delayed" | "not-started",',
    '      "progress": number (0 to 100)',
    '    }',
    '  ]',
    '}',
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
      res.status(502).json({ error: 'Upstream Gemini API error.' });
      return;
    }

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText =
      geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = JSON.parse(rawText) as { zones?: unknown[] };

    if (!Array.isArray(parsed.zones)) {
      res.status(500).json({ error: 'Invalid AI blueprint response.' });
      return;
    }

    res.status(200).json({ zones: parsed.zones.slice(0, 12) });
  } catch {
    res.status(500).json({ error: 'Failed to interpret blueprint image.' });
  }
}
