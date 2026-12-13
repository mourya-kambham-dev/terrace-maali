import React from 'react';
import { useLang } from '../context/LangContext';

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
      <label className="flex flex-col gap-2 w-full">
        <span className="font-label text-label-md text-text-primary">
          {t.login.emailLabel}
        </span>
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder={t.login.emailPlaceholder}
          aria-invalid={hasError ? 'true' : undefined}
          required
          className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-surface-elevated border border-border font-body text-body-lg text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-secondary-200 focus:outline-none"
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
  const isComplete = otpDigits.every((d) => /^\d$/.test(d));

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-md text-text-primary">
            {t.login.otpLabel}
          </span>
          {email && (
            <span className="font-body text-[12px] text-text-muted truncate max-w-[180px]">
              {email}
            </span>
          )}
        </div>
        <div className="grid grid-cols-6 gap-2">
          {OTP_SLOTS.map((slot, index) => {
            const filled = Boolean(otpDigits[index]);
            return (
              <input
                key={slot}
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
                className={`w-full h-12 rounded-lg border font-mono text-title-lg text-center tabular-nums text-text-primary transition-colors focus:border-accent focus:ring-2 focus:ring-secondary-200 focus:outline-none ${
                  filled
                    ? 'bg-raised border-primary'
                    : 'bg-surface-elevated border-border'
                }`}
              />
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !isComplete}
        className="w-full min-h-[50px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span>{isSubmitting ? t.login.verifyingOtp : t.login.verifyOtp}</span>
      </button>

      <div className="flex items-center justify-between gap-2 text-body-md">
        <button
          type="button"
          onClick={onChangeEmail}
          className="font-label text-accent hover:underline"
        >
          {t.login.changeEmail}
        </button>
        {resendSeconds > 0 ? (
          <span className="font-body text-text-muted tabular-nums">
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
