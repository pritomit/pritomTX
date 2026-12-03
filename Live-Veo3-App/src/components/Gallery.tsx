import React, { useState } from 'react';
import { GalleryVideoItem, VeoPromptConfig } from '../types';
import { GALLERY_ITEMS } from '../data/galleryData';
import { 
  Compass, Search, Sparkles, Heart, Copy, Check, Play, Film, 
  Tag, Sliders, ArrowUpRight
} from 'lucide-react';

interface GalleryProps {
  onRemixPrompt: (item: GalleryVideoItem) => void;
}

const CATEGORIES = ['All', 'Cyberpunk', 'Sci-Fi', 'Nature', 'Cinematic', 'Anime', 'Photorealistic', 'Abstract'];

export const Gallery: React.FC<GalleryProps> = ({ onRemixPrompt }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [likesMap, setLikesMap] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    GALLERY_ITEMS.forEach((item) => { initial[item.id] = item.likes; });
    return initial;
  });
  const [userLikedMap, setUserLikedMap] = useState<Record<string, boolean>>({});

  const filteredItems = GALLERY_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCopyPrompt = (id: string, promptText: string) => {
    navigator.clipboard.writeText(promptText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleLike = (id: string) => {
    const isLiked = userLikedMap[id];
    setUserLikedMap((prev) => ({ ...prev, [id]: !isLiked }));
    setLikesMap((prev) => ({
      ...prev,
      [id]: isLiked ? prev[id] - 1 : prev[id] + 1,
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-8">
      {/* Header Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-900 border border-purple-500/20 p-6 md:p-8 shadow-2xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold">
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            Veo Video Prompt Showcase & Remix Hub
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            Explore Stunning Veo Videos & Remix Their Prompts
          </h2>
          <p className="text-sm text-slate-300">
            Click <span className="text-purple-300 font-semibold">"⚡ Remix Prompt"</span> on any video to load its full parameters, camera angle, and lighting preset directly into your Veo generator workspace.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xl">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search prompts, tags, styles..."
            className="w-full bg-slate-950/90 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Showcase Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="group relative bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-purple-500/50 transition-all duration-300 overflow-hidden shadow-xl flex flex-col justify-between"
          >
            {/* Media Player Container */}
            <div className="relative bg-black aspect-video overflow-hidden">
              <video
                src={item.videoUrl}
                poster={item.thumbnailUrl}
                loop
                muted
                playsInline
                onMouseEnter={(e) => e.currentTarget.play()}
                onMouseLeave={(e) => e.currentTarget.pause()}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Overlay badges */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/80 text-[10px] font-bold text-slate-200 uppercase">
                  {item.category}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-950/80 backdrop-blur-md border border-indigo-700/80 text-[10px] font-semibold text-indigo-300">
                  {item.aspectRatio}
                </span>
              </div>

              <div className="absolute top-3 right-3">
                <button
                  onClick={() => handleToggleLike(item.id)}
                  className={`p-2 rounded-full backdrop-blur-md border transition ${
                    userLikedMap[item.id]
                      ? 'bg-rose-950/80 border-rose-700 text-rose-400'
                      : 'bg-slate-950/80 border-slate-700 text-slate-300 hover:text-rose-400'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${userLikedMap[item.id] ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Hover Play Prompt Banner */}
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-90 group-hover:opacity-100 transition">
                <p className="text-xs font-bold text-white truncate">{item.title}</p>
                <p className="text-[10px] text-slate-300">by @{item.author} • {likesMap[item.id]} likes</p>
              </div>
            </div>

            {/* Prompt Details */}
            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 font-mono text-[11px]">
                  "{item.prompt}"
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-slate-950 text-slate-400 border border-slate-800 text-[10px]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleCopyPrompt(item.id, item.prompt)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  id={`btn-remix-${item.id}`}
                  onClick={() => onRemixPrompt(item)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-600/20 transition hover:scale-[1.02]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>⚡ Remix Prompt</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
