import React, { useEffect, useState } from 'react';
import { Check, LogOut, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { UILanguage } from '../../types/moodly';

interface SettingsPageProps {
  onAccountDeleted: () => void;
}

const UI_LANGS: UILanguage[] = ['ar-EG', 'ar', 'en'];

export const SettingsPage: React.FC<SettingsPageProps> = ({ onAccountDeleted }) => {
  const { t, language } = useLanguage();
  const {
    user,
    displayName,
    preferences,
    isDemoMode,
    setDemoMode,
    openAuthModal,
    signOut,
    updatePreferences,
    deleteAccount,
  } = useAuth();

  const [nameDraft, setNameDraft] = useState(displayName);
  useEffect(() => {
    setNameDraft(displayName);
  }, [displayName]);
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    await updatePreferences({ displayName: nameDraft.trim() });
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleLangChange = async (lang: UILanguage) => {
    await updatePreferences({ uiLanguage: lang });
  };

  const handleDeleteAccount = async () => {
    setErrorMsg('');
    setDeleting(true);
    try {
      await deleteAccount();
      setConfirmDelete(false);
      onAccountDeleted();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('requires-recent-login')) {
        setErrorMsg(t.settings.reauthNeeded);
      } else {
        setErrorMsg(t.auth.genericError);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in-up">
      <div className="space-y-1.5">
        <h1 className="text-2xl md:text-3xl font-bold text-[#4E3775]">{t.settings.title}</h1>
        <p className="text-sm text-[#6C5B80]">{t.settings.subtitle}</p>
      </div>

      {/* Account Section */}
      <section className="moodly-card p-6 space-y-5">
        <h2 className="text-base font-bold text-[#4E3775]">{t.settings.accountSection}</h2>

        {user ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EADFF0]">
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs text-[#6C5B80]">{t.settings.signedInAs}</p>
                <p className="text-sm font-semibold text-[#352747] truncate">
                  {displayName || user.displayName} {user.email ? `· ${user.email}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#F1ECFB] text-[#4E3775] hover:bg-[#E4DAF7] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.settings.signOut}</span>
              </button>
            </div>

            <form onSubmit={handleSaveName} className="space-y-2">
              <label className="block text-xs font-semibold text-[#5E4585]">
                {t.settings.displayNameLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={80}
                  className="flex-1 min-w-[200px] min-h-[44px] px-4 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-sm text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/35"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7A58BD] text-white text-xs font-semibold hover:bg-[#6A49AC] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {nameSaved && <Check className="w-3.5 h-3.5" />}
                  <span>{nameSaved ? t.settings.nameSaved : t.settings.saveNameBtn}</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#6C5B80]">{t.settings.guestMode}</p>
            <button
              type="button"
              onClick={openAuthModal}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#7A58BD] text-white text-xs font-semibold hover:bg-[#6A49AC] cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.settings.signInGoogle}
            </button>
          </div>
        )}
      </section>

      {/* Interface Language Section */}
      <section className="moodly-card p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#4E3775]">{t.settings.languageSection}</h2>
          <p className="text-xs text-[#6C5B80]">{t.settings.languageHint}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {UI_LANGS.map((lang) => {
            const active = language === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => void handleLangChange(lang)}
                className={`min-h-[44px] px-5 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#7A58BD] text-white'
                    : 'bg-[#F1ECFB] text-[#5E4585] hover:bg-[#E4DAF7]'
                }`}
              >
                {t.languages[lang]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Privacy & Data Preferences */}
      <section className="moodly-card p-6 space-y-4">
        <h2 className="text-base font-bold text-[#4E3775]">{t.settings.privacySection}</h2>

        <div className="space-y-4 divide-y divide-[#EADFF0]">
          <label className="flex items-start justify-between gap-4 pt-1 cursor-pointer">
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold text-[#352747]">
                {t.settings.saveAnalysesLabel}
              </span>
              <span className="block text-xs text-[#6C5B80] leading-relaxed">
                {t.settings.saveAnalysesDesc}
              </span>
            </span>
            <input
              type="checkbox"
              checked={preferences.saveAnalysesByDefault}
              onChange={(e) =>
                void updatePreferences({ saveAnalysesByDefault: e.target.checked })
              }
              className="mt-1 w-5 h-5 accent-[#7A58BD] shrink-0"
            />
          </label>

          <label className="flex items-start justify-between gap-4 pt-4 cursor-pointer">
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold text-[#352747]">
                {t.settings.saveOriginalLabel}
              </span>
              <span className="block text-xs text-[#6C5B80] leading-relaxed">
                {t.settings.saveOriginalDesc}
              </span>
            </span>
            <input
              type="checkbox"
              checked={preferences.saveOriginalText}
              onChange={(e) => void updatePreferences({ saveOriginalText: e.target.checked })}
              className="mt-1 w-5 h-5 accent-[#D9578C] shrink-0"
            />
          </label>

          <label className="flex items-start justify-between gap-4 pt-4 cursor-pointer">
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold text-[#352747]">
                {t.settings.saveChatsLabel}
              </span>
              <span className="block text-xs text-[#6C5B80] leading-relaxed">
                {t.settings.saveChatsDesc}
              </span>
            </span>
            <input
              type="checkbox"
              checked={preferences.saveConversations}
              onChange={(e) =>
                void updatePreferences({
                  saveConversations: e.target.checked,
                  ...(e.target.checked ? { hasConsentedToSaveChats: true } : {}),
                })
              }
              className="mt-1 w-5 h-5 accent-[#7A58BD] shrink-0"
            />
          </label>

          <label className="flex items-start justify-between gap-4 pt-4 cursor-pointer">
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold text-[#352747]">
                {t.settings.includeChatsStatsLabel}
              </span>
              <span className="block text-xs text-[#6C5B80] leading-relaxed">
                {t.settings.includeChatsStatsDesc}
              </span>
            </span>
            <input
              type="checkbox"
              checked={preferences.includeChatsInStats}
              onChange={(e) =>
                void updatePreferences({ includeChatsInStats: e.target.checked })
              }
              className="mt-1 w-5 h-5 accent-[#7A58BD] shrink-0"
            />
          </label>
        </div>
      </section>

      {/* Demo Mode Toggle (Guests only) */}
      {!user && (
        <section className="moodly-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#4E3775]">{t.settings.demoSection}</h2>
            <p className="text-xs text-[#6C5B80] leading-relaxed">{t.settings.demoDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => setDemoMode(!isDemoMode)}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#FDF0F5] border border-[#F2D2E1] text-[#872951] text-xs font-semibold hover:bg-[#F9D8E6]/70 cursor-pointer whitespace-nowrap shrink-0"
          >
            {isDemoMode ? t.settings.clearDemo : t.settings.loadDemo}
          </button>
        </section>
      )}

      {/* Privacy Policy Summary */}
      <section className="moodly-soft-panel p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#4E3775]">
          <ShieldCheck className="w-5 h-5 text-[#7A58BD]" />
          <h2 className="text-base font-bold">{t.settings.privacyPolicyTitle}</h2>
        </div>
        <ul className="space-y-2 text-xs md:text-sm text-[#4D3F61] leading-relaxed list-disc ps-5">
          {t.settings.privacyPolicyBullets.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </section>

      {/* Delete Account Section */}
      {user && (
        <section className="moodly-card p-6 border-[#F0CCD8] space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#822737]">{t.settings.dangerZone}</h2>
            <p className="text-xs text-[#6C5B80] leading-relaxed">
              {t.settings.deleteAccountWarn}
            </p>
          </div>

          {errorMsg && (
            <p className="text-xs text-[#822737] bg-[#FCECEF] p-3 rounded-xl">{errorMsg}</p>
          )}

          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDeleteAccount()}
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#DC2626] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {deleting ? t.common.loading : t.settings.confirmDeleteAccount}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#F1ECFB] text-[#5E4585] text-xs font-medium cursor-pointer"
              >
                {t.settings.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[42px] px-5 py-2 rounded-full bg-[#FCECEF] text-[#822737] hover:bg-[#F9D8E0] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.settings.deleteAccountBtn}</span>
            </button>
          )}
        </section>
      )}
    </div>
  );
};
