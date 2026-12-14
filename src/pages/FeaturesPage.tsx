import React from 'react';
import {
  Brush,
  Download,
  FileJson,
  Grid3x3,
  Layers,
  Maximize2,
  PaintBucket,
  Printer,
  Shield,
  Smile,
  Type,
  Undo2,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';

const FEATURES = [
  {
    icon: Brush,
    title: 'Precision Brushes & Shapes',
    desc: 'Switch cleanly between Pencil, Brush, Marker, Eraser, Line, Rectangle, Circle, Triangle, and Arrow tools with adjustable size and opacity.',
  },
  {
    icon: Layers,
    title: 'Multi-Layer Compositing',
    desc: 'Create, rename, hide, show, reorder, and delete layers without flattening your work until export.',
  },
  {
    icon: PaintBucket,
    title: 'Fast Scanline Flood Fill',
    desc: 'Fill closed regions cleanly in both the Drawing Studio and Kids Colouring Studio, plus sample any pixel with the Eyedropper.',
  },
  {
    icon: Type,
    title: 'Canvas Text & Custom Dimensions',
    desc: 'Place crisp typography directly onto any layer and configure custom canvas dimensions with white, coloured, or transparent backgrounds.',
  },
  {
    icon: Undo2,
    title: '30-Step Undo & Redo',
    desc: 'Experiment freely with full undo/redo history and keyboard shortcuts for rapid illustration workflows.',
  },
  {
    icon: Grid3x3,
    title: 'Zoom, Alignment Grid & Full-Screen',
    desc: 'Zoom from 25% to 300%, toggle alignment grids, and expand into distraction-free full-screen editing.',
  },
  {
    icon: Smile,
    title: '13-Category Kids Colouring',
    desc: 'Original animal, bird, fruit, alphabet, number, shape, nature, festival, and science colouring sheets with protected outlines.',
  },
  {
    icon: Download,
    title: 'PNG, JPEG & PDF Export',
    desc: 'Export transparent PNGs, crisp JPEGs, or print-ready A4 PDFs straight from your browser with zero server round-trips.',
  },
  {
    icon: Printer,
    title: 'Direct Print Formatting',
    desc: 'Send clean, margin-balanced artwork and blank colouring sheets directly to home or school printers.',
  },
  {
    icon: FileJson,
    title: 'IndexedDB Storage & JSON Backup',
    desc: 'Autosave locally in IndexedDB and export portable `.drawmagic.json` project archives whenever you switch devices.',
  },
  {
    icon: Maximize2,
    title: 'Mouse, Touch & Stylus Ready',
    desc: 'Unified pointer-event handling works seamlessly across desktops, laptops, iPads, Android tablets, and smartphones.',
  },
  {
    icon: Shield,
    title: 'Zero-Cost Firebase Spark Architecture',
    desc: 'Protected authentication, private user profiles, and favourites backed by hardened Cloud Firestore security rules.',
  },
];

export function FeaturesPage() {
  const { navigate } = useRouter();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Platform Capabilities</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
          Everything you need to draw, colour, print, and save in your browser
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          DrawMagic pairs an HTML5 Canvas studio and kid-friendly colouring engine with fast local IndexedDB persistence and secure Firebase account management.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
            >
              <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{feat.title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-14 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Ready to try the tools live?</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Jump straight into the Drawing Studio or Kids Colouring without creating an account first.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
          >
            Open Studio
          </button>
          <button
            type="button"
            onClick={() => navigate('/kids-colouring')}
            className="px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
          >
            Kids Colouring
          </button>
        </div>
      </div>
    </div>
  );
}
