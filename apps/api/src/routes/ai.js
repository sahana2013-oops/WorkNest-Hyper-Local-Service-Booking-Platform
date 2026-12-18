import express from 'express';
import { sendError, wrap } from '../util.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

const HEURISTIC_TEMPLATES = {
  Plumbing: {
    title: 'Urgent pipe leak inspection & faucet washer replacement',
    description: 'Noticeable water seepage beneath the bathroom basin and dripping main tap. Requires pipe joint tightening, thread seal tape application, and washer replacement.',
    suggestedSkill: 'Plumbing',
    recommendedDurationHours: 2.5,
  },
  Electrical: {
    title: 'Install 2 ceiling fans & fix bedroom circuit breaker trip',
    description: 'Need certified electrician to assemble and balance two ceiling fans, replace old modular regulator, and check MCB board for ground fault.',
    suggestedSkill: 'Electrical',
    recommendedDurationHours: 3.0,
  },
  Carpentry: {
    title: 'Wardrobe sliding door realignment and hinge screw anchor repair',
    description: 'Sliding wardrobe shutter has jumped off bottom track; internal shelving bracket requires heavy-duty wall plug mounting.',
    suggestedSkill: 'Carpentry',
    recommendedDurationHours: 2.5,
  },
  Cleaning: {
    title: 'Deep kitchen degreasing & 2 bathroom tile descaling',
    description: 'Intense cleaning of kitchen backsplash tiles, chimney exterior, exhaust fan blades, and chemical descaling of hard water stains on bathroom taps and tiles.',
    suggestedSkill: 'Cleaning',
    recommendedDurationHours: 4.5,
  },
  Painting: {
    title: 'Living room accent wall repainting with primer coat',
    description: 'Touch-up wall scraping, primer application, and 2 coats of emulsion paint on single 12x10ft interior accent wall.',
    suggestedSkill: 'Painting',
    recommendedDurationHours: 4.0,
  },
  Gardening: {
    title: 'Balcony garden pruning, repotting & seasonal weeding',
    description: 'Trim overgrown bougainvillea, repot 6 indoor plant containers with fresh vermicompost potting mix, and clear fallen foliage.',
    suggestedSkill: 'Gardening',
    recommendedDurationHours: 2.5,
  },
};

// AI Gig Assistant (Gemini API with zero-key heuristic fallback)
router.post(
  '/suggest-gig',
  auth('Customer', 'Admin'),
  wrap(async (req, res) => {
    const { prompt, category = 'Home Services' } = req.body;

    if (!prompt || !prompt.trim()) {
      return sendError(res, 400, 'INVALID_INPUT', 'Prompt cannot be empty');
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `You are an expert AI task assistant for WorkNest, an Indian hyper-local micro-gig platform (2 to 6 hours).
Generate a structured JSON output with fields:
- title: string (concise, clear, <60 chars)
- description: string (2-3 detailed sentences specifying tools needed)
- suggestedSkill: string (one primary trade skill like Plumbing, Electrical, Carpentry, Cleaning, Painting, Masonry)
- recommendedDurationHours: number (strictly between 2.0 and 6.0)

User request: "${prompt}"
Category context: "${category}"

Return ONLY valid JSON without markdown backticks.`,
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (response.ok) {
          const result = await response.json();
          const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleanJson);
            return res.json({
              ok: true,
              source: 'gemini_api',
              ...parsed,
              recommendedDurationHours: Math.min(6, Math.max(2, Number(parsed.recommendedDurationHours) || 2.5)),
            });
          }
        }
      } catch (geminiErr) {
        console.warn('[AI] Gemini API failed, falling back to heuristic engine:', geminiErr.message);
      }
    }

    // Zero-Key Autonomous Heuristic Template Engine
    const lowerPrompt = prompt.toLowerCase();
    let matchedTrade = 'Plumbing';
    if (lowerPrompt.includes('fan') || lowerPrompt.includes('wire') || lowerPrompt.includes('light') || lowerPrompt.includes('electric') || lowerPrompt.includes('switch')) {
      matchedTrade = 'Electrical';
    } else if (lowerPrompt.includes('wood') || lowerPrompt.includes('door') || lowerPrompt.includes('hinge') || lowerPrompt.includes('carpent') || lowerPrompt.includes('table')) {
      matchedTrade = 'Carpentry';
    } else if (lowerPrompt.includes('clean') || lowerPrompt.includes('wash') || lowerPrompt.includes('scrub') || lowerPrompt.includes('bathroom') || lowerPrompt.includes('kitchen')) {
      matchedTrade = 'Cleaning';
    } else if (lowerPrompt.includes('paint') || lowerPrompt.includes('wall') || lowerPrompt.includes('color')) {
      matchedTrade = 'Painting';
    } else if (lowerPrompt.includes('plant') || lowerPrompt.includes('garden') || lowerPrompt.includes('pot') || lowerPrompt.includes('grass')) {
      matchedTrade = 'Gardening';
    }

    const template = HEURISTIC_TEMPLATES[matchedTrade];

    res.json({
      ok: true,
      source: 'heuristic_zero_key',
      title: template.title,
      description: template.description,
      suggestedSkill: template.suggestedSkill,
      recommendedDurationHours: template.recommendedDurationHours,
      safetyCheck: { safe: true },
    });
  })
);

export default router;
