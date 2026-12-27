import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';
import {z} from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

interface GroundedPlaceLink {
  name?: string;
  url: string;
  reviewSnippets?: string[];
}

function extractReviewSnippets(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const snippets: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.trim()) {
      snippets.push(item.trim());
    } else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      const text =
        typeof obj.text === 'string'
          ? obj.text
          : typeof obj.snippet === 'string'
            ? obj.snippet
            : typeof obj.review === 'string'
              ? obj.review
              : '';
      if (text.trim()) {
        snippets.push(text.trim());
      }
    }
    if (snippets.length >= 2) break;
  }
  return snippets;
}

function extractGroundedPlaces(interaction: {
  steps?: Array<Record<string, unknown>>;
}): GroundedPlaceLink[] {
  const placesByUrl = new Map<string, GroundedPlaceLink>();

  for (const step of interaction.steps ?? []) {
    if (step.type === 'google_maps_result' && Array.isArray(step.result)) {
      for (const res of step.result as Array<Record<string, unknown>>) {
        if (Array.isArray(res?.places)) {
          for (const place of res.places as Array<Record<string, unknown>>) {
            const url = typeof place.url === 'string' ? place.url : '';
            if (url && !placesByUrl.has(url)) {
              const name =
                typeof place.name === 'string' ? place.name : undefined;
              const reviewSnippets = extractReviewSnippets(
                place.review_snippets,
              );
              placesByUrl.set(url, {
                name,
                url,
                ...(reviewSnippets.length > 0 ? {reviewSnippets} : {}),
              });
            }
          }
        }
      }
    } else if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content as Array<Record<string, unknown>>) {
        if (block.type === 'text' && Array.isArray(block.annotations)) {
          for (const ann of block.annotations as Array<
            Record<string, unknown>
          >) {
            if (ann.type === 'place_citation') {
              const url = typeof ann.url === 'string' ? ann.url : '';
              if (url && !placesByUrl.has(url)) {
                const name =
                  typeof ann.name === 'string' ? ann.name : undefined;
                const reviewSnippets = extractReviewSnippets(
                  ann.review_snippets,
                );
                placesByUrl.set(url, {
                  name,
                  url,
                  ...(reviewSnippets.length > 0 ? {reviewSnippets} : {}),
                });
              }
            } else if (ann.type === 'url_citation') {
              const url = typeof ann.url === 'string' ? ann.url : '';
              if (url && !placesByUrl.has(url)) {
                const name =
                  typeof ann.title === 'string' ? ann.title : undefined;
                placesByUrl.set(url, {name, url});
              }
            }
          }
        }
      }
    }
  }

  return Array.from(placesByUrl.values());
}

const stopSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.enum(['landmark', 'cafe', 'viewpoint']),
  address: z.string().max(300).optional(),
  dwellMinutes: z.number().int().min(5).max(180).optional(),
  arrivalTime: z.string().max(40).optional(),
});

const guideRequestSchema = z.object({
  locationLabel: z.string().min(1).max(200),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  totalMinutes: z.number().int().min(30).max(600),
  pace: z.enum(['relaxed', 'steady', 'brisk']),
  stops: z.array(stopSchema).min(1).max(12),
});

const askRequestSchema = z.object({
  question: z.string().min(2).max(500),
  locationLabel: z.string().min(1).max(200),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  stops: z.array(stopSchema).max(12).optional(),
});

