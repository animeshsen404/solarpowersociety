import React, { useState } from 'react';
import {
  Sun,
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Wallet,
  Sparkles,
  Users,
  Gift,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'login',
}) => {
  const { loginWithGoogle, loading, firebaseUser } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [sponsorCode, setSponsorCode] = useState('SPS-88421');
  const [phone, setPhone] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleGoogleAuth = async () => {
    try {
      setErrorMessage(null);
      setIsSubmitting(true);
      await loginWithGoogle();
      onClose();
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      setErrorMessage(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#121212] border border-white/15 rounded-3xl p-6 sm:p-8 text-white shadow-2xl overflow-hidden">
        
        {/* Decorative Top Gradient */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#c5a059] via-[#e5c07b] to-[#c5a059]" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#a3a3a3] hover:text-white transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Brand Icon & Heading */}
        <div className="text-center space-y-3 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#1c1c1c] text-[#c5a059] border border-[#c5a059]/40 flex items-center justify-center mx-auto shadow-inner">
            <Sun className="w-8 h-8 text-[#c5a059]" />
          </div>
          <div>
            <h3 className="text-2xl font-black font-heading text-white">
              SolarPower <span className="text-[#c5a059] font-serif-luxury italic">Society</span>
            </h3>
            <p className="text-xs text-[#a3a3a3] mt-1">
              {mode === 'register'
                ? 'Create a verified investor account & claim ₹50 sign-up bonus'
                : 'Log in to your secure investor portal & portfolio ledger'}
            </p>
          </div>
        </div>

        {/* Tab Toggle: Login vs Create Account */}
        <div className="flex bg-[#181818] p-1 rounded-2xl border border-white/10 mb-6">
          <button
            onClick={() => {
              setMode('login');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-[#c5a059] text-black font-black shadow-xs'
                : 'text-[#a3a3a3] hover:text-white'
            }`}
          >
            Investor Login
          </button>
          <button
            onClick={() => {
              setMode('register');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-[#c5a059] text-black font-black shadow-xs'
                : 'text-[#a3a3a3] hover:text-white'
            }`}
          >
            Create Account (+₹50)
          </button>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Registration Extra Fields Notice */}
        {mode === 'register' && (
          <div className="space-y-3 mb-4">
            <div>
              <label className="block text-[11px] font-bold text-[#a3a3a3] mb-1 uppercase tracking-wider">
                Sponsor / Referral ID (Optional)
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={sponsorCode}
                  onChange={(e) => setSponsorCode(e.target.value.toUpperCase())}
                  placeholder="SPS-88421"
                  className="w-full pl-9 pr-4 py-2 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs text-white font-mono uppercase focus:outline-hidden focus:border-[#c5a059]"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#171717] border border-[#c5a059]/30 flex items-center gap-2.5 text-xs text-[#dfc082]">
              <Gift className="w-4 h-4 text-[#c5a059] shrink-0" />
              <span>
                <strong>₹50 Welcome Bonus</strong> will be automatically credited to your main balance upon account creation.
              </span>
            </div>
          </div>
        )}

        {/* Google One-Click Sign-In Button */}
        <div className="space-y-4">
          <button
            onClick={handleGoogleAuth}
            disabled={isSubmitting || loading}
            className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-[#f0f0f0] text-black font-black text-xs sm:text-sm flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-xl cursor-pointer disabled:opacity-50"
          >
            {isSubmitting || loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            )}
            <span>
              {mode === 'register'
                ? 'Sign Up with Google (Instant Verification)'
                : 'Sign In with Google Account'}
            </span>
          </button>
        </div>

        {/* Database & Cloud Security Badge */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-[#737373]">
          <span className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#c5a059]" />
            PostgreSQL Database Active
          </span>
          <span className="text-[#a3a3a3]">256-Bit SSL Encrypted</span>
        </div>

      </div>
    </div>
  );
};
