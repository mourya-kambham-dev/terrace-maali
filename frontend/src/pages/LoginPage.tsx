import React, { useState } from 'react';
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { loginWithGoogle, sendOtp, verifyOtp } from '../api/client';
import { BrandLogoMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const HAS_REAL_GOOGLE_CLIENT_ID =
  Boolean(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.startsWith('your-');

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
  const [otp, setOtp] = useState('');
  const [otpStep, setOtpStep] = useState<'email' | 'verify'>('email');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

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
      setFeedback({
        text: `${t.login.otpSentPrefix} ${trimmed}${t.login.otpSentSuffix}`,
        isError: false,
      });
    } catch (err: unknown) {
      setFeedback({
        text: err instanceof Error ? err.message : t.login.invalidEmail,
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedOtp = otp.trim();
    if (!/^\d{6}$/.test(trimmedOtp)) {
      setFeedback({ text: t.login.invalidOtp, isError: true });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const auth = await verifyOtp(email.trim(), trimmedOtp);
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
      setFeedback({ text: 'Google Sign-In did not return a credential.', isError: true });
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
        text: err instanceof Error ? err.message : 'Google Sign-In failed.',
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between px-5 py-8 md:py-12 max-w-lg mx-auto">
      <main className="flex flex-col gap-7 w-full my-auto">
        <header className="flex flex-col items-center text-center gap-3">
          <BrandLogoMark size="md" />
          <span className="font-headline text-headline-md text-text-primary tracking-tight">
            {t.appName}
          </span>
        </header>

        <section className="flex flex-col items-center text-center gap-2.5">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
            {t.login.title}
          </h1>
          <p className="font-body text-body-lg text-text-muted text-pretty max-w-[38ch]">
            {t.login.subtitle}
          </p>
        </section>

        {promptSavePlan && (
          <div
            role="status"
            className="w-full rounded-xl bg-clear-sky-tint border border-accent p-3.5 text-center font-body text-body-md text-deep-sky"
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
                  setFeedback({ text: 'Google Sign-In was cancelled or failed.', isError: true })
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
              className="warm-elevated w-full min-h-[52px] px-6 py-2.5 rounded-lg text-text-primary font-label text-label-lg inline-flex items-center justify-center gap-2.5 transition-transform duration-150 hover:bg-surface active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <path d="M21.805 10.023H12.18v3.955h5.523c-.238 1.273-.957 2.352-2.039 3.074v2.555h3.297c1.93-1.777 3.044-4.395 3.044-7.504 0-.715-.064-1.402-.2-2.08Z" fill="#232120" />
                <path d="M12.18 22c2.758 0 5.07-.914 6.76-2.473l-3.297-2.555c-.914.613-2.084.977-3.463.977-2.662 0-4.918-1.797-5.724-4.213H3.05v2.637C4.73 19.71 8.187 22 12.18 22Z" fill="#232120" />
                <path d="M6.456 13.736A5.995 5.995 0 0 1 6.143 12c0-.602.105-1.188.313-1.736V7.627H3.05A9.978 9.978 0 0 0 2 12c0 1.613.387 3.14 1.05 4.373l3.406-2.637Z" fill="#5C5753" />
                <path d="M12.18 6.05c1.5 0 2.848.516 3.908 1.528l2.931-2.931C17.246 2.996 14.934 2 12.18 2 8.187 2 4.73 4.29 3.05 7.627l3.406 2.637c.806-2.416 3.062-4.214 5.724-4.214Z" fill="#232120" />
              </svg>
              <span>{t.login.continueWithGoogle}</span>
            </button>
          )}

          <div className="flex items-center gap-4" role="separator" aria-label={t.login.or}>
            <div className="h-px flex-1 bg-border" />
            <span className="font-body text-body-md text-text-muted">{t.login.or}</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <article className="warm-card w-full rounded-xl p-6 flex flex-col gap-4">
            {otpStep === 'email' ? (
              <form onSubmit={handleSendOtp} className="flex flex-col gap-4" noValidate>
                <label className="flex flex-col gap-2 w-full">
                  <span className="font-label text-label-md text-text-primary">
                    {t.login.emailLabel}
                  </span>
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.login.emailPlaceholder}
                    aria-invalid={feedback?.isError ? 'true' : undefined}
                    required
                    className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-surface-elevated border border-border font-body text-body-lg text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent-90 focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[50px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span>{isSubmitting ? t.login.sendingOtp : t.login.sendOtp}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4" noValidate>
                <label className="flex flex-col gap-2 w-full">
                  <span className="font-label text-label-md text-text-primary">
                    {t.login.otpLabel}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={t.login.otpPlaceholder}
                    aria-invalid={feedback?.isError ? 'true' : undefined}
                    required
                    className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-surface-elevated border border-border font-mono text-body-lg tracking-widest text-center text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent-90 focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[50px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span>{isSubmitting ? t.login.verifyingOtp : t.login.verifyOtp}</span>
                </button>

                <div className="flex items-center justify-between gap-2 text-body-md">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep('email');
                      setOtp('');
                      setFeedback(null);
                    }}
                    className="font-label text-accent hover:underline"
                  >
                    {t.login.changeEmail}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSendOtp}
                    className="font-label text-primary hover:underline disabled:opacity-60"
                  >
                    {t.login.resendOtp}
                  </button>
                </div>
              </form>
            )}

            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className={`font-body text-body-md text-center ${
                  feedback.isError ? 'text-primary' : 'text-text-primary'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </article>
        </section>
      </main>

      <footer className="pt-6 flex justify-center w-full">
        <button
          type="button"
          onClick={onSkipGuest ?? onContinue}
          className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-transparent text-primary font-label text-label-lg inline-flex items-center justify-center gap-1 transition-colors hover:bg-primary-95 active:bg-primary-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>{t.login.skipGuest}</span>
        </button>
      </footer>
    </div>
  );
}
