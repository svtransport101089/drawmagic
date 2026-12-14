import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  FolderOpen,
  Heart,
  Info,
  LogOut,
  Palette,
  RefreshCw,
  Shield,
  Smile,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { listDrawings, listRecentTemplates, RecentTemplateEntry } from '../lib/indexedDb';
import { SavedDrawingProject } from '../types/drawmagic';

export function DashboardPage() {
  const {
    user,
    authReady,
    profile,
    userSettings,
    favorites,
    isAdmin,
    logout,
    resendVerification,
    refreshVerificationStatus,
    updateUserProfile,
    updateUserSettings,
  } = useAuth();
  const { navigate } = useRouter();

  const [drawings, setDrawings] = useState<SavedDrawingProject[]>([]);
  const [recentTemplates, setRecentTemplates] = useState<RecentTemplateEntry[]>([]);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [defaultW, setDefaultW] = useState(1200);
  const [defaultH, setDefaultH] = useState(800);
  const [gridDefault, setGridDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    void listDrawings().then(setDrawings);
    void listRecentTemplates().then(setRecentTemplates);
  }, []);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setBio(profile.bio || '');
    }
  }, [profile]);

  useEffect(() => {
    if (userSettings) {
      setDefaultW(userSettings.defaultCanvasWidth || 1200);
      setDefaultH(userSettings.defaultCanvasHeight || 800);
      setGridDefault(Boolean(userSettings.gridDefault));
    }
  }, [userSettings]);

  if (!authReady) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Loading your workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in required</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Your creative dashboard is protected. Sign in to manage your profile, studio defaults, and saved favourites.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-5 py-2.5 text-sm font-semibold border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
            >
              Register
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await updateUserProfile(displayName, bio);
      await updateUserSettings({
        defaultCanvasWidth: defaultW,
        defaultCanvasHeight: defaultH,
        gridDefault,
      });
      setNotice('Profile and studio settings updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Personal Creative Dashboard · {(profile?.planTier || 'free').toUpperCase()} Plan
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {profile?.displayName || user.displayName || 'Creator'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-indigo-300 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Console</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => void logout().then(() => navigate('/'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Email Verification Prompt */}
      {!user.emailVerified ? (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-slate-900 dark:text-white">Verify your email address</p>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                Cloud profile edits and favourites require a verified email. Check your inbox ({user.email}), then refresh status.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void resendVerification().then(() => setNotice('Verification email sent.'))}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 cursor-pointer"
            >
              Resend Link
            </button>
            <button
              type="button"
              onClick={() =>
                void refreshVerificationStatus().then((ok) =>
                  setNotice(ok ? 'Email verified! Cloud profile unlocked.' : 'Still awaiting verification.'),
                )
              }
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-amber-600 text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Check Status</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* IndexedDB Local Storage Notice */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-white">Local Storage Notice:</strong> Drawings saved in DrawMagic are stored in this browser&apos;s IndexedDB and are not automatically synced across other devices. Visit{' '}
          <button
            type="button"
            onClick={() => navigate('/my-drawings')}
            className="font-semibold text-indigo-600 dark:text-indigo-400 underline cursor-pointer"
          >
            My Drawings
          </button>{' '}
          anytime to export a portable `.drawmagic.json` backup.
        </p>
      </div>

      {/* KPIs & Quick Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500">Total Local Drawings</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {drawings.length}
          </p>
          <button
            type="button"
            onClick={() => navigate('/my-drawings')}
            className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Manage drawings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500">Saved Favourites</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {favorites.length}
          </p>
          <button
            type="button"
            onClick={() => navigate('/templates')}
            className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Browse templates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="text-left rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-600 hover:bg-indigo-700 text-white p-5 transition-colors cursor-pointer"
        >
          <Palette className="w-6 h-6" />
          <p className="mt-3 text-base font-bold">Quick-Start Drawing</p>
          <p className="mt-1 text-xs text-indigo-100">Launch a fresh multi-layer canvas</p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/kids-colouring')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 p-5 transition-colors cursor-pointer"
        >
          <Smile className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <p className="mt-3 text-base font-bold text-slate-900 dark:text-white">Kids Colouring</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Jump into 13 colouring categories
          </p>
        </button>
      </div>

      {/* Recent Projects + Favourites */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Drawings</h2>
              <button
                type="button"
                onClick={() => navigate('/my-drawings')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            {drawings.length === 0 ? (
              <div className="py-8 text-center">
                <FolderOpen className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="mt-2 text-sm text-slate-500">
                  No local drawings saved yet. Start a canvas in Drawing Studio!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {drawings.slice(0, 4).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() =>
                      navigate(
                        d.kind === 'colouring'
                          ? `/kids-colouring?drawingId=${d.id}`
                          : `/studio?drawingId=${d.id}`,
                      )
                    }
                    className="text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-950 rounded-lg overflow-hidden">
                      {d.thumbnailDataUrl ? (
                        <img
                          src={d.thumbnailDataUrl}
                          alt={d.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {d.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {d.width}×{d.height} · {new Date(d.updatedAt).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              Favourite Templates &amp; Artworks
            </h2>
            {favorites.length === 0 ? (
              <p className="text-sm text-slate-500">
                Tap the heart icon on any template or gallery artwork to bookmark it here.
              </p>
            ) : (
              <div className="space-y-2">
                {favorites.map((fav) => (
                  <div
                    key={fav.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Heart className="w-4 h-4 text-rose-500 fill-current shrink-0" />
                      <span className="font-medium text-slate-900 dark:text-white truncate">
                        {fav.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          fav.itemType === 'template'
                            ? `/studio?templateId=${fav.itemId}`
                            : '/gallery',
                        )
                      }
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                ))}
              </div>
            )}

            {recentTemplates.length > 0 ? (
              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Recently Opened Templates
                </h3>
                <div className="flex flex-wrap gap-2">
                  {recentTemplates.slice(0, 5).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        navigate(
                          tpl.kind === 'colouring'
                            ? `/kids-colouring?page=${tpl.id}`
                            : `/studio?templateId=${tpl.id}`,
                        )
                      }
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 cursor-pointer"
                    >
                      {tpl.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Profile & Account Settings */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Account &amp; Studio Settings
            </h2>

            {notice ? (
              <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-lg">
                {notice}
              </p>
            ) : null}
            {error ? (
              <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 px-3 py-2 rounded-lg">
                {error}
              </p>
            ) : null}

            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pb-3 border-b border-slate-100 dark:border-slate-800">
              <p>
                <strong className="text-slate-800 dark:text-slate-200">Email:</strong> {user.email}
              </p>
              <p>
                <strong className="text-slate-800 dark:text-slate-200">Account Role:</strong>{' '}
                {profile?.role || 'member'} · Plan: {profile?.planTier || 'free'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Bio / Creative Focus
              </label>
              <textarea
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us what you love creating..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Default Width (px)
                </label>
                <input
                  type="number"
                  min={128}
                  max={4096}
                  value={defaultW}
                  onChange={(e) => setDefaultW(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Default Height (px)
                </label>
                <input
                  type="number"
                  min={128}
                  max={4096}
                  value={defaultH}
                  onChange={(e) => setDefaultH(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 pt-1 cursor-pointer">
              <span>Show Canvas Grid by Default</span>
              <input
                type="checkbox"
                checked={gridDefault}
                onChange={(e) => setGridDefault(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
