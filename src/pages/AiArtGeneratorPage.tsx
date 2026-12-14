import React, { useState } from 'react';
import { Download, Image as ImageIcon, Info } from 'lucide-react';

const STYLES = ['Clean Vector Line Art', 'Botanical Gouache', 'Storybook Watercolour', 'Geometric Minimal'];
const SIZES = ['1024 × 1024 (Square)', '1280 × 720 (Landscape)', '720 × 1280 (Portrait)'];

export function AiArtGeneratorPage() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(STYLES[0]);
  const [size, setSize] = useState(SIZES[0]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            Upcoming Module · Future Phase
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            AI Art Generator
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Interface preview for prompt-assisted colouring sheets and reference sketches.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-xs">
          <span className="text-slate-500">Credit Balance: </span>
          <span className="font-bold font-mono text-slate-900 dark:text-white">0 Credits</span>
        </div>
      </div>

      {/* Explicit Disabled Notice */}
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-sm text-slate-700 dark:text-slate-300">
          <p className="font-bold text-slate-900 dark:text-white">
            AI Generation Disabled on ₹0 Spark MVP
          </p>
          <p className="mt-1">
            To honour our strict zero-billing and no-exposed-API-keys guarantee, image generation remains inactive until a permitted, server-side free backend endpoint is configured. No simulated or fake AI outputs are generated.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Text Prompt
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Woodland fox reading under pine trees in clean black-and-white colouring book outlines"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Style Preset
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Image Size
            </label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled
            className="w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed"
          >
            Generate Artwork (Unavailable in Free MVP)
          </button>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-10 flex flex-col items-center justify-center text-center min-h-[280px]">
            <ImageIcon className="w-10 h-10 text-slate-400" />
            <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
              Output Preview Area
            </h2>
            <p className="mt-1 text-xs text-slate-500 max-w-sm">
              Generated artwork previews and direct downloads will appear here once a server-side AI generation backend is enabled in a future phase.
            </p>
            <button
              type="button"
              disabled
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-400 cursor-not-allowed"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Generated Image</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Generation History</h3>
            <p className="mt-2 text-xs text-slate-500">
              No generation history yet. All prompts remain local until the future backend is activated.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
