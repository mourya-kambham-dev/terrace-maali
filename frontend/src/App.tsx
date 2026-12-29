import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { domAnimation, LazyMotion } from 'framer-motion';
import { lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { MemberGateCard } from './components/MemberGateCard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { LangProvider } from './context/LangContext';
import { PlannerProvider, usePlanner } from './context/PlannerContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/motion';
import { LandingPage } from './pages/LandingPage';

const BasicsDeck = lazy(() => import('./pages/BasicsDeck').then((m) => ({ default: m.BasicsDeck })));
const CarePage = lazy(() => import('./pages/CarePage').then((m) => ({ default: m.CarePage })));
const ChecklistPage = lazy(() => import('./pages/ChecklistPage').then((m) => ({ default: m.ChecklistPage })));
const DesktopWorkbench = lazy(() => import('./pages/DesktopWorkbench').then((m) => ({ default: m.DesktopWorkbench })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const MyGardenPage = lazy(() => import('./pages/MyGardenPage').then((m) => ({ default: m.MyGardenPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const SavedPlansPage = lazy(() => import('./pages/SavedPlansPage').then((m) => ({ default: m.SavedPlansPage })));
const WorkedExamplesPage = lazy(() => import('./pages/WorkedExamplesPage').then((m) => ({ default: m.WorkedExamplesPage })));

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
      <Suspense
        fallback={
          <div className="min-h-[60dvh] flex items-center justify-center bg-bg text-text-muted font-label text-[13px]">
            Loading…
          </div>
        }
      >
        <Routes location={displayLocation}>
        <Route
          path="/"
          element={
            <LandingPage
              onOpenPlanner={() => navigate('/planner')}
              onBrowseBasics={() => navigate('/basics')}
              onOpenCare={() => navigate('/care')}
              onOpenExamples={() => navigate('/examples')}
              onOpenGrid={() => navigate('/planner')}
              onOpenGarden={() => navigate('/garden')}
              onOpenChecklist={() => navigate('/checklist')}
            />
          }
        />

        <Route
          path="/planner"
          element={renderDesktopWorkbench()}
        />

        <Route
          path="/setup"
          element={<Navigate to="/planner" replace />}
        />

        <Route
          path="/plants"
          element={<Navigate to="/planner" replace />}
        />

        <Route
          path="/plan"
          element={renderDesktopWorkbench()}
        />

        <Route
          path="/care"
          element={
            <CarePage
              onOpenPlanner={() => navigate('/planner')}
              onOpenBasics={() => navigate('/basics')}
            />
          }
        />

        <Route
          path="/examples"
          element={
            <WorkedExamplesPage
              onBack={() => navigate('/')}
              onOpenPlanner={() => navigate('/planner')}
              onLoadExample={(example) => {
                applyWorkedExample(example);
                navigate('/planner');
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
            <ChecklistPage onOpenPlanner={() => navigate('/planner')} />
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
                  navigate('/planner');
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
              onBack={() => navigate('/planner')}
              onStartNew={() => navigate('/planner')}
              onOpenPlan={(record) => {
                openSavedPlan(record);
                navigate('/planner');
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
              onOpenPlanner={() => navigate('/planner')}
            />
          )}
        />

        <Route
          path="/grid"
          element={<Navigate to="/planner" replace />}
        />

        <Route path="/privacy" element={<LegalPage doc="privacy" />} />
        <Route path="/terms" element={<LegalPage doc="terms" />} />

        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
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
