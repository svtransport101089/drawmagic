import React, { useState } from 'react';
import { Download, Heart, Printer, Search, Share2 } from 'lucide-react';
import { BUNDLED_GALLERY_ARTWORKS } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { loadImageElement } from '../lib/canvasEngine';
import { exportCanvasAsPng, printDataUrl, svgMarkupToDataUrl } from '../lib/exportUtils';
import { GalleryArtwork } from '../types/drawmagic';

const GALLERY_CATEGORIES = ['All', 'Landscape', 'Botanical', 'Illustration', 'Kids Colouring', 'Mandala'];

export function GalleryPage() {
  const { user, favorites, toggleFavorite } = useAuth();
  const [category, setCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState('');

  const filtered = BUNDLED_GALLERY_ARTWORKS.filter((item) => {
    const catOk = category === 'All' || item.category === category;
    const qOk =
      !searchTerm.trim() ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return catOk && qOk;
  });

  const getArtworkSrc = (item: GalleryArtwork) =>
    item.imageUrl || (item.svgMarkup ? svgMarkupToDataUrl(item.svgMarkup) : '');

  const handleDownload = async (item: GalleryArtwork) => {
    const src = getArtworkSrc(item);
    if (!src) return;
    const img = await loadImageElement(src);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 1200;
    canvas.height = img.naturalHeight || 900;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      exportCanvasAsPng(canvas, item.title);
    }
  };

  const handleShare = async (item: GalleryArtwork) => {
    const shareUrl = `${window.location.origin}/gallery?artwork=${item.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setToast(`Copied share link for "${item.title}"`);
    } catch {
      setToast(`Share link: ${shareUrl}`);
    }
    setTimeout(() => setToast(''), 2500);
  };

  const handleFavorite = async (item: GalleryArtwork) => {
    if (!user) {
      setToast('Sign in to bookmark artworks to your favourites.');
      setTimeout(() => setToast(''), 3000);
      return;
    }
    try {
      const added = await toggleFavorite(item.id, 'gallery', item.title);
      setToast(added ? `Bookmarked "${item.title}"` : `Removed "${item.title}"`);
      setTimeout(() => setToast(''), 2500);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to update favourite.');
      setTimeout(() => setToast(''), 3000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Sample Artwork Gallery</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Curated Studio Showcase
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Bundled original illustrations and colouring showcases. Your private drawings stay strictly in your browser.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search gallery..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      {toast ? (
        <div className="p-3 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 text-xs font-medium text-indigo-800 dark:text-indigo-200">
          {toast}
        </div>
      ) : null}

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {GALLERY_CATEGORIES.map((cat) => (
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => {
          const isFav = favorites.some((f) => f.itemId === item.id);
          const src = getArtworkSrc(item);
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-950 overflow-hidden">
                <img
                  src={src}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} · {item.dimensions}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleFavorite(item)}
                      aria-label="Favourite artwork"
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        isFav
                          ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/40'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{item.title}</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.artist}</p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDownload(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => printDataUrl(src, item.title)}
                    title="Print artwork"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare(item)}
                    title="Copy share link"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
