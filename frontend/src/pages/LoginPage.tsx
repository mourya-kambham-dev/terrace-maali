import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import React, { useEffect, useRef, useState } from 'react';
import { loginWithGoogle, sendOtp, verifyOtp } from '../api/client';
import { BrandLogoMark } from '../components/BrandMark';
import { MaterialIcon } from '../components/MaterialIcon';
import { EmailInputForm, OtpVerifyForm } from '../components/OtpVerifyForm';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';

const LOGIN_EDITORIAL_IMAGE =
  'https://images.unsplash.com/photo-1708223578831-5c737a3074ab?auto=format&fit=crop&w=1200&q=80';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const HAS_REAL_GOOGLE_CLIENT_ID =
  Boolean(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.startsWith('your-');
const OTP_RESEND_SECONDS = 30;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface LoginPageProps {
  onContinue: () => void;
  onSkipGuest?: () => void;
  promptSavePlan?: boolean;
}

export function LoginPage({
  onContinue,
  onSkipGuest,
  promptSavePlan = false,
}: LoginPageProps) {
  const { t } = useLang();
  const { theme } = useTheme();
  const { login } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpStep, setOtpStep] = useState<'email' | 'verify'>('email');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);
  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (otpStep !== 'verify' || resendSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpStep, resendSeconds]);

  const handleSendOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setFeedback({ text: t.login.invalidEmail, isError: true });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      await sendOtp(trimmed);
      setOtpStep('verify');
      setOtpDigits(['', '', '', '', '', '']);
      setResendSeconds(OTP_RESEND_SECONDS);
      setFeedback({
        text: `${t.login.otpSentPrefix} ${trimmed}${t.login.otpSentSuffix}`,
        isError: false,
      });
      window.setTimeout(() => digitRefs.current[0]?.focus(), 60);
    } catch (err: unknown) {
      setFeedback({
        text: err instanceof Error ? err.message : t.login.invalidEmail,
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      setOtpDigits((prev) => prev.map((d, i) => (i === index ? '' : d)));
      return;
    }
    if (cleaned.length > 1) {
      const next = [...otpDigits];
      cleaned
        .slice(0, 6 - index)
        .split('')
        .forEach((char, offset) => {
          next[index + offset] = char;
        });
      setOtpDigits(next);
      const focusIdx = Math.min(5, index + cleaned.length);
      digitRefs.current[focusIdx]?.focus();
      return;
    }
    setOtpDigits((prev) => prev.map((d, i) => (i === index ? cleaned : d)));
    if (index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !otpDigits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    }
  };

  const handleDigitPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] ?? '');
    setOtpDigits(next);
    digitRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    const code = otpDigits.join('');
    if (!/^\d{6}$/.test(code)) {
      setFeedback({ text: t.login.invalidOtp, isError: true });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const auth = await verifyOtp(email.trim(), code);
      login(auth);
      onContinue();
    } catch (err: unknown) {
      setFeedback({
        text: err instanceof Error ? err.message : t.login.invalidOtp,
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) {
      setFeedback({ text: t.login.googleMissingCredential, isError: true });
      return;
    }
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const auth = await loginWithGoogle(credentialResponse.credential);
      login(auth);
      onContinue();
    } catch (err: unknown) {
      setFeedback({
        text: err instanceof Error ? err.message : t.login.googleFailed,
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const memberFeatures = [
    { icon: 'eco', text: t.login.valuePillSoil },
    { icon: 'potted_plant', text: t.login.valuePillBags },
    { icon: 'checklist', text: 'Day 1–30 Care & 5-Min Basics' },
  ];

  return (
    <div className="step-enter min-h-[calc(100dvh-4rem)] w-full bg-page flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Desktop Editorial Visual Column */}
        <m.aside
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="hidden lg:block lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-2xl aspect-[4/4.6] border border-line shadow-2xl">
            <img
              src={LOGIN_EDITORIAL_IMAGE}
              alt="Sunlit rooftop container vegetable garden"
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0E1B1A]/95 via-black/45 to-black/25"
              aria-hidden="true"
            />

            <div className="absolute inset-0 p-8 flex flex-col justify-between">
              <div className="inline-flex items-center gap-3 self-start px-3.5 py-2 rounded-xl bg-black/40 backdrop-blur-md border border-white/20">
                <BrandLogoMark size="sm" />
                <span className="font-display text-[17px] font-bold text-white tracking-tight">
                  {t.appName}
                </span>
              </div>

              <div className="flex flex-col gap-5">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-white/75">
                    {t.workspace.heroEyebrow}
                  </span>
                  <h2 className="font-display text-[30px] leading-[1.12] tracking-[-0.02em] font-extrabold text-white mt-2 text-balance">
                    {t.login.title}
                  </h2>
                  <p className="font-body text-[15px] text-white/80 leading-relaxed mt-2">
                    {t.login.subtitle}
                  </p>
                </div>

                <ul className="border-t border-white/20 divide-y divide-white/15">
                  {memberFeatures.map((item) => (
                    <li
                      key={item.text}
                      className="py-3 flex items-center gap-3 font-label text-[13px] text-white/90"
                    >
                      <MaterialIcon name={item.icon} size={18} className="text-[#EDAE1C]" />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </m.aside>

        {/* Auth Form Column */}
        <m.main
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT }}
          className="lg:col-span-6 w-full max-w-md mx-auto flex flex-col gap-4"
        >
          {/* Mobile Brand Header (Desktop uses the editorial panel) */}
          <header className="flex lg:hidden flex-col items-center text-center gap-2 pb-1">
            <div className="p-1.5 rounded-2xl bg-surface border border-line shadow-sm">
              <BrandLogoMark size="md" />
            </div>
            <h1 className="font-display text-headline-lg text-main text-balance mt-1">
              {t.login.title}
            </h1>
            <p className="font-body text-body-md text-text-muted text-pretty max-w-[34ch]">
              {t.login.subtitle}
            </p>
          </header>

          {promptSavePlan && (
            <div
              role="status"
              className="w-full rounded-xl bg-surface border-l-4 border-l-status-success border border-line px-4 py-3 flex items-center gap-2.5 font-body text-[14px] text-main shadow-sm"
            >
              <MaterialIcon name="bookmark_add" size={18} className="text-status-success shrink-0" />
              <span>{t.login.savePromptBanner}</span>
            </div>
          )}

          <section className="warm-card w-full rounded-2xl border-t-[3px] border-t-primary p-5 sm:p-7 shadow-xl flex flex-col gap-5">
            {/* Desktop Form Heading */}
            <div className="hidden lg:flex flex-col gap-1">
              <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-accent-text font-semibold">
                {otpStep === 'email' ? 'Step 1 · Sign In' : 'Step 2 · Verify Code'}
              </span>
              <h1 className="font-display text-[26px] leading-tight font-extrabold text-main">
                {otpStep === 'email' ? 'Welcome back' : 'Check your inbox'}
              </h1>
              <p className="font-body text-[14px] text-text-muted">
                {otpStep === 'email'
                  ? 'Continue with Google or get a one-time code by email.'
                  : 'Enter the 6-digit verification code we sent you.'}
              </p>
            </div>

            {/* Google Sign-In */}
            {HAS_REAL_GOOGLE_CLIENT_ID ? (
              <div className="w-full flex justify-center overflow-hidden rounded-xl">
                <GoogleLogin
                  useOneTap
                  onSuccess={handleGoogleSuccess}
                  onError={() =>
                    setFeedback({ text: t.login.googleCancelled, isError: true })
                  }
                  width="320"
                  theme={theme === 'dark' ? 'filled_black' : 'outline'}
                  size="large"
                  shape="pill"
                  text="continue_with"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setFeedback({ text: t.login.googlePlaceholderHint, isError: false })
                }
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-raised border border-line text-main font-label text-label-md inline-flex items-center justify-center gap-2.5 transition-colors duration-150 hover:border-selected-border active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
              >
                <MaterialIcon name="login" size={18} />
                <span>{t.login.continueWithGoogle}</span>
              </button>
            )}

            <div className="flex items-center gap-3" role="separator" aria-label={t.login.or}>
              <div className="h-px flex-1 bg-line" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-text-muted">
                {t.login.or}
              </span>
              <div className="h-px flex-1 bg-line" />
            </div>

            {/* Animated Email ↔ OTP Step Swap */}
            <AnimatePresence mode="wait" initial={false}>
              {otpStep === 'email' ? (
                <m.div
                  key="step-email"
                  initial={shouldReduceMotion ? false : { opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, x: 10 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  <EmailInputForm
                    email={email}
                    hasError={Boolean(feedback?.isError)}
                    isSubmitting={isSubmitting}
                    onEmailChange={setEmail}
                    onSubmit={handleSendOtp}
                  />
                </m.div>
              ) : (
                <m.div
                  key="step-verify"
                  initial={shouldReduceMotion ? false : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, x: -10 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  <OtpVerifyForm
                    email={email.trim()}
                    otpDigits={otpDigits}
                    digitRefs={digitRefs}
                    isSubmitting={isSubmitting}
                    resendSeconds={resendSeconds}
                    onDigitChange={handleDigitChange}
                    onDigitKeyDown={handleDigitKeyDown}
                    onDigitPaste={handleDigitPaste}
                    onSubmit={handleVerifyOtp}
                    onChangeEmail={() => {
                      setOtpStep('email');
                      setOtpDigits(['', '', '', '', '', '']);
                      setFeedback(null);
                    }}
                    onResend={handleSendOtp}
                  />
                </m.div>
              )}
            </AnimatePresence>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-xl px-3.5 py-2.5 flex items-start gap-2.5 font-body text-[13px] leading-snug ${
                  feedback.isError
                    ? 'bg-raised border-l-4 border-l-status-error text-main'
                    : 'bg-raised border-l-4 border-l-status-success text-main'
                }`}
              >
                {feedback.isError ? (
                  <MaterialIcon name="error" size={18} filled className="text-status-error shrink-0 mt-0.5" />
                ) : (
                  <MaterialIcon name="check_circle" size={18} filled className="text-status-success shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Trust Footer + Guest Skip */}
            <div className="pt-3 border-t border-line flex flex-col gap-3">
              <button
                type="button"
                onClick={onSkipGuest ?? onContinue}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-line bg-raised/70 text-main font-label text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors hover:border-selected-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>{t.login.skipGuest}</span>
                <MaterialIcon name="arrow_forward" size={16} className="text-text-muted" />
              </button>

              <p className="flex items-center justify-center gap-1.5 font-body text-[12px] text-text-muted text-center">
                <MaterialIcon name="verified_user" size={14} className="text-accent-text shrink-0" />
                <span>No spam — used only to save and reopen your terrace plans.</span>
              </p>
            </div>
          </section>
        </m.main>
      </div>
    </div>
  );
}
