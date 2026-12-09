import { BookOpen, BookmarkSimple, Compass, SignOut, UserCircle } from '@phosphor-icons/react';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { BrandLogoMark } from './BrandMark';

export function AppShell({
  savedCount = 0,
  children,
}: {
  savedCount?: number;
  children: React.ReactNode;
}) {
  const { t } = useLang();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isPlanner =
    location.pathname === '/' ||
    location.pathname === '/setup' ||
    location.pathname === '/plants' ||
    location.pathname === '/plan';
  const isBasics = location.pathname === '/basics';
  const isSaved = location.pathname === '/saved';

  return (
    <div className="min-h-[100dvh] w-full bg-bg flex flex-col">
      <header className="no-print sticky top-0 z-30 w-full bg-bg/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <BrandLogoMark size="sm" />
            <span className="font-headline text-title-lg text-text-primary">
              {t.appName}
            </span>
          </button>

          <nav aria-label="Main navigation" className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className={`min-h-[38px] px-3 py-1.5 rounded-full font-label text-[14px] inline-flex items-center gap-1.5 transition-colors ${
                isPlanner
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface text-text-primary border border-border hover:border-primary'
              }`}
            >
              <Compass size={16} weight="duotone" aria-hidden="true" />
              <span>{t.nav.planner}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/basics')}
              className={`min-h-[38px] px-3 py-1.5 rounded-full font-label text-[14px] inline-flex items-center gap-1.5 transition-colors ${
                isBasics
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface text-text-primary border border-border hover:border-primary'
              }`}
            >
              <BookOpen size={16} weight="duotone" aria-hidden="true" />
              <span className="hidden sm:inline">{t.nav.basics}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/saved')}
              className={`min-h-[38px] px-3 py-1.5 rounded-full font-label text-[14px] inline-flex items-center gap-1.5 transition-colors ${
                isSaved
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface text-text-primary border border-border hover:border-primary'
              }`}
            >
              <BookmarkSimple size={16} weight="duotone" aria-hidden="true" />
              <span>{t.nav.saved}</span>
              {savedCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[12px] tabular-nums ${
                    isSaved
                      ? 'bg-surface-elevated text-primary'
                      : 'bg-savings-bg text-savings-text'
                  }`}
                >
                  {savedCount}
                </span>
              )}
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-border font-label text-[13px] text-text-primary">
                  <UserCircle size={16} weight="duotone" color="#006CA8" aria-hidden="true" />
                  <span>{user.name}</span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  aria-label={t.nav.signOut}
                  title={t.nav.signOut}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-full border border-border bg-surface-elevated text-text-muted hover:text-primary transition-colors inline-flex items-center gap-1 font-label text-[13px]"
                >
                  <SignOut size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">{t.nav.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="min-h-[38px] px-3 py-1.5 rounded-full border border-border bg-surface-elevated text-accent font-label text-[14px] inline-flex items-center gap-1.5 transition-colors hover:bg-accent-95"
              >
                <UserCircle size={17} weight="duotone" aria-hidden="true" />
                <span>{t.nav.signIn}</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      <div className="flex-1 w-full">{children}</div>
    </div>
  );
}
