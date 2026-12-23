import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { BrandLogoMark } from './BrandMark';
import { MaterialIcon } from './MaterialIcon';
import { NavMenuDrawer } from './NavMenuDrawer';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const { isAuthenticated, user } = useAuth();
  const { savedCount } = usePlanner();
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);

  const isLanding = location.pathname === '/';
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest > 40);
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsScrolled(false);
  }, [location.pathname]);

  const isFloatingHeroNav = isLanding && !isScrolled;
  const isInPlanner =
    location.pathname === '/examples' ||
    location.pathname === '/planner' ||
    location.pathname === '/plan';

  const firstName =
    isAuthenticated && user
      ? user.name.trim().split(/\s+/)[0] || user.name
      : t.nav.signIn;

  return (
    <div className="min-h-[100dvh] w-full bg-page flex flex-col">
      {/* Unified Top Navbar: Floating warm-sand pill at top of '/', docking cleanly on scroll & inner pages */}
      <header
        className={`no-print z-40 transition-all duration-300 ${
          isLanding ? 'fixed top-0 inset-x-0' : 'sticky top-0 w-full'
        } ${isFloatingHeroNav ? 'px-4 sm:px-6 pt-3 sm:pt-4' : 'px-0 pt-0'}`}
      >
        <div
          className={`mx-auto transition-all duration-300 bg-surface text-main ${
            isFloatingHeroNav
              ? 'max-w-6xl rounded-full border border-line shadow-xl'
              : 'w-full border-b border-line shadow-sm'
          }`}
        >
          <div
            className={`mx-auto flex items-center justify-between gap-3 transition-all duration-300 ${
              isFloatingHeroNav
                ? 'px-4 sm:px-5 h-14'
                : 'max-w-7xl px-5 lg:px-8 h-14 lg:h-16'
            }`}
          >
            {/* Left: Brand */}
            <button
              type="button"
              onClick={() => {
                if (isLanding) {
                  window.scrollTo({
                    top: 0,
                    behavior: shouldReduceMotion ? 'auto' : 'smooth',
                  });
                } else {
                  navigate('/');
                }
              }}
              className="flex items-center gap-2.5 text-left rounded-full py-1 pr-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            >
              <BrandLogoMark size="sm" />
              <span className="font-headline text-[17px] lg:text-[19px] font-bold tracking-tight text-main">
                {t.appName}
              </span>
            </button>

            {/* Right: Account + Primary Action CTA + Menu Drawer */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(isAuthenticated ? '/saved' : '/login')}
                className="min-h-[36px] px-2.5 py-1 rounded-full font-label text-[13px] text-main hover:bg-raised/60 inline-flex items-center gap-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
              >
                <MaterialIcon
                  name="account_circle"
                  size={18}
                  filled={isAuthenticated}
                  className={isAuthenticated ? 'text-secondary' : 'text-text-muted'}
                />
                <span className="hidden sm:inline">{firstName}</span>
                {savedCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[11px] font-mono bg-savings-bg text-savings-text tabular-nums">
                    {savedCount}
                  </span>
                )}
              </button>

              {!isLanding && !isInPlanner && (
                <button
                  type="button"
                  onClick={() => navigate('/examples')}
                  className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-full font-label text-[13px] font-semibold bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
                >
                  <span>Start Planning</span>
                  <MaterialIcon name="arrow_forward" size={14} weight={600} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t.nav.menuOpenAria}
                aria-expanded={menuOpen}
                className="min-h-[36px] px-2.5 h-9 rounded-full inline-flex items-center justify-center gap-1.5 font-label text-[13px] text-main hover:bg-raised/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
              >
                <MaterialIcon name="menu" size={20} weight={600} />
                <span className="hidden sm:inline">Menu</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <NavMenuDrawer
        isOpen={menuOpen}
        savedCount={savedCount}
        onClose={() => setMenuOpen(false)}
        onOpenPlanner={() => navigate('/examples')}
        onOpenGarden={() => navigate('/garden')}
        onOpenSaved={() => navigate('/saved')}
        onOpenLogin={() => navigate('/login')}
        onOpenBasics={() => navigate('/basics')}
        onOpenChecklist={() => navigate('/checklist')}
        onOpenCare={() => navigate('/care')}
        onOpenExamples={() => navigate('/examples')}
      />

      <div data-overlap-page className="flex-1 w-full">
        {children}
      </div>
    </div>
  );
}
