import {
  ArrowLeft,
  BookmarkSimple,
  SignOut,
  UserCircle,
} from '@phosphor-icons/react';
import { m } from 'framer-motion';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { BrandLogoMark } from './BrandMark';
import { ThemeSwitcher } from './ThemeSwitcher';

const MOBILE_BACK_ROUTES = new Map<string, string>([
  ['/plants', '/setup'],
  ['/plan', '/plants'],
  ['/setup', '/'],
  ['/planner', '/'],
  ['/basics', '/'],
  ['/checklist', '/'],
  ['/saved', '/'],
  ['/login', '/'],
]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const { isAuthenticated, user, logout } = useAuth();
  const { savedCount } = usePlanner();
  const navigate = useNavigate();
  const location = useLocation();

  const path = location.pathname;
  const isPlanner =
    path === '/planner' || path === '/setup' || path === '/plants' || path === '/plan';
  const isBasics = path === '/basics';
  const isChecklist = path === '/checklist';
  const isSaved = path === '/saved';

  const desktopNavItems = [
    { id: 'planner', label: t.nav.planner, path: '/planner', active: isPlanner },
    { id: 'basics', label: t.nav.basics, path: '/basics', active: isBasics },
    { id: 'checklist', label: t.nav.checklist, path: '/checklist', active: isChecklist },
  ] as const;

  const mobileBackTarget = MOBILE_BACK_ROUTES.get(path) ?? null;

  const mobileContextMap: Record<string, string> = {
    '/setup': t.nav.stepSetup,
    '/planner': t.nav.stepSetup,
    '/plants': t.nav.stepPlants,
    '/plan': t.nav.stepPlan,
    '/basics': t.nav.stepBasics,
    '/checklist': t.nav.stepChecklist,
    '/saved': t.nav.stepSaved,
  };
  const mobileContextLabel = mobileContextMap[path] ?? null;

  return (
    <div className="min-h-[100dvh] w-full bg-bg flex flex-col">
      {/* Desktop Top Navbar (>= 1024px) */}
      <header className="no-print hidden lg:block sticky top-0 z-30 w-full bg-surface-elevated/95 backdrop-blur-sm text-text-primary border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
          >
            <BrandLogoMark size="sm" />
            <span className="font-headline text-[20px] font-bold tracking-tight text-text-primary">
              {t.appName}
            </span>
          </button>

          <nav
            aria-label="Main navigation"
            className="flex items-center gap-1 p-1 rounded-full bg-surface border border-border"
          >
            {desktopNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                aria-current={item.active ? 'page' : undefined}
                className={`relative px-4 py-1.5 rounded-full font-label text-[14px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary ${
                  item.active
                    ? 'text-white'
                    : 'text-text-primary hover:text-primary'
                }`}
              >
                {item.active && (
                  <m.span
                    layoutId="desktopNavActivePill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />

            {savedCount > 0 && (
              <button
                type="button"
                onClick={() => navigate('/saved')}
                className={`min-h-[38px] px-3 py-1.5 rounded-full font-label text-[13px] inline-flex items-center gap-1.5 border transition-colors ${
                  isSaved
                    ? 'bg-primary text-white border-primary'
                    : 'bg-surface text-text-primary border-border hover:border-primary'
                }`}
              >
                <BookmarkSimple size={15} weight="duotone" aria-hidden="true" />
                <span>{t.nav.saved}</span>
                <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-savings-bg text-savings-text tabular-nums">
                  {savedCount}
                </span>
              </button>
            )}

            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-border font-label text-[13px] text-text-primary">
                  <UserCircle size={17} weight="duotone" className="text-secondary" aria-hidden="true" />
                  <span>{user.name}</span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  aria-label={t.nav.signOut}
                  title={t.nav.signOut}
                  className="min-h-[38px] px-3 py-1.5 rounded-full border border-border bg-surface text-text-muted hover:text-primary transition-colors inline-flex items-center gap-1 font-label text-[13px]"
                >
                  <SignOut size={15} aria-hidden="true" />
                  <span>{t.nav.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full border-[1.5px] border-btn-secondary-border bg-btn-secondary-bg text-btn-secondary-text font-label text-[14px] inline-flex items-center gap-1.5 transition-colors hover:bg-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
              >
                <UserCircle size={17} weight="duotone" aria-hidden="true" />
                <span>{t.nav.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Top Header (< 1024px) */}
      <header className="no-print flex lg:hidden sticky top-0 z-30 w-full bg-surface-elevated/95 backdrop-blur-sm text-text-primary border-b border-border">
        <div className="w-full px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {mobileBackTarget ? (
              <button
                type="button"
                onClick={() => navigate(mobileBackTarget)}
                aria-label={t.nav.back}
                className="w-9 h-9 -ml-1.5 rounded-full inline-flex items-center justify-center text-text-primary hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
              >
                <ArrowLeft size={20} weight="bold" aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary min-w-0"
            >
              <BrandLogoMark size="sm" />
              <span className="font-headline text-[17px] font-bold text-text-primary truncate">
                {t.appName}
              </span>
            </button>
            {mobileContextLabel && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-surface border border-border font-label text-[11px] text-text-muted whitespace-nowrap tabular-nums">
                {mobileContextLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <ThemeSwitcher compact />

            {savedCount > 0 && (
              <button
                type="button"
                onClick={() => navigate('/saved')}
                aria-label={t.nav.saved}
                className="min-h-[34px] px-2.5 py-1 rounded-full bg-surface border border-border font-label text-[12px] text-text-primary inline-flex items-center gap-1 tabular-nums"
              >
                <BookmarkSimple size={14} weight="duotone" aria-hidden="true" />
                <span>{savedCount}</span>
              </button>
            )}

            {isAuthenticated && user ? (
              <button
                type="button"
                onClick={logout}
                aria-label={t.nav.signOut}
                className="min-h-[34px] px-2.5 py-1 rounded-full border border-border bg-surface text-text-primary font-label text-[12px] inline-flex items-center gap-1"
              >
                <UserCircle size={15} weight="duotone" className="text-secondary" aria-hidden="true" />
                <span className="max-w-[80px] truncate">{user.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="min-h-[34px] px-3 py-1 rounded-full text-secondary font-label text-[13px] inline-flex items-center gap-1 hover:bg-surface"
              >
                <span>{t.nav.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 w-full">{children}</div>
    </div>
  );
}
