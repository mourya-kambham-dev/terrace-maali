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

  const navLinks = [
    { label: t.nav.planner, path: '/examples' },
    { label: t.nav.basics, path: '/basics' },
    { label: 'My Garden', path: '/garden' },
    { label: t.nav.care, path: '/care' },
  ];

  const navContent = (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-4">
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

      {/* Center: Editorial inline links (Desktop) */}
      <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
        {navLinks.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`relative py-1.5 font-label text-[13.5px] tracking-tight transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text ${
                isActive ? 'text-main font-semibold' : 'text-text-muted hover:text-main'
              }`}
            >
              {item.label}
              {isActive && (
                <m.span
                  layoutId="app-nav-active-rule"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-primary rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Clean editorial account link + Menu trigger */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate(isAuthenticated ? '/saved' : '/login')}
          className="min-h-[36px] px-2.5 py-1 rounded-lg text-main font-label text-[13px] inline-flex items-center gap-1.5 hover:bg-raised/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
        >
          <MaterialIcon
            name="account_circle"
            size={18}
            filled={isAuthenticated}
            className={isAuthenticated ? 'text-secondary' : 'text-text-muted'}
          />
          <span className="hidden sm:inline">
            {isAuthenticated && user
              ? user.name.trim().split(/\s+/)[0] || user.name
              : t.nav.signIn}
          </span>
          {savedCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[11px] font-mono bg-savings-bg text-savings-text tabular-nums">
              {savedCount}
            </span>
          )}
        </button>

        <span aria-hidden="true" className="h-4 w-[1px] bg-line" />

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={t.nav.menuOpenAria}
          aria-expanded={menuOpen}
          className="min-h-[36px] px-2.5 py-1 rounded-lg text-main font-label text-[13px] inline-flex items-center gap-1.5 hover:bg-raised/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-text"
        >
          <MaterialIcon name="menu" size={18} weight={600} />
          <span className="hidden lg:inline text-text-muted">Menu</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] w-full bg-page flex flex-col">
      {/* Floating Top-Right Trigger Group (Landing page initial top state before scroll docks navbar) */}
      {isLanding && (
        <m.div
          style={shouldReduceMotion ? undefined : { opacity: floatingMenuOpacity }}
          className={`no-print fixed top-4 right-4 lg:top-5 lg:right-6 z-40 flex items-center gap-2 ${
            isNavDocked ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate(isAuthenticated ? '/garden' : '/login')}
            className="min-h-[42px] px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white font-label text-[12.5px] inline-flex items-center gap-1.5 shadow-lg hover:bg-black/65 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <MaterialIcon
              name={isAuthenticated ? 'potted_plant' : 'account_circle'}
              size={16}
              filled={isAuthenticated}
              className={isAuthenticated ? 'text-[#FFDC80]' : 'text-white/85'}
            />
            <span>
              {isAuthenticated ? 'My Garden' : t.nav.signIn}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t.nav.menuOpenAria}
            aria-expanded={menuOpen}
            className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white inline-flex items-center justify-center shadow-lg hover:bg-black/65 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <MaterialIcon name="menu" size={20} weight={600} />
          </button>
        </m.div>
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
