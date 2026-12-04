import { useEffect, useRef, useState } from 'react';
import { BookOpen, FileText, Pause, Play, Volume2, Youtube } from 'lucide-react-tribe';
import type { PodcastEpisode } from '../types/tribe.ts';

interface PodcastHubProps {
  episodes: PodcastEpisode[];
  onOpenStudio?: () => void;
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PodcastHub({ episodes, onOpenStudio }: PodcastHubProps) {
  const [selectedId, setSelectedId] = useState<string>(episodes[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [activeTab, setActiveTab] = useState<'chapters' | 'notes' | 'transcript'>('chapters');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeEpisode = episodes.find((e) => e.id === selectedId) ?? episodes[0];

  useEffect(() => {
    if (!activeEpisode) return;
    setCurrentSeconds(0);
    setIsPlaying(false);
  }, [activeEpisode?.id]);

  // Smooth timer progression for audio player when playing
  useEffect(() => {
    if (!isPlaying || !activeEpisode) return;
    const interval = window.setInterval(() => {
      setCurrentSeconds((prev) => {
        const next = prev + playbackRate;
        if (next >= activeEpisode.duration_seconds) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackRate, activeEpisode]);

  if (!activeEpisode) return null;

  const togglePlay = () => {
    if (activeEpisode.audio_url && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => undefined);
      }
    }
    setIsPlaying((prev) => !prev);
  };

  const jumpToChapter = (seconds: number) => {
    setCurrentSeconds(seconds);
    if (audioRef.current && activeEpisode.audio_url) {
      audioRef.current.currentTime = seconds;
    }
    setIsPlaying(true);
  };

  const cycleRate = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  return (
    <section id="podcast-hub" className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="ht-podcast-heading min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1466F5]">
              Audio Library &amp; Show Notes
            </p>
            <h2 className="mt-1.5 max-w-full text-[clamp(1.75rem,4vw,2.25rem)] font-extrabold leading-tight tracking-tight text-[#0A2540]">
              The Happiness Tribe Podcast
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Stories and practical ideas for more joy, resilience, and connection.
            </p>
          </div>

          {onOpenStudio && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="whitespace-nowrap shrink-0 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-slate-50"
            >
              Publish Episode
            </button>
          )}
        </div>

        <div className="ht-podcast-layout mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Embedded Interactive Player */}
          <div className="rounded-2xl border border-slate-200 bg-[#FAFBFD] p-6 sm:p-8 lg:col-span-7">
            {activeEpisode.audio_url && (
              <audio ref={audioRef} src={activeEpisode.audio_url} preload="none" />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-mono tabular-nums">
                Season {activeEpisode.season_number} · Episode {activeEpisode.episode_number}
              </span>
              <span>
                {activeEpisode.host_name}
                {activeEpisode.guest_name ? ` & ${activeEpisode.guest_name}` : ''}
              </span>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-semibold text-slate-950">
              {activeEpisode.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{activeEpisode.summary}</p>

            {/* Unboxed Topic Metadata */}
            <p className="mt-3 text-xs font-medium text-blue-700">
              {activeEpisode.topics.join(' · ')}
            </p>

            {/* Audio Scrubber Controls */}
            <div className="ht-podcast-player mt-6 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause episode' : 'Play episode'}
                  className="ht-podcast-play inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white transition-colors hover:bg-blue-800"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  )}
                </button>

                <div className="flex-1">
                  <input
                    type="range"
                    aria-label="Seek episode timeline"
                    min={0}
                    max={activeEpisode.duration_seconds}
                    value={Math.min(currentSeconds, activeEpisode.duration_seconds)}
                    onChange={(e) => setCurrentSeconds(Number(e.target.value))}
                    className="ht-podcast-seek h-1.5 w-full cursor-pointer accent-blue-700"
                  />
                  <div className="mt-1.5 flex items-center justify-between font-mono text-xs text-slate-500 tabular-nums">
                    <span>{formatTime(currentSeconds)}</span>
                    <span>{formatTime(activeEpisode.duration_seconds)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={cycleRate}
                  className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 px-2.5 py-1.5 font-mono text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {playbackRate}x
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-slate-400" />
                  {isPlaying ? 'Playing audio chapter stream' : 'Ready to listen'}
                </span>
                <a
                  href={activeEpisode.youtube_url || 'https://www.youtube.com/@thehappinesstribe-tht'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:underline"
                >
                  <Youtube className="h-3.5 w-3.5" />
                  Watch Video Version
                </a>
              </div>
            </div>

            {/* Segmented Tabs: Chapters | Show Notes | Transcript */}
            <div className="mt-6">
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('chapters')}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'chapters'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Chapters ({activeEpisode.chapters.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('notes')}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'notes'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Show Notes
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('transcript')}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'transcript'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Transcript
                </button>
              </div>

              <div className="mt-4">
                {activeTab === 'chapters' && (
                  <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-white">
                    {activeEpisode.chapters.map((ch) => (
                      <button
                        key={ch.time}
                        type="button"
                        onClick={() => jumpToChapter(ch.seconds)}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                            {ch.time}
                          </span>
                          <span className="text-sm font-medium text-slate-800">{ch.title}</span>
                        </div>
                        <span className="text-xs text-slate-400">Jump →</span>
                      </button>
                    ))}
                  </div>
                )}

                {activeTab === 'notes' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <BookOpen className="h-3.5 w-3.5 text-blue-700" />
                      Episode Show Notes
                    </div>
                    {activeEpisode.ai_show_notes}
                  </div>
                )}

                {activeTab === 'transcript' && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-600">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <FileText className="h-3.5 w-3.5 text-blue-700" />
                      Transcript Excerpt
                    </div>
                    {activeEpisode.transcript}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Episode List Rail */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-slate-500">
              Latest Episodes
            </p>
            {episodes.map((ep) => {
              const selected = ep.id === activeEpisode.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => setSelectedId(ep.id)}
                  aria-pressed={selected}
                  className={`rounded-xl border p-5 text-left transition-colors ${
                    selected
                      ? 'border-blue-700 bg-blue-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      EP {ep.episode_number} · {formatTime(ep.duration_seconds)}
                    </span>
                    <span>{ep.guest_name || ep.host_name}</span>
                  </div>
                  <h4 className="mt-2 text-base font-semibold text-slate-900">{ep.title}</h4>
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{ep.summary}</p>
                  <p className="mt-3 text-xs font-medium text-blue-700">
                    {selected ? 'Loaded in Player' : 'Listen to Episode →'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
