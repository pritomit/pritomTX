import React, { useState } from 'react';
import { VeoPromptConfig, VideoGenerationJob, GalleryVideoItem } from './types';
import { Navbar } from './components/Navbar';
import { VideoStudio } from './components/VideoStudio';
import { Gallery } from './components/Gallery';
import { LiveStudio } from './components/LiveStudio';
import { Library } from './components/Library';

export default function App() {
  const [activeTab, setActiveTab] = useState<'studio' | 'gallery' | 'live' | 'library'>('studio');
  
  const [currentConfig, setCurrentConfig] = useState<VeoPromptConfig>({
    prompt: 'A high-octane cinematic shot of a cool futuristic cat wearing illuminated AR goggles driving a modified cyber-car at top speed through rain-slicked Tokyo highways',
    style: 'Cyberpunk Synthwave',
    aspectRatio: '16:9',
    resolution: '1080p',
    model: 'veo-3.1-lite-generate-preview',
    cameraMotion: 'fpv_orbit',
    durationSeconds: 5,
  });

  const [savedJobs, setSavedJobs] = useState<VideoGenerationJob[]>([]);

  // Remix prompt from Gallery or Library
  const handleRemixPromptFromGallery = (item: GalleryVideoItem) => {
    setCurrentConfig({
      prompt: item.prompt,
      style: item.style,
      aspectRatio: item.aspectRatio,
      resolution: item.resolution,
      model: 'veo-3.1-lite-generate-preview',
      cameraMotion: item.cameraMotion,
      durationSeconds: item.durationSeconds || 5,
    });
    setActiveTab('studio');
  };

  const handleRemixConfigFromLibrary = (config: VeoPromptConfig) => {
    setCurrentConfig({ ...config });
    setActiveTab('studio');
  };

  const handleSaveToLibrary = (job: VideoGenerationJob) => {
    setSavedJobs((prev) => [job, ...prev.filter((j) => j.id !== job.id)]);
  };

  const handleDeleteJob = (id: string) => {
    setSavedJobs((prev) => prev.filter((j) => j.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedJobs.length}
      />

      <main className="flex-1 pb-16">
        {activeTab === 'studio' && (
          <VideoStudio
            currentConfig={currentConfig}
            setCurrentConfig={setCurrentConfig}
            onSaveToLibrary={handleSaveToLibrary}
          />
        )}

        {activeTab === 'gallery' && (
          <Gallery onRemixPrompt={handleRemixPromptFromGallery} />
        )}

        {activeTab === 'live' && <LiveStudio />}

        {activeTab === 'library' && (
          <Library
            savedJobs={savedJobs}
            onRemixConfig={handleRemixConfigFromLibrary}
            onDeleteJob={handleDeleteJob}
            onNavigateToStudio={() => setActiveTab('studio')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <p>
            Veo AI Studio — Powered by <span className="text-slate-300 font-semibold">Veo 3.1 & Gemini 3.6</span>
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Server-side GenAI SDK</span>
            <span>•</span>
            <span>Live Bidirectional Streaming</span>
            <span>•</span>
            <span>Single-Line HTML Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
