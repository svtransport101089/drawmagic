import React from 'react';
import { Check, Info } from 'lucide-react';
import { useRouter } from '../context/RouterContext';

const PLANS = [
  {
    name: 'FREE',
    audience: 'For everyone starting out',
    price: '₹0',
    cadence: 'Forever free MVP',
    activeNow: true,
    features: [
      'Full browser Drawing Studio with layers & shapes',
      '13 Kids Colouring categories with click-to-fill',
      'Bundled creative templates & gallery access',
      'Unlimited local IndexedDB project storage & JSON backup',
      'PNG, JPEG, A4 PDF downloads & direct printing',
    ],
  },
  {
    name: 'PRO',
    audience: 'For hobby illustrators & designers',
    price: '₹99',
    cadence: 'per month (planned)',
    activeNow: false,
    features: [
      'Everything in Free',
      'Advanced custom brush & texture packs',
      'Extended premium template library',
      'Multi-page PDF portfolio export',
    ],
  },
  {
    name: 'CREATOR',
    audience: 'For digital creators & studios',
    price: '₹299',
    cadence: 'per month (planned)',
    activeNow: false,
    features: [
      'Everything in Pro',
      'Expanded creative asset library',
      'Advanced project versioning & organization tools',
      'Priority access to upcoming cloud sync & AI tools',
    ],
  },
  {
    name: 'SCHOOL',
    audience: 'For teachers & educational institutions',
    price: '₹999',
    cadence: 'per month (planned)',
    activeNow: false,
    features: [
      'Classroom-oriented activity packs',
      'Curriculum-aligned educational colouring worksheets',
      'Teacher printable lesson bundles',
      'Dedicated institutional support roadmap',
    ],
  },
];

export function PricingPage() {
  const { navigate } = useRouter();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Pricing & Roadmap</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
          Transparent plans built around a ₹0 free foundation
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Start creating immediately on the Free plan with no credit card required. Paid tiers are shown below as illustrative future tiers.
        </p>
      </div>

      {/* Explicit MVP Payment Notice */}
      <div className="mt-8 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/40 p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-sm text-slate-700 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">
            Payment collection is disabled in this initial MVP
          </p>
          <p className="mt-1">
            DrawMagic runs on a ₹0 Firebase Spark architecture. Pro, Creator, and School plans are illustrative only—secure server-side payment verification and billing webhooks will be introduced in a future phase before any paid subscription is activated.
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-6 flex flex-col justify-between ${
              plan.activeNow
                ? 'border-indigo-600 dark:border-indigo-500 bg-white dark:bg-slate-900'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{plan.name}</h2>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {plan.activeNow ? 'Available Now' : 'Future Phase'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{plan.audience}</p>
              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {plan.price}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{plan.cadence}</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              {plan.activeNow ? (
                <button
                  type="button"
                  onClick={() => navigate('/studio')}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
                >
                  Start Free in Studio
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-2.5 px-4 text-sm font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 rounded-lg cursor-not-allowed"
                >
                  Future Phase (Billing Inactive)
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
