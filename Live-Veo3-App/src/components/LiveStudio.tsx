import React, { useState, useEffect, useRef } from 'react';
import { playAudioChunk, floatTo16BitPCM, arrayBufferToBase64 } from '../utils/pcmUtils';
import { CodeSnippet } from '../types';
import { 
  Mic, MicOff, Video, VideoOff, ScreenShare, Radio, Code2, 
  Sparkles, Copy, Check, Play, RefreshCw, Layers, ExternalLink, Terminal, Wand2
} from 'lucide-react';

export const LiveStudio: React.FC = () => {
  // Multimodal Live Voice & Vision State
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [transcripts, setTranscripts] = useState<Array<{ sender: 'user' | 'gemini'; text: string }>>([]);

  // Single Line HTML & Coding Studio State
  const [codeQuery, setCodeQuery] = useState('');
  const [isSingleLine, setIsSingleLine] = useState(true);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Audio Context & Media Refs
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const frameIntervalRef = useRef<any>(null);

  // Default Code Sample
  useEffect(() => {
    setGeneratedCode(
      `<div style="height:100vh;margin:0;background:#050814;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#818cf8;font-family:sans-serif;text-align:center;"><canvas id="c"></canvas><h2>Gemini Single-Line HTML Visualizer</h2><script>const c=document.getElementById('c'),x=c.getContext('2d');c.width=300;c.height=150;let t=0;function a(){x.clearRect(0,0,300,150);x.beginPath();for(let i=0;i<300;i++){x.lineTo(i,75+Math.sin(i*0.05+t)*30);}x.strokeStyle='#a855f7';x.lineWidth=3;x.stroke();t+=0.1;requestAnimationFrame(a);}a();</script></div>`
    );
  }, []);

  // Initialize Audio Contexts
  const initAudioContexts = () => {
    if (!inputAudioCtxRef.current) {
      inputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    }
    if (!outputAudioCtxRef.current) {
      outputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
  };

  // Toggle Live Audio Session
  const toggleLiveConnection = async () => {
    if (isLiveConnected) {
      // Disconnect
      if (wsRef.current) wsRef.current.close();
      stopMicrophone();
      stopVideoStream();
      setIsLiveConnected(false);
      return;
    }

    try {
      initAudioContexts();
      const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${location.host}/live`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Gemini Live WebSocket opened');
        setIsLiveConnected(true);
        startMicrophone(ws);
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.audio && outputAudioCtxRef.current) {
            await playAudioChunk(outputAudioCtxRef.current, msg.audio, 24000);
          }
          if (msg.transcript) {
            setTranscripts((prev) => [...prev, { sender: msg.sender, text: msg.text }]);
          }
        } catch (e) {
          console.error('WebSocket message parsing error:', e);
        }
      };

      ws.onclose = () => {
        console.log('Gemini Live WebSocket closed');
        setIsLiveConnected(false);
        stopMicrophone();
        stopVideoStream();
      };

      wsRef.current = ws;
    } catch (err: any) {
      console.error('Failed to connect Live WebSocket:', err);
      alert('Failed to connect to Gemini Live session: ' + err.message);
    }
  };

  // Start Mic Streaming (16kHz PCM)
  const startMicrophone = async (ws: WebSocket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      setIsMicActive(true);

      const ctx = inputAudioCtxRef.current!;
      const source = ctx.createMediaStreamSource(stream);
      const processor = ctx.createScriptProcessor(4096, 1, 1);

      processor.onaudioprocess = (e) => {
        if (ws.readyState === WebSocket.OPEN) {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcmBuffer = floatTo16BitPCM(inputData);
          const base64Pcm = arrayBufferToBase64(pcmBuffer);
          ws.send(JSON.stringify({ audio: base64Pcm }));
        }
      };

      source.connect(processor);
      processor.connect(ctx.destination);
    } catch (err: any) {
      console.error('Microphone error:', err);
      setIsMicActive(false);
      
      // User-friendly alert if permissions are denied or if device has no mic
      if (err.name === 'NotAllowedError' || err.message.includes('Permission dismissed')) {
        alert('Microphone access was denied. Please allow microphone permissions in your browser settings to use Gemini Live.');
      } else {
        alert('Could not access microphone: ' + err.message);
      }
    }
  };

  const stopMicrophone = () => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    setIsMicActive(false);
  };

  // Start Screenshare or Camera Video Stream (1 FPS to Gemini Live)
  const startVideoStream = async (type: 'screen' | 'camera') => {
    try {
      let stream: MediaStream;
      if (type === 'screen') {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        setIsScreenSharing(true);
        setIsCameraActive(false);
      } else {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setIsCameraActive(true);
        setIsScreenSharing(false);
      }

      videoStreamRef.current = stream;

      if (videoElementRef.current) {
        videoElementRef.current.srcObject = stream;
        videoElementRef.current.play();
      }

      // Capture frame 1 FPS
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      frameIntervalRef.current = setInterval(() => {
        if (
          videoElementRef.current &&
          wsRef.current &&
          wsRef.current.readyState === WebSocket.OPEN
        ) {
          canvas.width = 640;
          canvas.height = 360;
          ctx?.drawImage(videoElementRef.current, 0, 0, 640, 360);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
          const base64Jpeg = dataUrl.split(',')[1];
          wsRef.current.send(JSON.stringify({ image: base64Jpeg }));
        }
      }, 1000);

      stream.getVideoTracks()[0].onended = () => {
        stopVideoStream();
      };
    } catch (err) {
      console.error('Video stream error:', err);
      stopVideoStream();
    }
  };

  const stopVideoStream = () => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach((track) => track.stop());
      videoStreamRef.current = null;
    }
    setIsScreenSharing(false);
    setIsCameraActive(false);
  };

  // Single Line HTML Code Generation using Gemini
  const handleGenerateCode = async () => {
    if (!codeQuery.trim()) return;

    setIsGeneratingCode(true);

    try {
      const res = await fetch('/api/generate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: codeQuery,
          singleLine: isSingleLine,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate code');

      if (data.code) {
        setGeneratedCode(data.code);
      }
    } catch (err: any) {
      console.error('Code generation error:', err);
      alert('Code Generator Error: ' + err.message);
    } finally {
      setIsGeneratingCode(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-8">
      {/* Top Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-slate-900 via-pink-950/50 to-slate-900 border border-pink-500/20 p-6 md:p-8 shadow-2xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-300 text-xs font-semibold">
            <Radio className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
            Gemini Live & Multimodal Coding Studio
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            Live Voice, Screenshare & Single-Line HTML Studio
          </h2>
          <p className="text-sm text-slate-300">
            Speak directly with Gemini Live in real time, share your screen or camera, and generate clean single-line HTML or interactive web apps with live preview.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Multimodal Voice & Screenshare Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Session Control Panel */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pink-300 flex items-center gap-2">
                <Radio className="w-4 h-4 text-pink-400" />
                Gemini Live Stream Connection
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                isLiveConnected 
                  ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}>
                {isLiveConnected ? 'Connected Live' : 'Disconnected'}
              </span>
            </div>

            {/* Main Connect / Disconnect Toggle Button */}
            <button
              onClick={toggleLiveConnection}
              className={`w-full py-3.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${
                isLiveConnected
                  ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
                  : 'bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 shadow-pink-600/30'
              }`}
            >
              {isLiveConnected ? (
                <>
                  <MicOff className="w-4 h-4" />
                  <span>End Gemini Live Session</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 animate-bounce" />
                  <span>Start Gemini Live Voice Session</span>
                </>
              )}
            </button>

            {/* Screenshare & Webcam Stream Buttons */}
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-slate-300">Share Screen / Camera with Gemini:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => startVideoStream('screen')}
                  disabled={!isLiveConnected || isScreenSharing}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition ${
                    isScreenSharing
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 disabled:opacity-50'
                  }`}
                >
                  <ScreenShare className="w-4 h-4 text-pink-400" />
                  <span>{isScreenSharing ? 'Sharing Screen...' : 'Screenshare'}</span>
                </button>

                <button
                  onClick={() => startVideoStream('camera')}
                  disabled={!isLiveConnected || isCameraActive}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition ${
                    isCameraActive
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 disabled:opacity-50'
                  }`}
                >
                  <Video className="w-4 h-4 text-purple-400" />
                  <span>{isCameraActive ? 'Camera On' : 'Webcam Feed'}</span>
                </button>
              </div>
            </div>

            {/* Video Feed Monitor */}
            <video
              ref={videoElementRef}
              muted
              playsInline
              className={`w-full h-36 object-cover rounded-xl border border-slate-800 bg-black ${
                isScreenSharing || isCameraActive ? 'block' : 'hidden'
              }`}
            />

            {/* Live Audio & Transcript Log */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">Live Transcript Log:</p>
              <div className="h-36 bg-slate-950/90 border border-slate-800 rounded-xl p-3 overflow-y-auto space-y-2 text-xs font-mono">
                {transcripts.length === 0 ? (
                  <p className="text-slate-500 text-[11px] italic">
                    Live speech transcripts will appear here when you speak with Gemini Live...
                  </p>
                ) : (
                  transcripts.map((t, idx) => (
                    <div key={idx} className={`p-2 rounded-lg ${t.sender === 'user' ? 'bg-indigo-950/60 text-indigo-200' : 'bg-pink-950/60 text-pink-200'}`}>
                      <span className="font-bold uppercase text-[10px] block opacity-70">{t.sender}</span>
                      <span>{t.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Single-Line HTML & Live Code Generator Studio */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pink-300 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-pink-400" />
                Single-Line HTML & Interactive Code Generator
              </h3>
              
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSingleLine}
                  onChange={(e) => setIsSingleLine(e.target.checked)}
                  className="rounded border-slate-700 text-pink-600 focus:ring-pink-500"
                />
                <span className="font-semibold text-pink-200">Single Line Mode</span>
              </label>
            </div>

            {/* Code Query Input */}
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={codeQuery}
                  onChange={(e) => setCodeQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerateCode()}
                  placeholder="E.g., Create a single line HTML glowing 3D particle audio visualizer..."
                  className="w-full bg-slate-950/90 border border-slate-800 rounded-xl pl-4 pr-32 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500"
                />

                <button
                  onClick={handleGenerateCode}
                  disabled={isGeneratingCode || !codeQuery.trim()}
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 rounded-lg bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-bold transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Wand2 className={`w-3.5 h-3.5 ${isGeneratingCode ? 'animate-spin' : ''}`} />
                  <span>{isGeneratingCode ? 'Generating...' : 'Create HTML'}</span>
                </button>
              </div>

              {/* Sample Code Prompts */}
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[11px] text-slate-400 self-center">Try:</span>
                {[
                  "Audio reactive canvas equalizer",
                  "Cyberpunk neon countdown clock",
                  "Interactive 3D particle globe"
                ].map((sample) => (
                  <button
                    key={sample}
                    onClick={() => { setCodeQuery(sample); }}
                    className="text-[11px] text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800 px-2.5 py-1 rounded-lg transition"
                  >
                    "{sample}"
                  </button>
                ))}
              </div>
            </div>

            {/* Code Output Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-pink-400" />
                  Generated Code Output {isSingleLine && '(Single Line Minified HTML)'}
                </label>

                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>

              <textarea
                value={generatedCode}
                onChange={(e) => setGeneratedCode(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 font-mono text-[11px] text-emerald-400 border border-slate-800 rounded-xl p-3 focus:outline-none focus:border-pink-500 resize-none"
              />
            </div>

            {/* Live Interactive Sandbox Preview */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Live Interactive Sandbox Preview
              </label>

              <div className="rounded-xl overflow-hidden border border-slate-800 bg-black aspect-video relative shadow-2xl">
                <iframe
                  srcDoc={generatedCode}
                  title="Single Line HTML Preview"
                  sandbox="allow-scripts"
                  className="w-full h-full border-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
