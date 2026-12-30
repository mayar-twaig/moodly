import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { MimiMascot } from '../mimi/MimiMascot';

function formatAuthError(err: unknown, fallback: string, providerNote: string): string {
  const msg = err instanceof Error ? err.message : '';
  if (msg.includes('operation-not-allowed')) {
    return providerNote;
  }
  if (msg.includes('popup-closed-by-user')) {
    return '';
  }
  if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
    return 'Incorrect email or password / البريد أو كلمة المرور غير صحيحة.';
  }
  if (msg.includes('email-already-in-use')) {
    return 'Email is already registered / البريد مسجل بالفعل.';
  }
  if (msg.includes('weak-password')) {
    return 'Password should be at least 6 characters / كلمة المرور 6 أحرف على الأقل.';
  }
  return fallback;
}

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    setDemoMode,
  } = useAuth();
  const { t, dir } = useLanguage();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const formatted = formatAuthError(err, t.auth.genericError, t.auth.providerNote);
      if (formatted) setError(formatted);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, name);
      }
    } catch (err) {
      setError(formatAuthError(err, t.auth.genericError, t.auth.providerNote));
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    setDemoMode(true);
    closeAuthModal();
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#352747]/35 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.auth.title}
    >
      <div className="moodly-card w-full max-w-md p-6 md:p-8 relative max-h-[90dvh] overflow-y-auto animate-fade-in-up">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label={t.auth.close}
          className="absolute top-4 end-4 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-[#F1ECFB] text-[#6C5B80] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <MimiMascot mood="happy" size="sm" />
          <h2 className="mt-3 text-xl font-bold text-[#4E3775]">{t.auth.title}</h2>
          <p className="mt-1.5 text-sm text-[#6C5B80] leading-relaxed">{t.auth.subtitle}</p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#7A58BD] text-white font-medium text-sm hover:bg-[#6A49AC] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer shadow-sm"
        >
          <span>{t.auth.googleBtn}</span>
        </button>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-[#EADFF0]" />
          <span className="text-xs text-[#6C5B80]">{t.auth.orDivider}</span>
          <div className="flex-1 h-px bg-[#EADFF0]" />
        </div>

        {/* Email Login / Register Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1ECFB] rounded-xl mb-4">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#4E3775] shadow-sm' : 'text-[#6C5B80]'
            }`}
          >
            {t.auth.loginTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#4E3775] shadow-sm' : 'text-[#6C5B80]'
            }`}
          >
            {t.auth.registerTab}
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3">
          {mode === 'register' && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.auth.namePlaceholder}
              required
              maxLength={80}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-sm text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/40"
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.auth.emailPlaceholder}
            required
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-sm text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/40"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.auth.passwordPlaceholder}
            required
            minLength={6}
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-sm text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/40"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-xl bg-[#FDF0F5] border border-[#F2D2E1] text-[#872951] font-semibold text-sm hover:bg-[#F9D8E6]/60 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? t.common.loading : mode === 'login' ? t.auth.submitLogin : t.auth.submitRegister}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-[#FCECEF] text-[#822737] text-xs leading-relaxed">
            {error}
          </div>
        )}

        <p className="mt-4 text-center text-xs text-[#6C5B80]">{t.auth.privacyReassure}</p>

        <div className="mt-4 pt-4 border-t border-[#EADFF0] text-center">
          <button
            type="button"
            onClick={handleDemo}
            className="text-xs font-semibold text-[#7A58BD] hover:underline cursor-pointer"
          >
            {t.auth.continueDemo}
          </button>
        </div>
      </div>
    </div>
  );
};
