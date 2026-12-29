import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { CityId } from '../types/garden';
import { BrandLogoMark } from './BrandMark';
import { MaterialIcon } from './MaterialIcon';
import { NavMenuDrawer } from './NavMenuDrawer';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const { isAuthenticated, user } = useAuth();
  const {
    savedCount,
    city,
    cities,
    season,
    locationContext,
    isDetectingLocation,
    selectCityWithSeason,
    detectLocation,
  } = usePlanner();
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
              className="flex items-center gap-2 text-left rounded-full py-1 pr-1 sm:pr-2 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            >
              <BrandLogoMark size="sm" />
              <span className="font-headline text-[16px] sm:text-[17px] lg:text-[19px] font-bold tracking-tight text-main whitespace-nowrap">
                {t.appName}
              </span>
            </button>

            {/* Right: Location + Account + Menu Drawer */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div
                title={locationContext?.season_reason ?? `${season} growing season`}
                className="inline-flex items-center h-9 rounded-full bg-raised/70 border border-line pl-2.5 pr-1.5 gap-1"
              >
                <MaterialIcon name="location_on" size={15} className="text-primary shrink-0" />
                <select
                  aria-label="Choose city location"
                  value={city}
                  onChange={(e) => selectCityWithSeason(e.target.value as CityId)}
                  className="bg-transparent font-label text-[12px] sm:text-[12.5px] font-medium text-main focus:outline-none cursor-pointer max-w-[74px] sm:max-w-none truncate"
                >
                  {(cities.length > 0
                    ? cities
                    : [
                        { id: 'bengaluru', name: 'Bengaluru' },
                        { id: 'delhi', name: 'Delhi NCR' },
                        { id: 'mumbai', name: 'Mumbai' },
                        { id: 'chennai', name: 'Chennai' },
                        { id: 'hyderabad', name: 'Hyderabad' },
                        { id: 'pune', name: 'Pune' },
                        { id: 'kolkata', name: 'Kolkata' },
                      ]
                  ).map((c) => (
                    <option key={c.id} value={c.id} className="bg-surface text-main">
                      {c.name}
                    </option>
                  ))}
                </select>
                <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-label text-[11px] font-semibold capitalize">
                  {season}
                  {locationContext?.typical_temp_c ? ` · ${locationContext.typical_temp_c}` : ''}
                </span>
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={isDetectingLocation}
                  title="Detect nearest city from browser location"
                  aria-label="Detect my location"
                  className="w-6 h-6 rounded-full inline-flex items-center justify-center text-text-muted hover:text-primary hover:bg-bg/80 transition-colors disabled:opacity-50"
                >
                  <MaterialIcon
                    name={isDetectingLocation ? 'progress_activity' : 'my_location'}
                    size={14}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate(isAuthenticated ? '/saved' : '/login')}
                aria-label={
                  isAuthenticated
                    ? `${firstName} account and saved plans`
                    : 'Sign in or view saved plans'
                }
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
        onOpenPlanner={() => navigate('/planner')}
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
