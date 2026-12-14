import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Download,
  Layers,
  Palette,
  Printer,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { BUNDLED_COLOURING_PAGES, BUNDLED_TEMPLATES } from '../data/catalog';
import { useRouter } from '../context/RouterContext';
import { svgMarkupToDataUrl } from '../lib/exportUtils';

const FAQS = [
  {
    q: 'Do I need to install any software or pay to use DrawMagic?',
    a: 'No installation is required. DrawMagic runs directly in modern desktop, tablet, and mobile browsers, and the core Drawing Studio, Kids Colouring pages, templates, and PNG/JPEG/PDF exports are completely free.',
  },
  {
    q: 'Where are my drawings saved?',
    a: 'Your drawing projects and colouring progress are stored privately inside your browser using IndexedDB. Because projects live locally on your device, you can export a portable backup file anytime from My Drawings.',
  },
  {
    q: 'Can children use click-to-fill colouring on tablets and phones?',
    a: 'Yes. The Kids Colouring Studio uses touch-friendly pointer controls and crisp closed-region line art so children can tap to fill shapes or draw freehand with fingers, a mouse, or a stylus.',
  },
  {
    q: 'How do I print or export my artwork for school projects?',
    a: 'Both the Drawing Studio and Kids Colouring Studio include one-click PNG, JPEG, and A4 PDF downloads, plus a clean Print button formatted for home and classroom printers.',
  },
  {
    q: 'Are paid plans or AI generation active right now?',
    a: 'The initial launch focuses on a ₹0 free tier. Pro, Creator, and School plans are shown for roadmap clarity, and payment collection as well as AI generation remain disabled until dedicated server infrastructure is added.',
  },
];

