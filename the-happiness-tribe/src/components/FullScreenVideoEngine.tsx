import { useEffect, useRef, useState } from 'react';
import { TribeImage } from './TribeImage.tsx';
import { CheckCircle2, ExternalLink, Maximize2, Minimize2, Sparkles, X } from 'lucide-react-tribe';
import type { SundaySession } from '../types/tribe.ts';

interface FullScreenVideoEngineProps {
  session: SundaySession;
  isOpen: boolean;
  onClose: () => void;
}

function resolveYouTubeId(session: SundaySession) {
  const directId = session.youtube_id?.trim();
  if (directId && /^[\w-]{11}$/.test(directId)) return directId;

  try {
    const url = new URL(session.video_url);
    if (url.hostname === 'youtu.be' || url.hostname.endsWith('.youtu.be')) {
      return url.pathname.split('/').filter(Boolean)[0] ?? null;
    }
    if (url.hostname.includes('youtube.com')) {
      const watchId = url.searchParams.get('v');
      if (watchId && /^[\w-]{11}$/.test(watchId)) return watchId;
      const pathId = url.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})/);
      return pathId?.[1] ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

export function FullScreenVideoEngine({ session, isOpen, onClose }: FullScreenVideoEngineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLIFrameElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chapters' | 'takeaways' | 'transcript'>('chapters');
  const [activeChapter, setActiveChapter] = useState(session.chapters[0]?.time ?? '00:00');
  const youtubeId = resolveYouTubeId(session);
  const directVideoUrl = /\.(mp4|webm|ogg)(?:[?#].*)?$/i.test(session.video_url?.trim() ?? '') ? session.video_url.trim() : null;

  useEffect(() => {
    const syncFullscreenState = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', syncFullscreenState);
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
  }, []);

  if (!isOpen) return null;

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement === containerRef.current) {
      void document.exitFullscreen();
    } else {
      void containerRef.current.requestFullscreen().catch(() => undefined);
    }
  };

  const jumpToChapter = (time: string, seconds: number) => {
    setActiveChapter(time);
    playerRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'seekTo', args: [seconds, true] }),
      '*',
    );
    playerRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
      '*',
    );
  };

  const embedUrl = youtubeId
    ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&controls=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`
    : null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col select-none overflow-hidden bg-slate-950 text-white"
    >
      <header className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-3 backdrop-blur-xl sm:px-6 sm:py-4">
        <div className="min-w-0 pr-4">
          <h2 className="truncate text-base font-bold text-white sm:text-lg">{session.title}</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Hosted by {session.host_name}{session.guest_name ? ` · ${session.guest_name}` : ''}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/20"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 transition-colors hover:bg-white/20"
            aria-label="Close video player"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        <main className="flex min-h-0 flex-col justify-center bg-black lg:col-span-8 xl:col-span-9">
          <div className="relative mx-auto aspect-video max-h-full w-full overflow-hidden bg-black">
            {directVideoUrl ? (
              <video className="absolute inset-0 h-full w-full" src={directVideoUrl} controls autoPlay playsInline />
            ) : embedUrl ? (
              <iframe
                ref={playerRef}
                key={youtubeId}
                src={embedUrl}
                title={session.title}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <TribeImage
                  src={session.thumbnail_url}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-slate-950/55" />
                <div className="relative z-10 max-w-md px-6 text-center">
                  <p className="text-lg font-semibold">Video not connected yet</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    This session needs a valid YouTube video link before playback and quality settings are available.
                  </p>
                  {session.video_url && (
                    <a
                      href={session.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25"
                    >
                      Open session link <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>

        <aside className="flex min-h-0 flex-col border-t border-white/10 bg-slate-900 lg:col-span-4 lg:border-l lg:border-t-0 xl:col-span-3">
          <div className="flex border-b border-white/10 bg-slate-950/80 p-2">
            {(['chapters', 'takeaways', 'transcript'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex-1 rounded-lg py-2 text-xs font-bold capitalize transition-colors ${
                  activeTab === tab ? 'bg-[#0B5CF5] text-white shadow-lg shadow-blue-950/40' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab === 'transcript' ? 'AI Notes' : tab === 'chapters' ? `Chapters (${session.chapters.length})` : 'Takeaways'}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {activeTab === 'chapters' && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Video timeline chapters</p>
                {session.chapters.map((chapter) => (
                  <button
                    key={chapter.time}
                    type="button"
                    onClick={() => jumpToChapter(chapter.time, chapter.seconds)}
                    className={`flex w-full items-center justify-between rounded-xl p-3 text-left transition-all ${
                      activeChapter === chapter.time
                        ? 'border border-blue-400/70 bg-blue-950/60 text-white shadow-lg shadow-blue-950/30'
                        : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span className="min-w-0 pr-3">
                      <span className="font-mono text-xs font-bold tabular-nums text-amber-300">{chapter.time}</span>
                      <span className="mt-0.5 block truncate text-xs font-medium text-slate-200">{chapter.title}</span>
                    </span>
                    <span className="text-xs text-blue-300">Play</span>
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'takeaways' && (
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Key session takeaways</p>
                {session.takeaways.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-200 shadow-lg shadow-black/10 backdrop-blur-md">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'transcript' && (
              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2.5 text-amber-300">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span className="font-semibold">Session notes</span>
                </div>
                <p className="leading-relaxed">{session.summary}</p>
                <p className="leading-relaxed text-slate-400">
                  Hosted by {session.host_name}{session.guest_name ? ` with ${session.guest_name}` : ''}.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
