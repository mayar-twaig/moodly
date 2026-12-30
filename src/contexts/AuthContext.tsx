import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';
import {
  deleteAllUserData,
  getOrCreateUserProfile,
  updateUserProfile,
} from '../services/storageService';
import { DEFAULT_PREFERENCES, UserPreferences } from '../types/moodly';
import { useLanguage } from './LanguageContext';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  displayName: string;
  preferences: UserPreferences;
  isDemoMode: boolean;
  setDemoMode: (active: boolean) => void;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  updatePreferences: (updates: Partial<UserPreferences & { displayName: string }>) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const PREFS_LOCAL_KEY = 'moodly_guest_prefs';

function loadGuestPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_LOCAL_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [preferences, setPreferences] = useState<UserPreferences>(loadGuestPrefs);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setIsDemoMode(false);
        try {
          const fallbackName = nextUser.displayName || nextUser.email?.split('@')[0] || 'Friend';
          const profile = await getOrCreateUserProfile(nextUser.uid, fallbackName, language);
          setDisplayName(profile.displayName);
          setPreferences({
            uiLanguage: profile.uiLanguage,
            saveAnalysesByDefault: profile.saveAnalysesByDefault,
            saveOriginalText: profile.saveOriginalText,
            saveConversations: profile.saveConversations,
            hasConsentedToSaveChats: profile.hasConsentedToSaveChats,
            includeChatsInStats: profile.includeChatsInStats,
          });
          setLanguage(profile.uiLanguage);
        } catch {
          setDisplayName(nextUser.displayName || 'Friend');
        }
      } else {
        setDisplayName('');
        setPreferences(loadGuestPrefs());
      }
      setAuthReady(true);
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
    setAuthModalOpen(false);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    setAuthModalOpen(false);
  }, []);

  const registerWithEmail = useCallback(async (email: string, password: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
    }
    setAuthModalOpen(false);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const updatePreferences = useCallback(
    async (updates: Partial<UserPreferences & { displayName: string }>) => {
      if (typeof updates.displayName === 'string') {
        setDisplayName(updates.displayName.trim().slice(0, 80));
      }
      if (updates.uiLanguage) {
        setLanguage(updates.uiLanguage);
      }

      const nextPrefs: UserPreferences = {
        ...preferences,
        ...(updates.uiLanguage !== undefined ? { uiLanguage: updates.uiLanguage } : {}),
        ...(updates.saveAnalysesByDefault !== undefined
          ? { saveAnalysesByDefault: updates.saveAnalysesByDefault }
          : {}),
        ...(updates.saveOriginalText !== undefined
          ? { saveOriginalText: updates.saveOriginalText }
          : {}),
        ...(updates.saveConversations !== undefined
          ? { saveConversations: updates.saveConversations }
          : {}),
        ...(updates.hasConsentedToSaveChats !== undefined
          ? { hasConsentedToSaveChats: updates.hasConsentedToSaveChats }
          : {}),
        ...(updates.includeChatsInStats !== undefined
          ? { includeChatsInStats: updates.includeChatsInStats }
          : {}),
      };
      setPreferences(nextPrefs);

      if (user) {
        await updateUserProfile(user.uid, updates);
      } else {
        try {
          localStorage.setItem(PREFS_LOCAL_KEY, JSON.stringify(nextPrefs));
        } catch {
          // ignore
        }
      }
    },
    [preferences, setLanguage, user]
  );

  const deleteAccount = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return;
    await deleteAllUserData(current.uid);
    await deleteUser(current);
  }, []);

  const value = useMemo(
    () => ({
      user,
      authReady,
      displayName,
      preferences,
      isDemoMode,
      setDemoMode: setIsDemoMode,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      registerWithEmail,
      signOut,
      updatePreferences,
      deleteAccount,
    }),
    [
      user,
      authReady,
      displayName,
      preferences,
      isDemoMode,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      registerWithEmail,
      signOut,
      updatePreferences,
      deleteAccount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