export function HomePage() {
  const { navigate } = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgError, setHeroImgError] = useState(false);
  const [kidsImgError, setKidsImgError] = useState(false);

  const featuredTemplates = BUNDLED_TEMPLATES.slice(0, 4);
  const featuredColouring = BUNDLED_COLOURING_PAGES.slice(0, 4);

  return (
    <div className="bg-white dark:bg-slate-950">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              Online Drawing Studio · Kids Colouring · Printable Templates
            </p>
            <h1 className="mt-3 text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1] [text-wrap:balance]">
              Imagine. Draw. Create Magic in Your Browser.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Sketch multi-layered illustrations, colour crisp educational pages, customize printable posters, and export studio-ready PNG, JPEG, or PDF files without installing desktop software.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/studio')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Drawing Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/kids-colouring')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Try Kids Colouring</span>
              </button>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">14+</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Canvas tools & shapes</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">13</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Kids colouring themes</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">₹0</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Free core workspace</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_studio_showcase_1797242187926.jpg"
                  alt="DrawMagic digital drawing workspace with botanical tablet artwork and stylus"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover min-h-[280px] lg:min-h-[440px]"
                />
              ) : (
                <div className="p-10 text-center">
                  <Palette className="w-12 h-12 mx-auto text-indigo-600" />
                  <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    DrawMagic Digital Studio
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Drawing Studio Interactive Capability Band */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Built like a real studio, ready in one click
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400 max-w-2xl">
                Every brush, shape, layer, and export control in DrawMagic executes directly on the HTML5 Canvas with mouse, touch, and stylus precision.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/studio')}
              className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>Launch editor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    01. Multi-Layer Canvas Engine
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Pencil, Brush, Marker, Eraser, Flood Fill, Eyedropper, Text & Geometric Shapes
                  </p>
                </div>
                <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              </div>
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="font-semibold text-slate-900 dark:text-white">Layer Stack</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Create, rename, reorder, and toggle visibility per layer.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="font-semibold text-slate-900 dark:text-white">Undo & Redo</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Up to 30 history steps with Ctrl+Z and Ctrl+Y shortcuts.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="font-semibold text-slate-900 dark:text-white">Custom Sizes</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Square, HD landscape, A4 print, or custom pixel dimensions.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="font-semibold text-slate-900 dark:text-white">Zoom & Grid</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    25% to 300% zoom with alignment grid and full-screen view.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <SlidersHorizontal className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  02. Print & Export Suite
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Download crisp PNGs with transparency, high-quality JPEGs, formatted A4 PDFs, or print directly from your browser.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>PNG · JPEG · PDF · Print</span>
                <Printer className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kids Colouring Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            {!kidsImgError ? (
              <img
                src="/src/assets/images/kids_colouring_preview_1797242187905.jpg"
                alt="Children colouring cheerful woodland animals with bright crayons and markers"
                referrerPolicy="no-referrer"
                onError={() => setKidsImgError(true)}
                className="w-full h-full object-cover min-h-[280px]"
              />
            ) : (
              <div className="h-full min-h-[280px] flex items-center justify-center p-8 text-slate-500">
                Kids Colouring Studio Preview
              </div>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              Kids Colouring Studio
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Original colouring pages designed for young creators
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 leading-relaxed">
              Every outline sits on a protected top ink layer so kids can tap any shape with the Paint Bucket or colour freely with soft brushes without erasing black lines.
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {featuredColouring.map((page) => (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => navigate(`/kids-colouring?page=${page.id}`)}
                  className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 hover:border-indigo-500 transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] rounded-lg bg-white border border-slate-100 overflow-hidden flex items-center justify-center p-2">
                    {page.svgMarkup ? (
                      <img
                        src={svgMarkupToDataUrl(page.svgMarkup)}
                        alt={page.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {page.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {page.category}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => navigate('/kids-colouring')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
              >
                <span>Explore All 13 Categories</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Creative Template Gallery */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Ready-to-customize creative templates
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                Open mandalas, greeting cards, posters, and school diagrams straight inside the Drawing Studio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/templates')}
              className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>Browse template library</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-white border-b border-slate-100 dark:border-slate-800 flex items-center justify-center p-4">
                  <img
                    src={tpl.imageUrl || (tpl.svgMarkup ? svgMarkupToDataUrl(tpl.svgMarkup) : '')}
                    alt={tpl.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tpl.category} · {tpl.width}×{tpl.height}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                      {tpl.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/studio?templateId=${tpl.id}`)}
                    className="mt-4 w-full px-3 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-lg transition-colors cursor-pointer"
                  >
                    Open in Studio
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits + Plans Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-16 border-b border-slate-200 dark:border-slate-800">
          <div>
            <ShieldCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
              Private local project storage
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Drawings live in your browser&apos;s IndexedDB—no heavy cloud uploads, no forced subscriptions, and instant offline-friendly access on the same device.
            </p>
          </div>
          <div>
            <Download className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
              Portable backup & restore
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Export all saved projects as a single `.drawmagic.json` backup file anytime to move your artwork across laptops or classroom computers.
            </p>
          </div>
          <div>
            <Palette className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
              Built for classrooms & families
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Safe original illustrations across alphabets, numbers, fractions, solar systems, and cultural festivals with zero third-party ad clutter.
            </p>
          </div>
        </div>

        <div className="pt-16">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Simple plans starting at ₹0
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              DrawMagic&apos;s core creative suite is free today. Paid tiers below are illustrative roadmap plans with billing disabled for the initial release.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'FREE', price: '₹0', note: 'Active now', desc: 'Drawing studio, kids colouring, local storage, and PNG/JPEG/PDF export.' },
              { name: 'PRO', price: '₹99/mo', note: 'Future phase', desc: 'Advanced brush presets, premium templates, and extended export options.' },
              { name: 'CREATOR', price: '₹299/mo', note: 'Future phase', desc: 'Expanded template library and creator project organization tools.' },
              { name: 'SCHOOL', price: '₹999/mo', note: 'Future phase', desc: 'Classroom-ready packs, teacher worksheets, and school group tools.' },
            ].map((plan) => (
              <div
                key={plan.name}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {plan.name} · {plan.note}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {plan.price}
                  </p>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{plan.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/pricing')}
                  className="mt-6 w-full py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  View Plan Details
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-center">
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
