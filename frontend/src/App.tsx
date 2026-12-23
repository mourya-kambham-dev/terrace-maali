import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { domAnimation, LazyMotion } from 'framer-motion';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { MemberGateCard } from './components/MemberGateCard';
import { PageHeroHeader } from './components/PageHeroHeader';
import { TerraceGridPlanner } from './components/TerraceGridPlanner';
import { PAGE_HERO_IMAGES } from './data/plantPhotos';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { LangProvider } from './context/LangContext';
import { PlannerProvider, usePlanner } from './context/PlannerContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/motion';
import { BasicsDeck } from './pages/BasicsDeck';
import { CarePage } from './pages/CarePage';
import { ChecklistPage } from './pages/ChecklistPage';
import { DesktopWorkbench } from './pages/DesktopWorkbench';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MyGardenPage } from './pages/MyGardenPage';
import { SavedPlansPage } from './pages/SavedPlansPage';
import { WorkedExamplesPage } from './pages/WorkedExamplesPage';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-client-id.apps.googleusercontent.com';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    finished: Promise<void>;
  };
};

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const prevPathRef = useRef(location.pathname);
  const isDesktop = useIsDesktop();
  const { isAuthenticated } = useAuth();
  const [postLoginPath, setPostLoginPath] = useState<string | null>(null);
  const {
    openSavedPlan,
    applyWorkedExample,
    refreshSavedCount,
    returnToSave,
    setReturnToSave,
    setAutoSaveOnMount,
  } = usePlanner();

  useEffect(() => {
    const prevPath = prevPathRef.current;
    if (location.pathname === prevPath) {
      setDisplayLocation(location);
      return;
    }
    prevPathRef.current = location.pathname;

    const isLandingRoute = location.pathname === '/';
    const doc = document as DocumentWithViewTransition;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (
      !isLandingRoute ||
      prefersReduced ||
      typeof doc.startViewTransition !== 'function' ||
      document.documentElement.dataset.themeVt === 'active'
    ) {
      setDisplayLocation(location);
      return;
    }

    const root = document.documentElement;
    root.dataset.overlapTransition = 'true';
    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setDisplayLocation(location);
      });
    });

    const cleanup = () => {
      delete root.dataset.overlapTransition;
    };
    transition.finished.then(cleanup, cleanup);
  }, [location]);

  const requireMember = (featureName: string, targetPath: string, element: ReactNode) => {
    if (isAuthenticated) return element;
    return (
      <div className="min-h-[80dvh] flex items-center justify-center bg-bg">
        <MemberGateCard
          featureName={featureName}
          onSignIn={() => {
            setPostLoginPath(targetPath);
            navigate('/login');
          }}
          onBackToPlanner={() => navigate('/examples')}
        />
      </div>
    );
  };

  const renderDesktopWorkbench = () => (
    <DesktopWorkbench
      onRequireAuth={() => {
        setReturnToSave(true);
        navigate('/login');
      }}
      onOpenSavedPlans={() => navigate('/saved')}
      onEditTerrace={() => navigate('/examples')}
    />
  );

  return (
    <AppShell>
      <Routes location={displayLocation}>
        <Route
          path="/"
          element={
            <LandingPage
              onOpenPlanner={() => navigate('/examples')}
              onBrowseBasics={() => navigate('/basics')}
              onOpenCare={() => navigate('/care')}
              onOpenExamples={() => navigate('/examples')}
              onOpenGrid={() => navigate('/grid')}
              onOpenGarden={() => navigate('/garden')}
              onOpenChecklist={() => navigate('/checklist')}
            />
          }
        />

        <Route
          path="/planner"
          element={requireMember('Terrace Planner', '/planner', renderDesktopWorkbench())}
        />

        <Route
          path="/setup"
          element={<Navigate to="/examples" replace />}
        />

        <Route
          path="/plants"
          element={<Navigate to="/examples" replace />}
        />

        <Route
          path="/plan"
          element={requireMember('Terrace Planner', '/plan', renderDesktopWorkbench())}
        />

        <Route
          path="/care"
          element={
            <CarePage
              onOpenPlanner={() => navigate('/examples')}
              onOpenBasics={() => navigate('/basics')}
            />
          }
        />

        <Route
          path="/examples"
          element={
            <WorkedExamplesPage
              onBack={() => navigate('/')}
              onOpenPlanner={() => navigate(isDesktop ? '/planner' : '/plan')}
              onLoadExample={(example) => {
                applyWorkedExample(example);
                navigate(isDesktop ? '/planner' : '/plan');
              }}
            />
          }
        />

        <Route
          path="/basics"
          element={<BasicsDeck />}
        />
        <Route
          path="/checklist"
          element={requireMember(
            'Day 1–30 Setup Checklist',
            '/checklist',
            <ChecklistPage onOpenPlanner={() => navigate('/examples')} />
          )}
        />

        <Route
          path="/login"
          element={
            <LoginPage
              promptSavePlan={returnToSave}
              onContinue={() => {
                if (returnToSave) {
                  setReturnToSave(false);
                  setAutoSaveOnMount(true);
                  navigate(isDesktop ? '/planner' : '/plan');
                } else if (postLoginPath) {
                  const dest = postLoginPath;
                  setPostLoginPath(null);
                  navigate(dest);
                } else {
                  navigate('/garden');
                }
              }}
              onSkipGuest={() => {
                setReturnToSave(false);
                setPostLoginPath(null);
                navigate('/examples');
              }}
            />
          }
        />

        <Route
          path="/saved"
          element={requireMember(
            'Saved Plans',
            '/saved',
            <SavedPlansPage
              onBack={() => navigate(isDesktop ? '/planner' : '/')}
              onStartNew={() => navigate('/examples')}
              onOpenPlan={(record) => {
                openSavedPlan(record);
                navigate(isDesktop ? '/planner' : '/plan');
              }}
              onPlansChanged={refreshSavedCount}
            />
          )}
        />

        <Route
          path="/garden"
          element={requireMember(
            'My Garden Tracker',
            '/garden',
            <MyGardenPage
              onRequireAuth={() => navigate('/login')}
              onOpenPlanner={() => navigate(isDesktop ? '/planner' : '/examples')}
            />
          )}
        />

        <Route
          path="/grid"
          element={requireMember(
            'Sun-Path Terrace Floorplan',
            '/grid',
            <div className="step-enter w-full bg-bg min-h-[100dvh] flex flex-col">
              <PageHeroHeader
                compact
                title="Sun-Path Terrace Floorplan"
                subtitle="Auto-arranged grow bags for sunlight, drain clearance, and slab load."
                imageUrl={PAGE_HERO_IMAGES.planner}
                imageAlt="Sunlit terrace garden grow bags"
              />
              <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
                <TerraceGridPlanner />
              </div>
            </div>
          )}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <LazyMotion features={domAnimation}>
          <ThemeProvider>
            <CurrencyProvider>
              <AuthProvider>
                <LangProvider>
                  <PlannerProvider>
                    <ToastProvider>
                      <BrowserRouter>
                        <AppRoutes />
                      </BrowserRouter>
                    </ToastProvider>
                  </PlannerProvider>
                </LangProvider>
              </AuthProvider>
            </CurrencyProvider>
          </ThemeProvider>
        </LazyMotion>
      </GoogleOAuthProvider>
    </QueryClientProvider>
  );
}
