import { AnimatePresence, m } from 'framer-motion';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { CURRENCY_CONFIGS, CURRENCY_ORDER } from '../utils/currency';
import { MaterialIcon } from './MaterialIcon';
import { ThemeSwitcher } from './ThemeSwitcher';

interface NavMenuDrawerProps {
  isOpen: boolean;
  savedCount: number;
  onClose: () => void;
  onOpenPlanner?: () => void;
  onOpenGarden?: () => void;
  onOpenSaved: () => void;
  onOpenLogin: () => void;
  onOpenBasics?: () => void;
  onOpenChecklist?: () => void;
  onOpenCare?: () => void;
  onOpenExamples?: () => void;
}

export function NavMenuDrawer({
  isOpen,
  savedCount,
  onClose,
  onOpenPlanner,
  onOpenGarden,
  onOpenSaved,
  onOpenLogin,
  onOpenBasics,
  onOpenChecklist,
  onOpenCare,
  onOpenExamples,
}: NavMenuDrawerProps) {
  const { t } = useLang();
  const { isAuthenticated, user, logout } = useAuth();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.nav.menuTitle}>
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-main/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Slide-over panel */}
          <m.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 w-full max-w-xs h-full bg-surface border-l border-line p-5 flex flex-col justify-between gap-5 shadow-2xl"
          >
            <div className="flex flex-col gap-5 overflow-y-auto">
              <header className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MaterialIcon
                    name="account_circle"
                    size={26}
                    filled={isAuthenticated}
                    className={isAuthenticated ? 'text-accent-text' : 'text-text-muted'}
                  />
                  <div className="min-w-0">
                    <h2 className="font-title text-title-lg text-main truncate">
                      {isAuthenticated && user ? `${user.name}'s Terrace` : 'Menu'}
                    </h2>
                    {isAuthenticated && user && (
                      <p className="font-body text-[12px] text-text-muted truncate">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.nav.menuCloseAria}
                  className="w-9 h-9 rounded-full bg-raised border border-line text-main inline-flex items-center justify-center shrink-0 hover:border-selected-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
                >
                  <MaterialIcon name="close" size={18} weight={600} />
                </button>
              </header>

              {/* 3 Main Navigation Items: Planner, Learn, Saved */}
              <section className="flex flex-col gap-2">
                {onOpenGarden && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGarden();
                    }}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-raised border border-border text-text-primary font-label text-[14px] flex items-center justify-between gap-2 hover:border-selected-border transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MaterialIcon name="potted_plant" size={18} className="text-primary" />
                      <span>My Garden</span>
                    </span>
                    {!isAuthenticated && (
                      <MaterialIcon name="lock" size={15} className="text-text-muted" />
                    )}
                  </button>
                )}

                {onOpenPlanner && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPlanner();
                    }}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-raised border border-border text-text-primary font-label text-[14px] flex items-center justify-between gap-2 hover:border-selected-border transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MaterialIcon name="calculate" size={18} className="text-primary" />
                      <span>Planner</span>
                    </span>
                    {!isAuthenticated && (
                      <MaterialIcon name="lock" size={15} className="text-text-muted" />
                    )}
                  </button>
                )}

                {(onOpenBasics || onOpenChecklist || onOpenCare || onOpenExamples) && (
                  <div className="pt-2 border-t border-border flex flex-col gap-2">
                    <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                      Learn
                    </span>
                    {onOpenBasics && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenBasics();
                        }}
                        className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-raised border border-border text-text-primary font-label text-[14px] flex items-center justify-between gap-2 hover:border-selected-border transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          <MaterialIcon name="menu_book" size={18} className="text-secondary" />
                          <span>{t.nav.basics}</span>
                        </span>
                      </button>
                    )}
                    {onOpenChecklist && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenChecklist();
                        }}
                        className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-raised border border-border text-text-primary font-label text-[14px] flex items-center justify-between gap-2 hover:border-selected-border transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          <MaterialIcon name="checklist" size={18} className="text-secondary" />
                          <span>Setup Checklist</span>
                        </span>
                        {!isAuthenticated && (
                          <MaterialIcon name="lock" size={15} className="text-text-muted" />
                        )}
                      </button>
                    )}
                    {onOpenCare && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenCare();
                        }}
                        className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-raised border border-border text-text-primary font-label text-[14px] flex items-center justify-between gap-2 hover:border-selected-border transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          <MaterialIcon name="healing" size={18} className="text-secondary" />
                          <span>Care &amp; Fix</span>
                        </span>
                      </button>
                    )}
                    {onOpenExamples && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenExamples();
                        }}
                        className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-raised border border-border text-text-primary font-label text-[14px] flex items-center justify-between gap-2 hover:border-selected-border transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          <MaterialIcon name="fact_check" size={18} className="text-secondary" />
                          <span>Real setups</span>
                        </span>
                      </button>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSaved();
                    }}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-raised border border-border text-text-primary font-label text-[14px] flex items-center justify-between gap-2 hover:border-selected-border transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MaterialIcon name="bookmark" size={18} filled className="text-secondary" />
                      <span>Saved</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[12px] bg-savings-bg text-savings-text tabular-nums">
                      {savedCount}
                    </span>
                  </button>
                </div>
              </section>

              {/* Appearance / Theme & Currency Switcher */}
              <section className="flex flex-col gap-2">
                <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
                  {t.nav.menuThemeHeading}
                </span>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-raised border border-line p-3">
                  <span className="font-body text-[14px] text-main">{t.nav.themeGroupLabel}</span>
                  <ThemeSwitcher />
                </div>
                <div className="flex flex-col gap-2 rounded-xl bg-raised border border-line p-3">
                  <span className="font-body text-[14px] text-main">Currency</span>
                  <div
                    role="radiogroup"
                    aria-label="Display currency"
                    className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-surface border border-line"
                  >
                    {CURRENCY_ORDER.map((code) => {
                      const cfg = CURRENCY_CONFIGS[code];
                      const active = currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setCurrency(code)}
                          className={`min-h-[32px] px-1.5 py-1 rounded-md font-mono text-[11px] font-semibold transition-colors ${
                            active
                              ? 'bg-primary text-on-primary shadow-sm'
                              : 'text-text-muted hover:text-main'
                          }`}
                        >
                          {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>

            {/* Bottom Footer: Sign Out / Sign In */}
            <footer className="pt-3 border-t border-line flex flex-col gap-2">
              {isAuthenticated && user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-[14px] inline-flex items-center justify-center gap-2 hover:bg-raised transition-colors"
                >
                  <MaterialIcon name="logout" size={16} />
                  <span>{t.nav.signOut}</span>
                </button>
              ) : (
                <>
                  <p className="font-body text-[12px] text-text-muted text-center">
                    {t.nav.menuGuestSubtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLogin();
                    }}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-[14px] inline-flex items-center justify-center gap-2 hover:bg-btn-primary-hover transition-colors"
                  >
                    <span>{t.nav.signIn}</span>
                  </button>
                </>
              )}
            </footer>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
