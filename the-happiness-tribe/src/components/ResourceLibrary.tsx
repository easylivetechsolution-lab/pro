import { useMemo, useState } from 'react';
import { TribeImage } from './TribeImage.tsx';
import { BookOpen, Download, Search, X } from 'lucide-react-tribe';
import type { Article, ResourceCategory, ResourceItem } from '../types/tribe.ts';
import { ContentPageHero } from './ContentPageHero.tsx';
import { tribeImage } from './tribeImage.ts';
import { resourcesPageImage } from './pageImages.ts';

interface ResourceLibraryProps {
  resources: ResourceItem[];
  articles: Article[];
}

const CATEGORIES: ('All' | ResourceCategory)[] = [
  'All',
  'Mental Health',
  'Nutrition',
  'Workshops',
  'Toolkits',
  'Infographics',
  'DEI & Belonging',
];

export function ResourceLibrary({ resources, articles }: ResourceLibraryProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ResourceCategory>('All');
  const [activeResource, setActiveResource] = useState<ResourceItem | null>(null);
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);

  const filteredResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [resources, query, selectedCategory]);

  const handleDownloadGuide = (item: ResourceItem) => {
    const markdown = [
      `# ${item.title}`,
      `Category: ${item.category} | Format: ${item.format} | ${item.read_or_duration}`,
      '',
      item.description,
      '',
      '## Guided Practice Steps',
      ...item.preview_steps,
      '',
      '---',
      'Published by The Happiness Tribe · Spread Joy & Foster Well-Being',
    ].join('\n');

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ht-subpage ht-resources-page">
    <ContentPageHero
      kicker="The Happiness Tribe resource library"
      title="A little support for your everyday well-being."
      description="Explore practical guides, workshops, and reflections to support healthier habits, stronger connections, and a kinder relationship with yourself."
      image={resourcesPageImage}
      imageAlt="Well-being resources and guided practices"
      actionLabel="Browse the library"
      onAction={() => document.getElementById('resource-library-controls')?.scrollIntoView({ behavior: 'smooth' })}
    />
    <section id="resource-library" className="ht-library-section bg-[#FAFBFD] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header + Search Controls */}
        <div id="resource-library-controls" className="flex scroll-mt-24 flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="ht-library-heading">
            <p className="text-xs font-semibold tracking-wide text-blue-700">
              Workshops, Infographics &amp; Guides
            </p>
            <h2 className="ht-about-title mt-1.5 text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
              Searchable Resource Library
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Practical toolkits across mental health, nutrition, workshop facilitation, and DEI
              practices—free to read and download.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search nutrition, mindfulness, DEI..."
              aria-label="Search resources"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-7 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/60 p-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Resource Grid */}
        {filteredResources.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-serif text-xl font-medium text-slate-900">
              No matching toolkits found
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your search term or selecting “All” topics.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_0_8px_rgba(15,45,105,0.12),0_4px_18px_rgba(15,45,105,0.10),0_12px_30px_rgba(15,45,105,0.08)]"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <TribeImage
                      src={tribeImage(item.thumbnail_url)}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-medium text-slate-500">
                      {item.category} · {item.format} · {item.read_or_duration}
                    </p>
                    <h3 className="mt-2 font-serif text-xl font-semibold text-slate-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setActiveResource(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Preview Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadGuide(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Editorial Articles & Infographics Section */}
        <div id="articles-section" className="ht-articles-section mt-14 border-t border-slate-200/80 pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-blue-700">
                Editorial Reflections
              </p>
              <h3 className="ht-about-title mt-1 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl">
                Recent Community Articles
              </h3>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {articles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {article.category} · By {article.author_name} · {article.read_minutes} min read
                  </p>
                  <h4 className="mt-2 font-serif text-2xl font-semibold text-slate-950">
                    {article.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{article.excerpt}</p>
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Read Full Essay →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Resource Preview Modal */}
      {activeResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeResource.title}
        >
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  {activeResource.category} · {activeResource.format}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-950">
                  {activeResource.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close resource preview"
                onClick={() => setActiveResource(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {activeResource.description}
            </p>

            <div className="mt-6 rounded-xl border border-slate-200 bg-[#FAFBFD] p-5">
              <p className="text-xs font-semibold tracking-wide text-slate-700">
                Inside This Toolkit
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                {activeResource.preview_steps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadGuide(activeResource)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Download className="h-4 w-4" />
                Download Toolkit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  {activeArticle.category} · By {activeArticle.author_name} ·{' '}
                  {activeArticle.read_minutes} min read
                </p>
                <h3 className="mt-1 font-serif text-3xl font-semibold text-slate-950">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setActiveArticle(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-700">
              <p className="font-medium text-slate-900">{activeArticle.excerpt}</p>
              <p>{activeArticle.body}</p>
            </div>
          </div>
        </div>
      )}
    </section>
    </div>
  );
}
