import React, { useCallback, useEffect, useState } from 'react';
import {
  FolderKanban,
  Layers,
  Plus,
  Settings,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { BUNDLED_GALLERY_ARTWORKS } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  VALIDATION_LIMITS,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  CategoryDoc,
  PlanTier,
  TemplateMetadataDoc,
  UserProfile,
  UserRole,
} from '../types/drawmagic';

export function AdminPage() {
  const { user, authReady, isAdmin, appSettings, refreshAppSettings } = useAuth();
  const { navigate } = useRouter();

  const [tab, setTab] = useState<'overview' | 'users' | 'templates' | 'categories' | 'gallery' | 'settings'>('overview');
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [templatesList, setTemplatesList] = useState<TemplateMetadataDoc[]>([]);
  const [categoriesList, setCategoriesList] = useState<CategoryDoc[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Form states
  const [siteName, setSiteName] = useState(appSettings.siteName);
  const [tagline, setTagline] = useState(appSettings.tagline);
  const [announcement, setAnnouncement] = useState(appSettings.announcement || '');
  const [allowReg, setAllowReg] = useState(appSettings.allowRegistrations);

  const [newTplTitle, setNewTplTitle] = useState('');
  const [newTplCat, setNewTplCat] = useState('Posters');
  const [newTplKind, setNewTplKind] = useState<'drawing' | 'colouring' | 'gallery'>('drawing');

  const [newCatName, setNewCatName] = useState('');
  const [newCatScope, setNewCatScope] = useState<'template' | 'colouring' | 'gallery'>('template');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const uSnap = await getDocs(collection(db, 'users'));
      setUsersList(uSnap.docs.map((d) => d.data() as UserProfile));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'users');
    }

    try {
      const tSnap = await getDocs(
        collection(db, 'templateMetadata'),
      );
      setTemplatesList(
        tSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TemplateMetadataDoc, 'id'>),
        })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'templateMetadata');
    }

    try {
      const cSnap = await getDocs(collection(db, 'categories'));
      setCategoriesList(
        cSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CategoryDoc, 'id'>),
        })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'categories');
    }
  }, [isAdmin]);

  useEffect(() => {
    setSiteName(appSettings.siteName);
    setTagline(appSettings.tagline);
    setAnnouncement(appSettings.announcement || '');
    setAllowReg(appSettings.allowRegistrations);
  }, [appSettings]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  if (!authReady) {
    return <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-slate-500">Checking permissions...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
          <ShieldAlert className="w-8 h-8 text-amber-600" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Access Required</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            This console is enforced server-side by Cloud Firestore security rules rather than a client-side flag. Access is restricted to verified accounts matching the configured bootstrap administrator email ({BOOTSTRAP_ADMIN_EMAIL}) or having a document in the protected <code className="font-mono text-xs">/admins/{'{uid}'}</code> collection created manually via the Firebase Console.
          </p>
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
            >
              Return Home
            </button>
            {!user ? (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white cursor-pointer"
              >
                Sign In
              </button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const handleUpdateUser = async (uid: string, role: UserRole, planTier: PlanTier) => {
    const target = usersList.find((u) => u.uid === uid);
    if (!target) return;
    try {
      await updateDoc(doc(db, 'users', uid), {
        role,
        planTier,
        updatedAt: serverTimestamp(),
      });
      setUsersList((prev) => prev.map((u) => (u.uid === uid ? { ...u, role, planTier } : u)));
      setStatusMsg(`Updated ${target.displayName}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const handleAddTemplateMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTplTitle.trim().slice(0, VALIDATION_LIMITS.TITLE_MAX);
    const cleanCat = newTplCat.trim().slice(0, VALIDATION_LIMITS.CATEGORY_MAX);
    if (!cleanTitle || !cleanCat) return;
    const id = `tpl_${Date.now()}`;
    try {
      await setDoc(doc(db, 'templateMetadata', id), {
        title: cleanTitle,
        category: cleanCat,
        kind: newTplKind,
        description: '',
        isActive: true,
        sortOrder: templatesList.length + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewTplTitle('');
      setStatusMsg(`Added template metadata "${cleanTitle}"`);
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `templateMetadata/${id}`);
    }
  };

  const handleDeleteTemplateMeta = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'templateMetadata', id));
      setTemplatesList((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `templateMetadata/${id}`);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCatName.trim().slice(0, VALIDATION_LIMITS.CATEGORY_MAX);
    if (!cleanName) return;
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `cat-${Date.now()}`;
    const id = `cat_${Date.now()}`;
    try {
      await setDoc(doc(db, 'categories', id), {
        name: cleanName,
        slug,
        scope: newCatScope,
        isActive: true,
        sortOrder: categoriesList.length + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewCatName('');
      setStatusMsg(`Added category "${cleanName}"`);
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `categories/${id}`);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
      setCategoriesList((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
    }
  };

  const handleSaveAppSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'appSettings', 'public'), {
        siteName: siteName.trim().slice(0, VALIDATION_LIMITS.SITE_NAME_MAX) || 'DrawMagic',
        tagline: tagline.trim().slice(0, VALIDATION_LIMITS.TAGLINE_MAX) || 'Imagine. Draw. Create Magic.',
        announcement: announcement.trim().slice(0, VALIDATION_LIMITS.ANNOUNCEMENT_MAX),
        allowRegistrations: allowReg,
        updatedAt: serverTimestamp(),
      });
      await refreshAppSettings();
      setStatusMsg('Application settings saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'appSettings/public');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Protected Admin Console
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            DrawMagic Administration
          </h1>
        </div>
        {statusMsg ? (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {statusMsg}
          </span>
        ) : null}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'users', label: `Users (${usersList.length})` },
          { id: 'templates', label: `Templates (${templatesList.length})` },
          { id: 'categories', label: `Categories (${categoriesList.length})` },
          { id: 'gallery', label: 'Gallery' },
          { id: 'settings', label: 'App Settings' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <Users className="w-5 h-5 text-indigo-600" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums">{usersList.length}</p>
            <p className="text-xs text-slate-500">Registered Users in Firestore</p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <FolderKanban className="w-5 h-5 text-indigo-600" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums">{templatesList.length}</p>
            <p className="text-xs text-slate-500">Firestore Template Metadata Docs</p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <Layers className="w-5 h-5 text-indigo-600" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums">{categoriesList.length}</p>
            <p className="text-xs text-slate-500">Custom Firestore Categories</p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <Settings className="w-5 h-5 text-indigo-600" />
            <p className="mt-3 text-base font-bold">
              {appSettings.allowRegistrations ? 'Open' : 'Paused'}
            </p>
            <p className="text-xs text-slate-500">New User Registration Status</p>
          </div>
        </div>
      ) : null}

      {tab === 'users' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Plan Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {usersList.map((u) => (
                <tr key={u.uid}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{u.displayName}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => void handleUpdateUser(u.uid, e.target.value as UserRole, u.planTier)}
                      className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      <option value="member">member</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.planTier}
                      onChange={(e) => void handleUpdateUser(u.uid, u.role, e.target.value as PlanTier)}
                      className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      <option value="free">free</option>
                      <option value="pro">pro</option>
                      <option value="creator">creator</option>
                      <option value="school">school</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'templates' ? (
        <div className="space-y-5">
          <form
            onSubmit={handleAddTemplateMeta}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-end gap-3"
          >
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-semibold mb-1">Template Title</label>
              <input
                type="text"
                value={newTplTitle}
                onChange={(e) => setNewTplTitle(e.target.value)}
                placeholder="e.g. Science Poster Layout"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="w-44">
              <label className="block text-xs font-semibold mb-1">Category</label>
              <input
                type="text"
                value={newTplCat}
                onChange={(e) => setNewTplCat(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="w-36">
              <label className="block text-xs font-semibold mb-1">Kind</label>
              <select
                value={newTplKind}
                onChange={(e) => setNewTplKind(e.target.value as typeof newTplKind)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="drawing">drawing</option>
                <option value="colouring">colouring</option>
                <option value="gallery">gallery</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Template</span>
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {templatesList.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No Firestore template metadata documents added yet.</p>
            ) : (
              templatesList.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{t.title}</p>
                    <p className="text-xs text-slate-500">
                      {t.category} · {t.kind}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteTemplateMeta(t.id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {tab === 'categories' ? (
        <div className="space-y-5">
          <form
            onSubmit={handleAddCategory}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-end gap-3"
          >
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-semibold mb-1">Category Name</label>
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Origami Crafts"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="w-40">
              <label className="block text-xs font-semibold mb-1">Scope</label>
              <select
                value={newCatScope}
                onChange={(e) => setNewCatScope(e.target.value as typeof newCatScope)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="template">template</option>
                <option value="colouring">colouring</option>
                <option value="gallery">gallery</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {categoriesList.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No custom categories in Firestore yet.</p>
            ) : (
              categoriesList.map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="text-xs text-slate-500">
                      {c.scope} · slug: {c.slug}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory(c.id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {tab === 'gallery' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-bold">Bundled Gallery Assets ({BUNDLED_GALLERY_ARTWORKS.length})</h2>
          <p className="text-xs text-slate-500">
            Use the Templates tab with kind=&ldquo;gallery&rdquo; to publish additional gallery catalog entries in Firestore without storing heavy images in the database.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {BUNDLED_GALLERY_ARTWORKS.map((g) => (
              <div key={g.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-sm font-bold">{g.title}</p>
                <p className="text-xs text-slate-500">
                  {g.category} · {g.dimensions}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'settings' ? (
        <form
          onSubmit={handleSaveAppSettings}
          className="max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Site Name</label>
            <input
              type="text"
              maxLength={60}
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tagline</label>
            <input
              type="text"
              maxLength={140}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Top Announcement Banner (optional)</label>
            <input
              type="text"
              maxLength={240}
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder="Leave blank to hide banner"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <label className="flex items-center justify-between text-xs font-semibold cursor-pointer">
            <span>Allow New Email Registrations</span>
            <input
              type="checkbox"
              checked={allowReg}
              onChange={(e) => setAllowReg(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
          </label>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
          >
            Save App Settings
          </button>
        </form>
      ) : null}
    </div>
  );
}
