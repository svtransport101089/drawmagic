import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  VALIDATION_LIMITS,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  AppSettings,
  UserFavorite,
  UserProfile,
  UserSettings,
} from '../types/drawmagic';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  userSettings: UserSettings | null;
  favorites: UserFavorite[];
  appSettings: AppSettings;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  updateUserProfile: (displayName: string, bio: string) => Promise<void>;
  updateUserSettings: (patch: Partial<Omit<UserSettings, 'uid' | 'updatedAt'>>) => Promise<void>;
  toggleFavorite: (itemId: string, itemType: 'template' | 'gallery', title: string) => Promise<boolean>;
  refreshAppSettings: () => Promise<void>;
}

const DEFAULT_APP_SETTINGS: AppSettings = {
  siteName: 'DrawMagic',
  tagline: 'Imagine. Draw. Create Magic.',
  allowRegistrations: true,
  announcement: '',
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [favorites, setFavorites] = useState<UserFavorite[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);

  const loadAppSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'appSettings', 'public'));
      if (snap.exists()) {
        const data = snap.data() as Partial<AppSettings>;
        setAppSettings({
          siteName: data.siteName || DEFAULT_APP_SETTINGS.siteName,
          tagline: data.tagline || DEFAULT_APP_SETTINGS.tagline,
          allowRegistrations: data.allowRegistrations ?? true,
          announcement: data.announcement || '',
        });
      }
    } catch {
      // Fall back silently to defaults if not created yet
    }
  }, []);

  const syncSignedInUserData = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    // Check admins/{uid} existence safely
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      setHasAdminDoc(adminSnap.exists());
    } catch {
      setHasAdminDoc(false);
    }

    // Load favorites (allowed for signed-in users)
    try {
      const favQuery = query(
        collection(db, 'userFavorites'),
        where('userId', '==', uid),
        limit(100),
      );
      const favSnap = await getDocs(favQuery);
      const items: UserFavorite[] = favSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<UserFavorite, 'id'>),
      }));
      setFavorites(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'userFavorites');
    }

    // Profile & settings require verified email for writes per security rules
    const profileRef = doc(db, 'users', uid);
    try {
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        setProfile(profileSnap.data() as UserProfile);
      } else if (firebaseUser.emailVerified) {
        const cleanName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Creator')
          .trim()
          .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
        const newProfile: UserProfile = {
          uid,
          displayName: cleanName,
          email: (firebaseUser.email || '').slice(0, 160),
          bio: '',
          role: 'member',
          planTier: 'free',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(profileRef, newProfile);
        setProfile({ ...newProfile, createdAt: new Date(), updatedAt: new Date() });
      } else {
        setProfile({
          uid,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Creator',
          email: firebaseUser.email || '',
          bio: '',
          role: 'member',
          planTier: 'free',
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }

    const settingsRef = doc(db, 'userSettings', uid);
    try {
      const settingsSnap = await getDoc(settingsRef);
      if (settingsSnap.exists()) {
        setUserSettings(settingsSnap.data() as UserSettings);
      } else if (firebaseUser.emailVerified) {
        const defaultSettings: UserSettings = {
          uid,
          theme: 'light',
          gridDefault: false,
          defaultCanvasWidth: 1200,
          defaultCanvasHeight: 800,
          autosaveEnabled: true,
          updatedAt: serverTimestamp(),
        };
        await setDoc(settingsRef, defaultSettings);
        setUserSettings(defaultSettings);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `userSettings/${uid}`);
    }
  }, []);

  useEffect(() => {
    void loadAppSettings();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void syncSignedInUserData(firebaseUser).catch((err) => {
          console.error('Failed syncing user profile:', err);
        });
      } else {
        setProfile(null);
        setUserSettings(null);
        setFavorites([]);
        setHasAdminDoc(false);
      }
    });
    return unsubscribe;
  }, [loadAppSettings, syncSignedInUserData]);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (hasAdminDoc || user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()),
  );

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    if (!appSettings.allowRegistrations) {
      throw new Error('New user registrations are currently paused by the administrator.');
    }
    const cleanName = name.trim().slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
    }
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email dispatch may be rate-limited; user can retry from dashboard
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const requestPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerification = async () => {
    if (!auth.currentUser) throw new Error('Not signed in.');
    await sendEmailVerification(auth.currentUser);
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    setUser({ ...refreshed } as User);
    if (refreshed.emailVerified) {
      await syncSignedInUserData(refreshed);
    }
    return refreshed.emailVerified;
  };

  const updateUserProfile = async (displayName: string, bio: string) => {
    if (!user) throw new Error('Please sign in first.');
    if (!user.emailVerified) {
      throw new Error('Please verify your email address before saving profile changes to the cloud.');
    }
    const cleanName = displayName.trim().slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
    const cleanBio = bio.trim().slice(0, VALIDATION_LIMITS.BIO_MAX);
    if (!cleanName) throw new Error('Display name cannot be empty.');
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: cleanName,
        bio: cleanBio,
        updatedAt: serverTimestamp(),
      });
      await updateProfile(user, { displayName: cleanName });
      setProfile((prev) => (prev ? { ...prev, displayName: cleanName, bio: cleanBio } : prev));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const updateUserSettings = async (patch: Partial<Omit<UserSettings, 'uid' | 'updatedAt'>>) => {
    if (!user || !user.emailVerified) return;
    const path = `userSettings/${user.uid}`;
    const merged: UserSettings = {
      uid: user.uid,
      theme: patch.theme ?? userSettings?.theme ?? 'light',
      gridDefault: patch.gridDefault ?? userSettings?.gridDefault ?? false,
      defaultCanvasWidth: Math.min(4096, Math.max(128, patch.defaultCanvasWidth ?? userSettings?.defaultCanvasWidth ?? 1200)),
      defaultCanvasHeight: Math.min(4096, Math.max(128, patch.defaultCanvasHeight ?? userSettings?.defaultCanvasHeight ?? 800)),
      autosaveEnabled: patch.autosaveEnabled ?? userSettings?.autosaveEnabled ?? true,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'userSettings', user.uid), merged, { merge: true });
      setUserSettings(merged);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const toggleFavorite = async (
    itemId: string,
    itemType: 'template' | 'gallery',
    title: string,
  ): Promise<boolean> => {
    if (!user) {
      throw new Error('Please sign in to save favourites.');
    }
    if (!user.emailVerified) {
      throw new Error('Please verify your email address to save favourites.');
    }
    const cleanItemId = itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
    const favId = `${user.uid}_${cleanItemId}`.slice(0, 128);
    const existing = favorites.find((f) => f.id === favId || f.itemId === cleanItemId);
    const path = `userFavorites/${favId}`;
    try {
      if (existing) {
        await deleteDoc(doc(db, 'userFavorites', existing.id));
        setFavorites((prev) => prev.filter((f) => f.id !== existing.id));
        return false;
      } else {
        const record = {
          userId: user.uid,
          itemId: cleanItemId,
          itemType,
          title: title.trim().slice(0, 120),
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'userFavorites', favId), record);
        setFavorites((prev) => [{ id: favId, ...record, createdAt: new Date() }, ...prev]);
        return true;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        profile,
        userSettings,
        favorites,
        appSettings,
        isAdmin,
        signInWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        requestPasswordReset,
        resendVerification,
        refreshVerificationStatus,
        updateUserProfile,
        updateUserSettings,
        toggleFavorite,
        refreshAppSettings: loadAppSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
