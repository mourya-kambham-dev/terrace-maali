import { m, useReducedMotion } from 'framer-motion';
import React from 'react';
import { useLang } from '../context/LangContext';
import { MaterialIcon } from './MaterialIcon';

const OTP_SLOTS = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'] as const;

interface EmailInputFormProps {
  email: string;
  hasError: boolean;
  isSubmitting: boolean;
  onEmailChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
}

export function EmailInputForm({
  email,
  hasError,
  isSubmitting,
  onEmailChange,
  onSubmit,
}: EmailInputFormProps) {
  const { t } = useLang();
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <label className="flex flex-col gap-1.5 w-full">
        <span className="font-label text-[13px] text-main">
          {t.login.emailLabel}
        </span>
        <div className="relative flex items-center">
          <MaterialIcon
            name="mail"
            size={18}
            className="pointer-events-none absolute left-3.5 text-text-muted"
          />
          <input
            id="login-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder={t.login.emailPlaceholder}
            aria-invalid={hasError ? 'true' : undefined}
            required
            className="w-full min-h-[48px] pl-10 pr-4 py-2 rounded-xl bg-page/60 border border-line font-body text-body-md text-main placeholder:text-text-muted/75 transition-colors focus:border-selected-border focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="group w-full min-h-[50px] px-6 py-2.5 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg shadow-md inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-btn-primary-hover active:scale-[0.985] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>{isSubmitting ? t.login.sendingOtp : t.login.sendOtp}</span>
        {!isSubmitting && (
          <MaterialIcon
            name="arrow_forward"
            size={18}
            weight={600}
            className="transition-transform duration-150 group-hover:translate-x-0.5"
          />
        )}
      </button>
    </form>
  );
}

interface OtpVerifyFormProps {
  email?: string;
  otpDigits: string[];
  digitRefs: React.MutableRefObject<Array<HTMLInputElement | null>>;
  isSubmitting: boolean;
  resendSeconds: number;
  onDigitChange: (index: number, rawValue: string) => void;
  onDigitKeyDown: (index: number, event: React.KeyboardEvent<HTMLInputElement>) => void;
  onDigitPaste: (event: React.ClipboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: React.FormEvent) => void;
  onChangeEmail: () => void;
  onResend: (event: React.FormEvent) => void;
}

export function OtpVerifyForm({
  email,
  otpDigits,
  digitRefs,
  isSubmitting,
  resendSeconds,
  onDigitChange,
  onDigitKeyDown,
  onDigitPaste,
  onSubmit,
  onChangeEmail,
  onResend,
}: OtpVerifyFormProps) {
  const { t } = useLang();
  const shouldReduceMotion = useReducedMotion();
  const isComplete = otpDigits.every((d) => /^\d$/.test(d));

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[13px] text-main">
            {t.login.otpLabel}
          </span>
          {email && (
            <span className="font-mono text-[11px] text-accent-text truncate max-w-[180px]">
              {email}
            </span>
          )}
        </div>
        <div className="grid grid-cols-6 gap-2">
          {OTP_SLOTS.map((slot, index) => {
            const filled = Boolean(otpDigits[index]);
            return (
              <m.div
                key={slot}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: filled ? [1, 1.07, 1] : 1 }
                }
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              >
                <input
                  ref={(el) => {
                    digitRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  maxLength={6}
                  value={otpDigits[index]}
                  aria-label={`${t.login.otpDigitAriaLabel} ${index + 1}`}
                  onChange={(e) => onDigitChange(index, e.target.value)}
                  onKeyDown={(e) => onDigitKeyDown(index, e)}
                  onPaste={onDigitPaste}
                  className={`w-full h-12 rounded-xl border font-mono text-title-lg text-center tabular-nums text-main transition-colors focus:border-selected-border focus:ring-2 focus:ring-primary/20 focus:outline-none ${
                    filled
                      ? 'bg-raised border-selected-border'
                      : 'bg-page/60 border-line'
                  }`}
                />
              </m.div>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !isComplete}
        className="w-full min-h-[50px] px-6 py-2.5 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg shadow-md inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-btn-primary-hover active:scale-[0.985] disabled:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <MaterialIcon name="verified" size={18} />
        <span>{isSubmitting ? t.login.verifyingOtp : t.login.verifyOtp}</span>
      </button>

      <div className="flex items-center justify-between gap-2 text-[13px]">
        <button
          type="button"
          onClick={onChangeEmail}
          className="font-label text-accent-text hover:underline"
        >
          {t.login.changeEmail}
        </button>
        {resendSeconds > 0 ? (
          <span className="font-mono text-text-muted tabular-nums text-[12px]">
            {t.login.resendCountdownPrefix} {resendSeconds}
            {t.login.resendCountdownSuffix}
          </span>
        ) : (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onResend}
            className="font-label text-primary hover:underline disabled:opacity-60"
          >
            {t.login.resendOtp}
          </button>
        )}
      </div>
    </form>
  );
}
