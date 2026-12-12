import { WarningCircle } from '@phosphor-icons/react';
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import React, { useEffect, useRef, useState } from 'react';
import { loginWithGoogle, sendOtp, verifyOtp } from '../api/client';
import { BrandLogoMark } from '../components/BrandMark';
import { EmailInputForm, OtpVerifyForm } from '../components/OtpVerifyForm';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const HAS_REAL_GOOGLE_CLIENT_ID =
  Boolean(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.startsWith('your-');
const OTP_RESEND_SECONDS = 30;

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
  const { login } = useAuth();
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
      window.setTimeout(() => digitRefs.current[0]?.focus(), 50);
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

  const valuePills = [
    t.login.valuePillSoil,
    t.login.valuePillBags,
    t.login.valuePillBudget,
  ];

  return (
    <div className="step-enter min-h-[calc(100dvh-4rem)] w-full bg-bg flex flex-col justify-between px-4 sm:px-6 py-7 md:py-10 max-w-lg mx-auto">
      <main className="flex flex-col gap-6 w-full my-auto">
        <header className="flex flex-col items-center text-center gap-3">
          <BrandLogoMark size="md" />
          <span className="font-headline text-headline-md text-text-primary">
            {t.appName}
          </span>
        </header>

        <section className="flex flex-col items-center text-center gap-3">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
            {t.login.title}
          </h1>
          <p className="font-body text-body-lg text-text-muted text-pretty max-w-[38ch]">
            {t.login.subtitle}
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {valuePills.map((pill) => (
              <li
                key={pill}
                className="px-3 py-1 rounded-full bg-surface border border-border font-label text-[13px] text-text-primary"
              >
                {pill}
              </li>
            ))}
          </ul>
        </section>

        {promptSavePlan && (
          <div
            role="status"
            className="w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-success border border-accent p-3.5 text-center font-body text-body-md text-text-primary"
          >
            {t.login.savePromptBanner}
          </div>
        )}

        <section className="flex flex-col gap-4">
          {HAS_REAL_GOOGLE_CLIENT_ID ? (
            <div className="w-full flex justify-center">
              <GoogleLogin
                useOneTap
                onSuccess={handleGoogleSuccess}
                onError={() =>
                  setFeedback({ text: t.login.googleCancelled, isError: true })
                }
                width="360"
                theme="outline"
                size="large"
                text="continue_with"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                setFeedback({ text: t.login.googlePlaceholderHint, isError: false })
              }
              className="warm-elevated w-full min-h-[52px] px-6 py-2.5 rounded-lg text-text-primary font-label text-label-lg inline-flex items-center justify-center gap-2.5 transition-colors duration-150 hover:bg-surface active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <path d="M21.805 10.023H12.18v3.955h5.523c-.238 1.273-.957 2.352-2.039 3.074v2.555h3.297c1.93-1.777 3.044-4.395 3.044-7.504 0-.715-.064-1.402-.2-2.08Z" fill="currentColor" />
                <path d="M12.18 22c2.758 0 5.07-.914 6.76-2.473l-3.297-2.555c-.914.613-2.084.977-3.463.977-2.662 0-4.918-1.797-5.724-4.213H3.05v2.637C4.73 19.71 8.187 22 12.18 22Z" fill="currentColor" />
                <path d="M6.456 13.736A5.995 5.995 0 0 1 6.143 12c0-.602.105-1.188.313-1.736V7.627H3.05A9.978 9.978 0 0 0 2 12c0 1.613.387 3.14 1.05 4.373l3.406-2.637Z" fill="currentColor" fillOpacity="0.7" />
                <path d="M12.18 6.05c1.5 0 2.848.516 3.908 1.528l2.931-2.931C17.246 2.996 14.934 2 12.18 2 8.187 2 4.73 4.29 3.05 7.627l3.406 2.637c.806-2.416 3.062-4.214 5.724-4.214Z" fill="currentColor" />
              </svg>
              <span>{t.login.continueWithGoogle}</span>
            </button>
          )}

          <div className="flex items-center gap-4" role="separator" aria-label={t.login.or}>
            <div className="h-px flex-1 bg-border" />
            <span className="font-body text-body-md text-text-muted">{t.login.or}</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <article className="warm-card w-full rounded-xl p-5 sm:p-6 flex flex-col gap-4">
            {otpStep === 'email' ? (
              <EmailInputForm
                email={email}
                hasError={Boolean(feedback?.isError)}
                isSubmitting={isSubmitting}
                onEmailChange={setEmail}
                onSubmit={handleSendOtp}
              />
            ) : (
              <OtpVerifyForm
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
            )}

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-lg px-3.5 py-2.5 flex items-center gap-2 font-body text-body-md ${
                  feedback.isError
                    ? 'bg-surface-elevated border-l-4 border-l-status-error text-text-primary'
                    : 'bg-surface-elevated border-l-4 border-l-status-success text-text-primary'
                }`}
              >
                {feedback.isError && (
                  <WarningCircle
                    size={18}
                    weight="fill"
                    className="text-status-error shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </article>
        </section>
      </main>

      <footer className="pt-6 flex justify-center w-full">
        <button
          type="button"
          onClick={onSkipGuest ?? onContinue}
          className="w-full min-h-[48px] px-4 py-2 rounded-lg border border-border bg-surface-elevated text-primary font-label text-label-lg inline-flex items-center justify-center gap-1 transition-colors hover:bg-surface active:bg-primary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>{t.login.skipGuest}</span>
        </button>
      </footer>
    </div>
  );
}
