import React, { useEffect, useState } from 'react';
import { Download, Eye, Heart, Printer, Search } from 'lucide-react';
import { BUNDLED_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { loadImageElement } from '../lib/canvasEngine';
import { exportCanvasAsPng, printDataUrl, svgMarkupToDataUrl } from '../lib/exportUtils';
import { listRecentTemplates, RecentTemplateEntry, recordRecentTemplate } from '../lib/indexedDb';
import { CatalogTemplate } from '../types/drawmagic';

export function TemplatesPage() {
  const { navigate } = useRouter();
  const { user, favorites, toggleFavorite } = useAuth();
  const [category, setCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [recent, setRecent] = useState<RecentTemplateEntry[]>([]);
  const [previewItem, setPreviewItem] = useState<CatalogTemplate | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    void listRecentTemplates().then(setRecent);
  }, []);

  const filtered = BUNDLED_TEMPLATES.filter((tpl) => {
    const catOk = category === 'All' || tpl.category === category;
    const qOk =
      !searchTerm.trim() ||
      tpl.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tpl.description.toLowerCase().includes(searchTerm.toLowerCase());
    return catOk && qOk;
  });

  const handleOpenTemplate = async (tpl: CatalogTemplate) => {
    await recordRecentTemplate({
      id: tpl.id,
      title: tpl.title,
      kind: tpl.kind,
      category: tpl.category,
    });
    if (tpl.kind === 'colouring') {
      navigate(`/kids-colouring?page=${tpl.id}`);
    } else {
      navigate(`/studio?templateId=${tpl.id}`);
    }
  };

  const handleDownloadTemplate = async (tpl: CatalogTemplate) => {
    const src = tpl.imageUrl || (tpl.svgMarkup ? svgMarkupToDataUrl(tpl.svgMarkup) : '');
    if (!src) return;
    const img = await loadImageElement(src);
    const canvas = document.createElement('canvas');
    canvas.width = tpl.width;
    canvas.height = tpl.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, tpl.width, tpl.height);
      ctx.drawImage(img, 0, 0, tpl.width, tpl.height);
      exportCanvasAsPng(canvas, tpl.title);
    }
  };

  const handlePrintTemplate = (tpl: CatalogTemplate) => {
    const src = tpl.imageUrl || (tpl.svgMarkup ? svgMarkupToDataUrl(tpl.svgMarkup) : '');
    if (src) printDataUrl(src, tpl.title);
  };

  const handleFavorite = async (tpl: CatalogTemplate) => {
    if (!user) {
      setToast('Sign in to save favourite templates.');
      setTimeout(() => setToast(''), 3000);
      return;
    }
    try {
      const added = await toggleFavorite(tpl.id, 'template', tpl.title);
      setToast(added ? `Saved "${tpl.title}" to favourites` : `Removed "${tpl.title}" from favourites`);
      setTimeout(() => setToast(''), 2500);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to update favourite.');
      setTimeout(() => setToast(''), 3500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Template Library</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Printable &amp; Editable Templates
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Bundled greeting cards, posters, mandalas, school worksheets, and colouring templates ready to open in DrawMagic.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search templates..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      {toast ? (
        <div className="p-3 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 text-xs font-medium text-indigo-800 dark:text-indigo-200">
          {toast}
        </div>
      ) : null}

      {/* Recently Used Templates */}
      {recent.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Recently Used
          </h2>
          <div className="flex flex-wrap gap-2">
            {recent.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  navigate(
                    item.kind === 'colouring'
                      ? `/kids-colouring?page=${item.id}`
                      : `/studio?templateId=${item.id}`,
                  )
                }
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-500 cursor-pointer"
              >
                {item.title}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['All', ...TEMPLATE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Template Cards */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-500">No templates matched your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => {
            const isFav = favorites.some((f) => f.itemId === tpl.id);
            const previewSrc = tpl.imageUrl || (tpl.svgMarkup ? svgMarkupToDataUrl(tpl.svgMarkup) : '');
            return (
              <div
                key={tpl.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-white border-b border-slate-100 dark:border-slate-800 p-4 flex items-center justify-center relative">
                  <img
                    src={previewSrc}
                    alt={tpl.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tpl.category} · {tpl.width}×{tpl.height}
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleFavorite(tpl)}
                        aria-label="Toggle favourite"
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          isFav
                            ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/40'
                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{tpl.title}</h2>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{tpl.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleOpenTemplate(tpl)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
                    >
                      Open in Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(tpl)}
                      title="Preview template"
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDownloadTemplate(tpl)}
                      title="Download PNG"
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintTemplate(tpl)}
                      title="Print template"
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewItem ? (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{previewItem.title}</h3>
                <p className="text-xs text-slate-500">
                  {previewItem.category} · {previewItem.width}×{previewItem.height}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 max-h-[55vh] flex items-center justify-center overflow-hidden">
              <img
                src={
                  previewItem.imageUrl ||
                  (previewItem.svgMarkup ? svgMarkupToDataUrl(previewItem.svgMarkup) : '')
                }
                alt={previewItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[48vh] object-contain"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handlePrintTemplate(previewItem)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
              >
                Print
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewItem;
                  setPreviewItem(null);
                  void handleOpenTemplate(target);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white cursor-pointer"
              >
                Open in Studio
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
