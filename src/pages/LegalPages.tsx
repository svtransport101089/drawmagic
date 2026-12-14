import React from 'react';

export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-6">
      <div>
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Legal</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Last updated: December 2026
        </p>
      </div>

      <section className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Local Artwork Storage</h2>
        <p>
          All drawings and colouring projects created in DrawMagic are stored locally inside your browser&apos;s IndexedDB storage. DrawMagic does not upload your private canvas images to public servers, and clearing your browser site data will remove local drawings unless you export a `.drawmagic.json` backup beforehand.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Account & Preferences Data</h2>
        <p>
          When you sign in using Firebase Authentication, we store your display name, email address, optional bio, studio settings, and favourite template IDs in Cloud Firestore. Passwords are handled exclusively by Firebase Authentication and are never stored in Firestore.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Access Control & Deletion</h2>
        <p>
          Your profile, preferences, and favourites are protected by Firestore Security Rules so only your authenticated account (or an authorized platform administrator for support) can view or update your account records.
        </p>
      </section>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-6">
      <div>
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Legal</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Last updated: December 2026
        </p>
      </div>

      <section className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Creative Ownership</h2>
        <p>
          You retain full ownership of original illustrations and exported files you create inside DrawMagic. Bundled colouring sheets and templates are provided for personal, family, and classroom creative use.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Free MVP & Future Tiers</h2>
        <p>
          DrawMagic currently provides its core features at ₹0 with no paid subscriptions active. Future Pro, Creator, and School tiers will be governed by updated billing terms once payment infrastructure is introduced.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Acceptable Use</h2>
        <p>
          Users agree not to attempt unauthorized access, automated scraping, or abuse of authentication and database quotas.
        </p>
      </section>
    </div>
  );
}
