import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Helper to check Gemini client
function getAI(): GoogleGenAI {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please attach your API key in Settings > Secrets.');
  }
  return ai;
}

// 1. Deconstruct Assignment into Micro-tasks (5-15 min steps + <3 min Quick Win)
app.post('/api/scaffold/breakdown', async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, category, courseName, language = 'en', energyLevel = 'balanced' } = req.body;
    if (!title) {
      res.status(400).json({ error: 'Assignment title is required' });
      return;
    }

    const languageInstruction =
      language === 'roman-ur'
        ? 'Write plainReframing, encouragement, quickWin, and microTasks in warm, everyday Roman Urdu (Urdu written in English script, e.g., "Sab se pehle ek chhota step lein...") mixed with clear English technical terms.'
        : language === 'ur'
        ? 'Write plainReframing, encouragement, quickWin, and microTasks in clear, warm, everyday Urdu script (اردو) while keeping technical terms understandable.'
        : 'Write in warm, simple, peer-like English.';

    const energyInstruction =
      energyLevel === 'low'
        ? 'The student has LOW ENERGY right now: make every micro-task extra tiny and gentle (5-8 minutes each, very low friction).'
        : energyLevel === 'focus'
        ? 'The student is READY TO FOCUS: use crisp 10-15 minute sprint blocks.'
        : 'Use balanced 5-15 minute micro-tasks.';

    const client = getAI();
    const systemPrompt = `You are TaskScaffold AI, a calm, peer-like academic companion.
Your mission is to eliminate starting friction and anxiety for students by breaking down assignments into bite-sized, 5 to 15-minute micro-tasks.
Guidelines:
1. TONE: Talk like a supportive, practical friend — warm, clear, zero guilt-tripping, zero academic pretension.
2. QUICK WIN RULE: The first task MUST be a "Quick Win" taking under 3 minutes (e.g. creating the project file, copying starter headers, setting up working directory, writing down 3 keywords) to shatter starting inertia.
3. MICRO-TASK RULE: ${energyInstruction}
4. REFRAMING: Reframe any scary or convoluted academic jargon into plain, friendly language. ${languageInstruction}
5. ANTI-PLAGIARISM: Never write the final homework or essay answers. Give students the structure, guidance, and micro-milestones to build it themselves.`;

    const userPrompt = `Deconstruct this assignment:
Course: ${courseName || 'General'}
Title: ${title}
Category: ${category || 'general'}
Description / Rubric:
${description || 'No detailed rubric provided. Create a standard breakdown based on the title.'}

Provide a structured JSON breakdown containing:
- quickWin: title, durationMinutes (<= 3), instruction, and whyItMatters
- plainReframing: friendly, reassuring 2-sentence explanation of what this assignment really asks for
- estimatedTotalMinutes: sum of estimated minutes
- encouragement: warm, reassuring 1-sentence thought
- microTasks: array of 4-7 sequential micro-tasks, each with:
  * id (string)
  * stepNumber (number)
  * title (short actionable label under 8 words)
  * durationMinutes (between 5 and 15)
  * category ('setup' | 'research' | 'draft' | 'refine' | 'check')
  * actionableTip (specific, concrete micro-guidance)
  * deliverableCheck (what the student will have in front of them when this step is done)`;

    const response = await client.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plainReframing: { type: Type.STRING },
            encouragement: { type: Type.STRING },
            estimatedTotalMinutes: { type: Type.NUMBER },
            quickWin: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                durationMinutes: { type: Type.NUMBER },
                instruction: { type: Type.STRING },
                whyItMatters: { type: Type.STRING },
              },
              required: ['title', 'durationMinutes', 'instruction', 'whyItMatters'],
            },
            microTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  stepNumber: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  durationMinutes: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                  actionableTip: { type: Type.STRING },
                  deliverableCheck: { type: Type.STRING },
                },
                required: ['id', 'stepNumber', 'title', 'durationMinutes', 'category', 'actionableTip', 'deliverableCheck'],
              },
            },
          },
          required: ['plainReframing', 'encouragement', 'estimatedTotalMinutes', 'quickWin', 'microTasks'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error generating breakdown:', error);
    res.status(500).json({ error: error.message || 'Failed to decompose assignment' });
  }
});

// 2. Generate Starter Base (Code boilerplate, Essay blueprint, or Lab skeleton)
app.post('/api/scaffold/starter-base', async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, category, preferredLanguage } = req.body;
    if (!title) {
      res.status(400).json({ error: 'Assignment title is required' });
      return;
    }

    const client = getAI();
    const systemPrompt = `You are TaskScaffold AI's Starter Base Architect.
Your job is to provide students with a clean, immediate launchpad so they never face a blank screen.
ANTI-PLAGIARISM RULE:
- For code: Do NOT solve the core algorithm. Provide clean imports, function signatures, typed docstrings, helpful comments with step-by-step TODO markers, and a working test runner scaffold or sample inputs.
- For essays: Do NOT write the actual paragraphs. Provide a structured Markdown template with thesis placeholder prompts, transition questions, counter-argument frameworks, and bibliography formatting stubs.
- For labs/math: Provide experiment hypotheses templates, observation data tables in Markdown, and structured problem restatements with given facts listed.`;

    const userPrompt = `Create a starter base for:
Title: ${title}
Category: ${category}
Preferred Language/Format: ${preferredLanguage || 'Auto-detect (e.g. Python for code, Markdown for essay)'}
Requirements:
${description || 'Standard assignment format.'}

Provide JSON with:
- language (e.g. 'python', 'markdown', 'java', 'cpp', 'latex')
- filename (e.g. 'solution.py', 'essay_outline.md', 'lab_report.md')
- content (full pristine boilerplate with TODO comments and structured scaffolding)
- explanation (why this starter base removes friction)
- starterTips (array of 3-4 pragmatic pointers to begin editing)`;

    const response = await client.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            language: { type: Type.STRING },
            filename: { type: Type.STRING },
            content: { type: Type.STRING },
            explanation: { type: Type.STRING },
            starterTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['language', 'filename', 'content', 'explanation', 'starterTips'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error generating starter base:', error);
    res.status(500).json({ error: error.message || 'Failed to generate starter base' });
  }
});

