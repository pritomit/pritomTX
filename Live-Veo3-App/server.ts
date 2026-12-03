import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, LiveServerMessage, Modality, GenerateVideosOperation } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';

const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const app = express();
app.use(express.json({ limit: '50mb' }));

// 1. API Route: Prompt Magic Enhancer using Gemini 3.6 Flash
app.post('/api/generate-prompt', async (req, res) => {
  try {
    const { prompt, style, cameraMotion } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const systemInstruction = `You are a master cinematographer and expert AI video prompt designer for Veo 3.1 video generation. 
Your task is to take a raw user idea and expand it into a visually stunning, highly detailed Veo video generation prompt.
Incorporate details about:
- Lighting (e.g. volumetric rays, anamorphic lens flares, golden hour, soft neon diffusion)
- Camera work and movement (e.g. ${cameraMotion || 'cinematic slow pan'}, smooth 60fps tracking)
- Texture and environmental atmosphere (e.g. wet rain reflections, floating dust motes, 8k render, hyper-detailed depth of field)
- Visual style: ${style || 'Cinematic Photorealistic'}

Keep the expanded output concise yet packed with visual direction (around 2-4 sentences max). Output ONLY the final prompt text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Raw idea: "${prompt}". Style: "${style || 'Cinematic'}". Camera motion: "${cameraMotion || 'Cinematic pan'}". Enrich this into a top-tier Veo video prompt.`,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    const enhancedPrompt = response.text?.trim() || prompt;
    res.json({ enhancedPrompt });
  } catch (error: any) {
    console.error('Error enhancing prompt:', error);
    res.status(500).json({ error: error.message || 'Failed to enhance prompt' });
  }
});

// 2. API Route: Start Veo Video Generation
app.post('/api/generate-video', async (req, res) => {
  try {
    if (!apiKey) {
      return res.status(400).json({ 
        error: 'GEMINI_API_KEY missing. Please configure key in Secrets panel.' 
      });
    }

    const { promptConfig } = req.body;
    if (!promptConfig || !promptConfig.prompt) {
      return res.status(400).json({ error: 'Invalid prompt configuration' });
    }

    const modelName = promptConfig.model || 'veo-3.1-lite-generate-preview';

    const generatePayload: any = {
      model: modelName,
      prompt: promptConfig.prompt,
      config: {
        numberOfVideos: 1,
        resolution: promptConfig.resolution || '720p',
        aspectRatio: promptConfig.aspectRatio || '16:9',
      },
    };

    if (promptConfig.startingImage) {
      // Parse base64 image data
      const matches = promptConfig.startingImage.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        generatePayload.image = {
          mimeType: matches[1],
          imageBytes: matches[2],
        };
      }
    }

    console.log(`Starting Veo generation with model ${modelName}...`);
    const operation = await ai.models.generateVideos(generatePayload);

    res.json({
      operationName: operation.name,
      promptConfig,
    });
  } catch (error: any) {
    console.error('Error starting video generation:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to initialize video generation' 
    });
  }
});

// 3. API Route: Check Veo Video Status
app.post('/api/video-status', async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) {
      return res.status(400).json({ error: 'operationName is required' });
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });

    res.json({
      done: updated.done,
      error: updated.error ? (updated.error.message || 'Operation failed') : null,
      hasVideo: !!updated.response?.generatedVideos?.[0]?.video?.uri,
    });
  } catch (error: any) {
    console.error('Error checking video status:', error);
    res.status(500).json({ error: error.message || 'Failed to check video status' });
  }
});

// 4. API Route: Stream / Download Completed Veo Video
app.post('/api/video-download', async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) {
      return res.status(400).json({ error: 'operationName is required' });
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });

    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      return res.status(404).json({ error: 'Video URI not found in operation result' });
    }

    console.log('Fetching video binary stream from Veo URI...');
    const videoRes = await fetch(uri, {
      headers: {
        'x-goog-api-key': apiKey,
      },
    });

    if (!videoRes.ok) {
      throw new Error(`Failed to download video stream from Google storage: ${videoRes.statusText}`);
    }

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'inline; filename="veo_generated_video.mp4"');

    if (videoRes.body) {
      const reader = videoRes.body.getReader();
      const pump = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(value);
        }
          res.end();
      };
      await pump();
    } else {
      const buffer = await videoRes.arrayBuffer();
      res.send(Buffer.from(buffer));
    }
  } catch (error: any) {
    console.error('Error downloading video:', error);
    res.status(500).json({ error: error.message || 'Failed to download video stream' });
  }
});

