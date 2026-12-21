import { m, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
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
  const [vh, setVh] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 800
  );
  const [isNavDocked, setIsNavDocked] = useState(false);

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { scrollY } = useScroll();
  const dockStart = Math.round(vh * 0.35);
  const dockEnd = Math.round(vh * 0.72);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (!isLanding) return;
    setIsNavDocked(latest >= dockStart);
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (!isLanding) {
      setIsNavDocked(true);
    } else {
      setIsNavDocked(scrollY.get() >= dockStart);
    }
  }, [isLanding, dockStart, scrollY]);

  const navOpacity = useTransform(scrollY, [dockStart, dockEnd], [0, 1]);
  const navY = useTransform(scrollY, [dockStart, dockEnd], [-8, 0]);
  const floatingMenuOpacity = useTransform(scrollY, [dockStart * 0.75, dockStart + 50], [1, 0]);

  const navContent = (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 h-14 lg:h-16 flex items-center justify-between gap-3">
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
        className="flex items-center gap-2.5 text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
      >
        <BrandLogoMark size="sm" />
        <span className="font-headline text-[18px] lg:text-[20px] font-bold tracking-tight text-main">
          {t.appName}
        </span>
      </button>

      {/* Right: Account Pill (First Name) + Separate Menu Button */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(isAuthenticated ? '/saved' : '/login')}
          className="min-h-[38px] px-3 py-1.5 rounded-full bg-raised border border-border text-text-primary font-label text-[13px] inline-flex items-center gap-2 hover:border-selected-border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
        >
          <MaterialIcon
            name="account_circle"
            size={18}
            filled={isAuthenticated}
            className={isAuthenticated ? 'text-secondary' : 'text-text-muted'}
          />
          <span>
            {isAuthenticated && user
              ? user.name.trim().split(/\s+/)[0] || user.name
              : t.nav.signIn}
          </span>
          {savedCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-savings-bg text-savings-text tabular-nums">
              {savedCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={t.nav.menuOpenAria}
          aria-expanded={menuOpen}
          className="w-9 h-9 rounded-full bg-raised border border-border text-text-primary inline-flex items-center justify-center hover:border-selected-border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
        >
          <MaterialIcon name="menu" size={18} weight={600} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] w-full bg-page flex flex-col">
      {/* Floating Menu Lines Trigger (Landing page initial top state before scroll docks navbar) */}
      {isLanding && (
        <m.button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={t.nav.menuOpenAria}
          aria-expanded={menuOpen}
          style={shouldReduceMotion ? undefined : { opacity: floatingMenuOpacity }}
          className={`no-print fixed top-4 right-4 lg:top-5 lg:right-6 z-40 w-11 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white inline-flex items-center justify-center shadow-lg hover:bg-black/65 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
            isNavDocked ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <MaterialIcon name="menu" size={20} weight={600} />
        </m.button>
      )}

      {/* Docked Sticky/Fixed Navbar */}
      {isLanding ? (
        <m.header
          key="landing-navbar"
          style={shouldReduceMotion ? undefined : { opacity: navOpacity, y: navY }}
          className={`no-print z-30 w-full bg-surface text-main border-b border-line fixed top-0 inset-x-0 ${
            isNavDocked ? 'pointer-events-auto' : 'pointer-events-none'
          } ${shouldReduceMotion && !isNavDocked ? 'opacity-0' : ''}`}
        >
          {navContent}
        </m.header>
      ) : (
        <header
          key="app-navbar"
          className="no-print sticky top-0 z-30 w-full bg-surface text-main border-b border-line"
        >
          {navContent}
        </header>
      )}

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

      <div className="flex-1 w-full">{children}</div>
    </div>
  );
}