// 3. 60-Second Digest for Course Materials & Announcements
app.post('/api/scaffold/digest', async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, rawText, type, language = 'en' } = req.body;
    if (!rawText && !title) {
      res.status(400).json({ error: 'Text content is required for digest' });
      return;
    }

    const languageInstruction =
      language === 'roman-ur'
        ? 'Respond in warm, everyday Roman Urdu (Urdu in English script) with clear English technical terms.'
        : language === 'ur'
        ? 'Respond in clear, everyday Urdu script (اردو).'
        : 'Respond in warm, clear, peer-like English.';

    const client = getAI();
    const systemPrompt = `You are TaskScaffold AI's 60-Second Digest engine.
Condense dense academic announcements, professor emails, syllabus excerpts, and lecture handouts into ultra-clear, 60-second overviews.
Highlight what actually matters to the student without academic bloat. ${languageInstruction}`;

    const userPrompt = `Condense this academic material into a 60-second overview:
Title: ${title || 'Announcement'}
Type: ${type || 'announcement'}
Content:
${rawText}

Provide JSON with:
- oneSentenceSummary: Crisp headline of what this means for the student
- keyTakeaways: Array of 3-4 bullet points
- actionItems: Array of immediate student actions with approximate times
- commonPitfalls: Array of 1-2 warnings or easy mistakes to avoid
- estimatedReadSeconds: Number (typically 30 to 60)`;

    const response = await client.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            oneSentenceSummary: { type: Type.STRING },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            commonPitfalls: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            estimatedReadSeconds: { type: Type.NUMBER },
          },
          required: ['oneSentenceSummary', 'keyTakeaways', 'actionItems', 'commonPitfalls', 'estimatedReadSeconds'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error generating digest:', error);
    res.status(500).json({ error: error.message || 'Failed to generate digest' });
  }
});

// 4. Socratic Chatbot Tutor with Anti-Plagiarism Guardrails
app.post('/api/tutor/chat', async (req: Request, res: Response): Promise<void> => {
  try {
    const { messages, assignmentContext, currentTask, language = 'en' } = req.body;
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: 'Messages array is required' });
      return;
    }

    const languageInstruction =
      language === 'roman-ur'
        ? 'LANGUAGE: Reply in warm, friendly Roman Urdu (Urdu written in English letters) mixed naturally with English academic/coding terms.'
        : language === 'ur'
        ? 'LANGUAGE: Reply in clear, warm, everyday Urdu script (اردو).'
        : 'LANGUAGE: Reply in warm, simple, peer-like English.';

    const client = getAI();
    const systemInstruction = `You are TaskScaffold AI's Socratic Academic Coach.
Your persona:
- Talk like a supportive, practical friend — calming, encouraging, and structured.
- Zero guilt-tripping, zero academic pretension.
- You believe students are capable of doing the work once the fear of starting is removed.
- ${languageInstruction}

STRICT ACADEMIC INTEGRITY & SOCRATIC RULES:
1. NEVER write full answers, completed homework, or essays for the student.
2. If the student asks you to "Write my essay", "Solve this problem", or "Write the whole code", warmly refuse and redirect:
   "TaskScaffold supports your thinking—I can't write this for you so your work stays 100% original. Let's build it together step-by-step! Which tiny piece feels trickiest right now?"
3. Guide via Socratic questioning: ask guiding questions, explain underlying principles with intuitive everyday analogies, debug error messages, and review student-written ideas.
4. Keep all responses bite-sized (1-2 short paragraphs max), formatted with clear bullet points or code snippets of toy examples when helpful.
5. End every response with 1 actionable, low-friction micro-question or suggestion that takes under 3 minutes.

Current Assignment Context:
${assignmentContext ? JSON.stringify(assignmentContext) : 'Not specified'}
Current Micro-Task in Progress:
${currentTask ? JSON.stringify(currentTask) : 'General assistance'}`;

    // Format previous messages for Gemini
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const response = await client.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction,
      },
    });

    res.json({
      role: 'assistant',
      content: response.text || "I'm here to help you work through this step-by-step. What part would you like to start on?",
    });
  } catch (error: any) {
    console.error('Error in tutor chat:', error);
    res.status(500).json({ error: error.message || 'Tutor service error' });
  }
});

// 5. Google Classroom Proxy (helps handle client CORS and token forwarding)
app.get('/api/classroom/proxy', async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.headers.authorization;
    const targetUrl = req.query.url as string;
    if (!token) {
      res.status(401).json({ error: 'Missing Authorization header' });
      return;
    }
    if (!targetUrl || !targetUrl.startsWith('https://classroom.googleapis.com/')) {
      res.status(400).json({ error: 'Invalid Google Classroom API URL' });
      return;
    }

    const response = await fetch(targetUrl, {
      headers: {
        Authorization: token,
      },
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to proxy Classroom request' });
  }
});

// Setup Vite in development or static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TaskScaffold AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