// 5. API Route: Single Line HTML & Interactive Code Generator using Gemini
app.post('/api/generate-code', async (req, res) => {
  try {
    const { userQuery, singleLine } = req.body;
    if (!userQuery) {
      return res.status(400).json({ error: 'User query is required' });
    }

    const systemInstruction = singleLine
      ? `You are an expert single-line HTML code generator. Create a self-contained, fully functional, visually stunning HTML snippet in a SINGLE line (minified, with embedded <style> and <script> if needed) that accomplishes the requested task. Do not wrap in markdown codeblocks. Return ONLY the raw single-line HTML string.`
      : `You are a frontend expert. Create a self-contained, interactive HTML/CSS/JS component that fulfills the user's request. Make it modern, responsive, and beautifully styled with embedded CSS and JS. Return ONLY the HTML code without markdown codeblocks or conversational text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userQuery,
      config: {
        systemInstruction,
      },
    });

    let code = response.text || '';
    // Strip markdown backticks if present
    code = code.replace(/^```html\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();

    if (singleLine) {
      code = code.replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();
    }

    res.json({ code });
  } catch (error: any) {
    console.error('Error generating code:', error);
    res.status(500).json({ error: error.message || 'Failed to generate code' });
  }
});

const server = createServer(app);

// 6. WebSocket Server for Gemini Live Real-time Multimodal (Audio, Video, Screenshare)
const wss = new WebSocketServer({ server, path: '/live' });

wss.on('connection', async (clientWs: WebSocket) => {
  console.log('Client connected to Gemini Live WebSocket');

  let session: any = null;

  try {
    session = await ai.live.connect({
      model: 'gemini-3.1-flash-live-preview',
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: 'You are Gemini Live, an AI Video, Screen & Code Assistant for Veo AI Studio. Respond naturally, help users describe video scenes, review screenshares, and assist with creative single-line HTML code.',
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          if (clientWs.readyState !== WebSocket.OPEN) return;

          // Check for audio output
          const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (audio) {
            clientWs.send(JSON.stringify({ type: 'audio', audio }));
          }

          // Check for text transcriptions
          if ((message as any).outputTranscription?.text) {
            clientWs.send(JSON.stringify({ 
              type: 'transcript', 
              text: (message as any).outputTranscription.text,
              sender: 'gemini' 
            }));
          }

          if ((message as any).inputTranscription?.text) {
            clientWs.send(JSON.stringify({ 
              type: 'transcript', 
              text: (message as any).inputTranscription.text,
              sender: 'user' 
            }));
          }

          if (message.serverContent?.interrupted) {
            clientWs.send(JSON.stringify({ type: 'interrupted' }));
          }
        },
        onclose: () => {
          console.log('Gemini Live session closed');
        },
        onerror: (err) => {
          console.error('Gemini Live session error:', err);
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'error', message: err.message || 'Live session error' }));
          }
        }
      },
    });
  } catch (err: any) {
    console.error('Failed to connect to Gemini Live API:', err);
    clientWs.send(JSON.stringify({ type: 'error', message: 'Failed to establish Gemini Live connection. ' + err.message }));
  }

  clientWs.on('message', (data) => {
    if (!session) return;
    try {
      const parsed = JSON.parse(data.toString());
      if (parsed.audio) {
        session.sendRealtimeInput({
          audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
        });
      } else if (parsed.image) {
        // Frame from screenshare or webcam
        session.sendRealtimeInput({
          video: { data: parsed.image, mimeType: 'image/jpeg' },
        });
      } else if (parsed.text) {
        session.sendRealtimeInput({
          text: parsed.text,
        });
      }
    } catch (e) {
      console.error('Error handling WebSocket message:', e);
    }
  });

  clientWs.on('close', () => {
    if (session && typeof session.close === 'function') {
      try { session.close(); } catch (_) {}
    }
  });
});

// Vite Middleware setup for full-stack dev / production
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'custom',
  });

  app.use(vite.middlewares);

  app.use('*all', async (req, res, next) => {
    const url = req.originalUrl;
    try {
      let template = await vite.transformIndexHtml(url, `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Veo AI Studio — Video Generator & Gemini Live Remix</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/index.css">
</head>
<body class="bg-slate-950 text-slate-100 font-sans antialiased min-h-screen">
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*all', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
