export type AspectRatio = '16:9' | '9:16';
export type Resolution = '720p' | '1080p';
export type VeoModel = 'veo-3.1-lite-generate-preview' | 'veo-3.1-generate-preview';

export type CameraMotion = 'none' | 'pan_left' | 'pan_right' | 'zoom_in' | 'dolly_out' | 'fpv_orbit' | 'crane_up';

export interface VeoPromptConfig {
  prompt: string;
  style: string;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  model: VeoModel;
  cameraMotion: CameraMotion;
  startingImage?: string; // Base64 data URL
  fps?: number;
  seed?: number;
  durationSeconds?: number;
}

export interface VideoGenerationJob {
  id: string;
  operationName: string;
  promptConfig: VeoPromptConfig;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  statusMessage: string;
  videoUrl?: string;
  createdAt: string;
  error?: string;
}

export interface GalleryVideoItem {
  id: string;
  title: string;
  prompt: string;
  category: 'Cyberpunk' | 'Sci-Fi' | 'Nature' | 'Cinematic' | 'Anime' | 'Photorealistic' | 'Abstract';
  style: string;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  cameraMotion: CameraMotion;
  videoUrl: string;
  thumbnailUrl: string;
  author: string;
  likes: number;
  tags: string[];
  durationSeconds: number;
}

export interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  isSingleLineHtml: boolean;
  createdAt: string;
}

export interface LiveMessage {
  id: string;
  sender: 'user' | 'gemini';
  text: string;
  audioUrl?: string;
  timestamp: string;
  type?: 'text' | 'code' | 'action';
  codeSnippet?: string;
}
