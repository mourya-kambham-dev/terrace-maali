import { GoogleOAuthProvider } from '@react-oauth/google';
import { domAnimation, LazyMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { PageHeroHeader } from './components/PageHeroHeader';
import { TerraceGridPlanner } from './components/TerraceGridPlanner';
import { PAGE_HERO_IMAGES } from './data/plantPhotos';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { LangProvider } from './context/LangContext';
import { PlannerProvider, usePlanner } from './context/PlannerContext';
import { ThemeProvider } from './context/ThemeContext';
import { BasicsDeck } from './pages/BasicsDeck';
import { CarePage } from './pages/CarePage';
import { ChecklistPage } from './pages/ChecklistPage';
import { DesktopWorkbench } from './pages/DesktopWorkbench';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SavedPlansPage } from './pages/SavedPlansPage';
import { WorkedExamplesPage } from './pages/WorkedExamplesPage';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-client-id.apps.googleusercontent.com';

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

function AppRoutes() {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const { isAuthenticated: _isAuthenticated } = useAuth();
  const {
    openSavedPlan,
    applyWorkedExample,
    refreshSavedCount,
    returnToSave,
    setReturnToSave,
    setAutoSaveOnMount,
  } = usePlanner();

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
      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              onOpenPlanner={() => navigate('/examples')}
              onBrowseBasics={() => navigate('/basics')}
              onOpenCare={() => navigate('/care')}
              onOpenExamples={() => navigate('/examples')}
            />
          }
        />

        <Route
          path="/planner"
          element={renderDesktopWorkbench()}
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
          element={renderDesktopWorkbench()}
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
          element={<ChecklistPage onOpenPlanner={() => navigate('/examples')} />}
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
                } else {
                  navigate('/examples');
                }
              }}
              onSkipGuest={() => {
                setReturnToSave(false);
                navigate('/examples');
              }}
            />
          }
        />

        <Route
          path="/saved"
          element={
            <SavedPlansPage
              onBack={() => navigate(isDesktop ? '/planner' : '/')}
              onStartNew={() => navigate('/examples')}
              onOpenPlan={(record) => {
                openSavedPlan(record);
                navigate(isDesktop ? '/planner' : '/plan');
              }}
              onPlansChanged={refreshSavedCount}
            />
          }
        />

        <Route
          path="/grid"
          element={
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
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <LazyMotion features={domAnimation}>
        <ThemeProvider>
          <CurrencyProvider>
            <AuthProvider>
              <LangProvider>
                <PlannerProvider>
                  <BrowserRouter>
                    <AppRoutes />
                  </BrowserRouter>
                </PlannerProvider>
              </LangProvider>
            </AuthProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </LazyMotion>
    </GoogleOAuthProvider>
  );
}
