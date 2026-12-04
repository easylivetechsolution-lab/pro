import { useState, type FormEvent } from 'react';
import { Check, Copy, FilePlus2, Radio, Webhook } from 'lucide-react-tribe';
import type { Article, IngestionResult, ResourceItem } from '../types/tribe.ts';
import {
  ingestYoutubePipeline,
  publishCmsArticle,
  publishCmsResource,
} from '../services/tribeApi.ts';

interface CreatorCmsStudioProps {
  onIngested: (result: IngestionResult) => void;
  onArticlePublished: (article: Article) => void;
  onResourcePublished: (resource: ResourceItem) => void;
}

const SAMPLE_TRANSCRIPT = `Yodit: Welcome everyone to Sunday Session #49! Today we are talking about emotional boundaries as an act of self-compassion and community care.
Miss Kim: Many people worry that saying no makes them unkind. In reality, clear boundaries protect the warmth and energy we bring to our friendships and workplaces.
Dr. Rastafar: From a nervous-system perspective, chronic over-committing keeps the body in subtle threat mode. When we practice honest pacing, our sleep, digestion, and listening quality all improve.`;

export function CreatorCmsStudio({
  onIngested,
  onArticlePublished,
  onResourcePublished,
}: CreatorCmsStudioProps) {
  const [youtubeUrl, setYoutubeUrl] = useState('https://www.youtube.com/@thehappinesstribe-tht');
  const [title, setTitle] = useState('');
  const [hostName, setHostName] = useState('Yodit');
  const [guestName, setGuestName] = useState('Miss Kim & Dr. Rastafar');
  const [transcriptSnippet, setTranscriptSnippet] = useState('');
  const [ingesting, setIngesting] = useState(false);
  const [ingestError, setIngestError] = useState('');
  const [result, setResult] = useState<IngestionResult | null>(null);
  const [copiedKey, setCopiedKey] = useState('');

  // Quick Article Form
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState('Mental Health');
  const [artAuthor, setArtAuthor] = useState('Yodit');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artBody, setArtBody] = useState('');
  const [artBusy, setArtBusy] = useState(false);
  const [artSuccess, setArtSuccess] = useState('');
  const [artError, setArtError] = useState('');

  // Quick Resource Form
  const [resTitle, setResTitle] = useState('');
  const [resCategory, setResCategory] = useState<ResourceItem['category']>('Toolkits');
  const [resFormat, setResFormat] = useState<ResourceItem['format']>('Toolkit PDF');
  const [resDesc, setResDesc] = useState('');
  const [resBusy, setResBusy] = useState(false);
  const [resSuccess, setResSuccess] = useState('');
  const [resError, setResError] = useState('');

  const handleLoadSample = () => {
    setTitle('Sunday Session #49: Kind Boundaries & Emotional Rest');
    setHostName('Yodit');
    setGuestName('Miss Kim & Dr. Rastafar');
    setTranscriptSnippet(SAMPLE_TRANSCRIPT);
  };

  const handleIngestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIngestError('');
    setResult(null);
    setIngesting(true);
    try {
      const data = await ingestYoutubePipeline({
        youtubeUrl,
        title,
        hostName,
        guestName,
        transcriptSnippet,
      });
      setResult(data);
      onIngested(data);
    } catch (err) {
      setIngestError(err instanceof Error ? err.message : 'Unable to publish episode.');
    } finally {
      setIngesting(false);
    }
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard.writeText(value).catch(() => undefined);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 1800);
  };

  const handlePublishArticle = async (e: FormEvent) => {
    e.preventDefault();
    setArtError('');
    setArtSuccess('');
    setArtBusy(true);
    try {
      const res = await publishCmsArticle({
        title: artTitle,
        excerpt: artExcerpt,
        body: artBody,
        category: artCategory,
        author_name: artAuthor,
      });
      onArticlePublished(res.article);
      setArtSuccess(`Published "${res.article.title}" to the editorial archive.`);
      setArtTitle('');
      setArtExcerpt('');
      setArtBody('');
    } catch (err) {
      setArtError(err instanceof Error ? err.message : 'Failed to publish article.');
    } finally {
      setArtBusy(false);
    }
  };

  const handlePublishResource = async (e: FormEvent) => {
    e.preventDefault();
    setResError('');
    setResSuccess('');
    setResBusy(true);
    try {
      const res = await publishCmsResource({
        title: resTitle,
        description: resDesc,
        category: resCategory,
        format: resFormat,
        read_or_duration: '12 min guide',
        preview_steps: [
          '1. Read through the reflection overview gently.',
          '2. Practice one daily action with a friend or community circle.',
          '3. Log your kindness ripple in the Community Hub.',
        ],
      });
      onResourcePublished(res.resource);
      setResSuccess(`Added "${res.resource.title}" to the searchable Resource Library.`);
      setResTitle('');
      setResDesc('');
    } catch (err) {
      setResError(err instanceof Error ? err.message : 'Failed to publish resource.');
    } finally {
      setResBusy(false);
    }
  };

  return (
    <section className="bg-[#F4F8FF] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1466F5]">
            CMS &amp; Multi-Channel Publishing
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-4xl">
            Creator Studio &amp; Episode Publisher
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Publish directly to your podcast feed, Sunday Sessions carousel, Resource Library, and
            social drafts—or connect Make / n8n webhooks to trigger publishing when you upload to
            YouTube.
          </p>
        </div>

        {/* Episode Sync Pipeline */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleIngestSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0A2540]">
                <Radio className="h-4 w-4 text-[#1466F5]" />
                YouTube → Show Notes &amp; Chapters Publisher
              </div>
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-xs font-semibold text-[#1466F5] hover:underline"
              >
                Load Sample Session
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700">YouTube URL</label>
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Episode / Session Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Sunday Session #49: Kind Boundaries"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Host</label>
                  <input
                    type="text"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Guest(s)</label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Audio Transcript or Raw Session Notes
                </label>
                <textarea
                  rows={5}
                  required
                  value={transcriptSnippet}
                  onChange={(e) => setTranscriptSnippet(e.target.value)}
                  placeholder="Paste session transcript or raw episode notes..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {ingestError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  {ingestError}
                </div>
              )}

              <button
                type="submit"
                disabled={ingesting}
                className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
              >
                {ingesting
                  ? 'Generating Show Notes & Publishing...'
                  : 'Generate Show Notes, Chapters & Publish'}
              </button>
            </div>
          </form>

          {/* Syndication Output + Webhook Guide */}
          <div className="space-y-6 lg:col-span-6">
            {result ? (
              <div className="rounded-2xl border border-emerald-200 bg-white p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                  <Check className="h-4 w-4" />
                  Published to Podcast Hub &amp; Sunday Sessions
                </div>
                <p className="mt-2 text-sm text-slate-700">{result.episode.ai_show_notes}</p>

                <div className="mt-5 space-y-3">
                  {(
                    [
                      ['LinkedIn Syndication Draft', 'linkedin', result.socialSyndication.linkedinPost],
                      ['Instagram Caption Draft', 'ig', result.socialSyndication.instagramCaption],
                      ['Newsletter Intro Blurb', 'nl', result.socialSyndication.newsletterBlurb],
                    ] as const
                  ).map(([label, key, text]) => (
                    <div key={key} className="rounded-xl border border-slate-200 bg-[#FAFBFD] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800">{label}</span>
                        <button
                          type="button"
                          onClick={() => copyText(key, text)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedKey === key ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <Webhook className="h-4 w-4 text-blue-700" />
                  Make / n8n Automation Trigger Specification
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Configure your Make or n8n scenario to watch YouTube uploads, transcribe your
                  session audio, and POST directly to your backend webhook:
                </p>
                <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-[#FAFBFD] p-4 font-mono text-xs text-slate-800">
{`POST /api/webhooks/youtube-ingest
Header: x-tribe-webhook-secret: <INGEST_WEBHOOK_SECRET>
Body: {
  "youtubeUrl": "https://youtube.com/watch?v=...",
  "title": "Sunday Session #49",
  "hostName": "Yodit",
  "guestName": "Dr. Rastafar",
  "transcript": "..."
}`}
                </pre>
                <p className="mt-3 text-xs text-slate-500">
                  Full 12-table PostgreSQL DDL with indexes and RLS policies is ready in{' '}
                  <span className="font-mono text-slate-700">supabase/schema.sql</span>.
                </p>
              </div>
            )}

            {/* Quick CMS Publishers */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <form
                onSubmit={handlePublishArticle}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <FilePlus2 className="h-4 w-4 text-blue-700" />
                  Publish Article
                </div>
                <div className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    required
                    value={artTitle}
                    onChange={(e) => setArtTitle(e.target.value)}
                    placeholder="Article headline"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={artCategory}
                      onChange={(e) => setArtCategory(e.target.value)}
                      placeholder="Category"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={artAuthor}
                      onChange={(e) => setArtAuthor(e.target.value)}
                      placeholder="Author"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={artExcerpt}
                    onChange={(e) => setArtExcerpt(e.target.value)}
                    placeholder="Short excerpt"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    required
                    value={artBody}
                    onChange={(e) => setArtBody(e.target.value)}
                    placeholder="Full editorial body..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  {artError && <p className="text-xs text-red-700">{artError}</p>}
                  {artSuccess && <p className="text-xs text-emerald-800">{artSuccess}</p>}
                  <button
                    type="submit"
                    disabled={artBusy}
                    className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {artBusy ? 'Publishing...' : 'Publish Article'}
                  </button>
                </div>
              </form>

              <form
                onSubmit={handlePublishResource}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <FilePlus2 className="h-4 w-4 text-amber-600" />
                  Add Resource Toolkit
                </div>
                <div className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    required
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Toolkit title"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <select
                    value={resCategory}
                    onChange={(e) => setResCategory(e.target.value as ResourceItem['category'])}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  >
                    <option value="Mental Health">Mental Health</option>
                    <option value="Nutrition">Nutrition</option>
                    <option value="Workshops">Workshops</option>
                    <option value="Toolkits">Toolkits</option>
                    <option value="Infographics">Infographics</option>
                    <option value="DEI & Belonging">DEI &amp; Belonging</option>
                  </select>
                  <select
                    value={resFormat}
                    onChange={(e) => setResFormat(e.target.value as ResourceItem['format'])}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  >
                    <option value="Toolkit PDF">Toolkit PDF</option>
                    <option value="Infographic">Infographic</option>
                    <option value="Workshop Guide">Workshop Guide</option>
                    <option value="Audio Meditation">Audio Meditation</option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={resDesc}
                    onChange={(e) => setResDesc(e.target.value)}
                    placeholder="Resource description..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  {resError && <p className="text-xs text-red-700">{resError}</p>}
                  {resSuccess && <p className="text-xs text-emerald-800">{resSuccess}</p>}
                  <button
                    type="submit"
                    disabled={resBusy}
                    className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {resBusy ? 'Adding...' : 'Add to Library'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