function formatUpstreamError(err: unknown): {status: number; message: string} {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const statusMatch =
    rawMessage.match(/\b(400|401|403|404|429|500|502|503)\b/)?.[1];
  const parsedStatus = statusMatch ? Number(statusMatch) : 500;

  if (
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID') ||
    parsedStatus === 403 ||
    parsedStatus === 401
  ) {
    return {
      status: 403,
      message:
        'Unable to reach the live tour guide service. Please check your API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || parsedStatus === 429) {
    return {
      status: 429,
      message:
        'The live tour guide service is temporarily rate limited. Please try again in a moment.',
    };
  }
  return {
    status: parsedStatus >= 400 && parsedStatus < 600 ? parsedStatus : 500,
    message: 'Could not generate grounded walking notes right now. Please try again.',
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.post('/api/tour/guide', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const parsed = guideRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid tour guide request.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const {locationLabel, latitude, longitude, totalMinutes, pace, stops} =
      parsed.data;

    const stopListText = stops
      .map(
        (stop, idx) =>
          `${idx + 1}. ${stop.name} (${stop.category}${stop.dwellMinutes ? `, ~${stop.dwellMinutes} min stop` : ''}${stop.arrivalTime ? `, arrive ~${stop.arrivalTime}` : ''})${stop.address ? ` — ${stop.address}` : ''}`,
      )
      .join('\n');

    const prompt = [
      `I am walking a ${totalMinutes}-minute (${pace} pace) self-guided half-day tour starting near ${locationLabel}.`,
      'Here is my sequenced route built from Google Maps:',
      stopListText,
      '',
      'Please write a crisp, practical local walking brief using live Google Maps grounding:',
      '1. **Route rhythm**: One short sentence summarizing how the walk flows.',
      '2. **Stop-by-stop highlights**: For each numbered stop, give one tight bullet with what makes it worth pausing for and one specific thing to notice, order, or photograph.',
      '3. **Between stops & pacing**: Briefly note one practical local tip (timing, steep hills, shade, or peak crowds to watch out for).',
      'Keep total length concise (~200–280 words). Do not invent opening hours or prices you cannot verify from Google Maps.',
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are an observant local city walking guide. Ground all place details, reviews, and tips in Google Maps data. Write in clear, natural editorial Markdown without filler or hype.',
        tools: [
          {
            type: 'google_maps',
            latitude,
            longitude,
          },
        ],
        store: false,
      });

      const commentary = interaction.output_text?.trim() ?? '';
      const places = extractGroundedPlaces(
        interaction as unknown as {steps?: Array<Record<string, unknown>>},
      );

      if (!commentary) {
        res.status(502).json({
          error: 'No commentary returned for this route. Please try again.',
        });
        return;
      }

      res.json({commentary, places});
    } catch (err: unknown) {
      console.error('Error in /api/tour/guide:', err);
      const {status, message} = formatUpstreamError(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/tour/ask', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const parsed = askRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please enter a valid question (2–500 characters).',
      });
      return;
    }

    const {question, locationLabel, latitude, longitude, stops} = parsed.data;
    const stopContext =
      stops && stops.length > 0
        ? `Current planned stops:\n${stops.map((s, i) => `${i + 1}. ${s.name} (${s.category})`).join('\n')}`
        : '';

    const prompt = [
      `Location context: near ${locationLabel} (coordinates ${latitude.toFixed(5)}, ${longitude.toFixed(5)}).`,
      stopContext,
      '',
      `Traveler question: ${question}`,
      '',
      'Give a concise, grounded answer citing real nearby places from Google Maps.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are a knowledgeable local walking guide answering questions about nearby spots, cafes, viewpoints, and logistics. Rely strictly on live Google Maps grounding. Keep responses concise and well-structured in Markdown.',
        tools: [
          {
            type: 'google_maps',
            latitude,
            longitude,
          },
        ],
        store: false,
      });

      const answer = interaction.output_text?.trim() ?? '';
      const places = extractGroundedPlaces(
        interaction as unknown as {steps?: Array<Record<string, unknown>>},
      );

      if (!answer) {
        res.status(502).json({
          error: 'No answer returned. Please rephrase and try again.',
        });
        return;
      }

      res.json({answer, places});
    } catch (err: unknown) {
      console.error('Error in /api/tour/ask:', err);
      const {status, message} = formatUpstreamError(err);
      res.status(status).json({error: message});
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Promenade server listening on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
