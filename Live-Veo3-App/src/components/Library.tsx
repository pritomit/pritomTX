import React from 'react';
import { VideoGenerationJob, VeoPromptConfig } from '../types';
import { Folder, Film, Download, Copy, Trash2, Sparkles, ArrowRight } from 'lucide-react';

interface LibraryProps {
  savedJobs: VideoGenerationJob[];
  onRemixConfig: (config: VeoPromptConfig) => void;
  onDeleteJob: (id: string) => void;
  onNavigateToStudio: () => void;
}

export const Library: React.FC<LibraryProps> = ({
  savedJobs,
  onRemixConfig,
  onDeleteJob,
  onNavigateToStudio,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-8">
      {/* Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/20 p-6 md:p-8 shadow-2xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Folder className="w-3.5 h-3.5 text-indigo-400" />
            My Studio Creations Library
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            Saved Veo Generations & Video Projects
          </h2>
          <p className="text-sm text-slate-300">
            All videos generated in this session are stored here. Re-download MP4 streams or click "⚡ Remix" to tweak prompts and create new variations.
          </p>
        </div>
      </div>

      {savedJobs.length === 0 ? (
        <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-12 text-center max-w-md mx-auto space-y-4 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-indigo-400">
            <Film className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Your Library is Empty</h3>
            <p className="text-xs text-slate-400">
              You haven't generated any Veo videos yet. Head over to the Veo Studio to create your first video!
            </p>
          </div>
          <button
            onClick={onNavigateToStudio}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30"
          >
            <span>Go to Veo Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedJobs.map((job) => (
            <div
              key={job.id}
              className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-xl flex flex-col justify-between"
            >
              <div className="relative bg-black aspect-video">
                {job.videoUrl ? (
                  <video
                    src={job.videoUrl}
                    controls
                    loop
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">
                    No Video Stream
                  </div>
                )}
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <p className="text-xs text-slate-200 line-clamp-3 bg-slate-950 p-3 rounded-xl border border-slate-800 italic">
                    "{job.promptConfig.prompt}"
                  </p>

                  <div className="flex flex-wrap gap-1.5 text-[10px] text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                      {job.promptConfig.aspectRatio}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                      {job.promptConfig.resolution}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                      {job.promptConfig.style}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  {job.videoUrl && (
                    <a
                      href={job.videoUrl}
                      download="veo_video.mp4"
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>MP4</span>
                    </a>
                  )}

                  <button
                    onClick={() => onRemixConfig(job.promptConfig)}
                    className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>⚡ Remix</span>
                  </button>

                  <button
                    onClick={() => onDeleteJob(job.id)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
