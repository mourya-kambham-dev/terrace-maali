import { GoogleOAuthProvider } from '@react-oauth/google';
import { domAnimation, LazyMotion } from 'framer-motion';
import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { LangProvider } from './context/LangContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { PlanResult } from './pages/PlanResult';
import { PlantPicker } from './pages/PlantPicker';
import { SetupPage } from './pages/SetupPage';
import { AppPage, BudgetTier, PlantId, StartMode, SunlightBand } from './types/garden';

const INITIAL_SELECTED_PLANTS: Record<PlantId, number> = {
  tomato: 1,
  coriander: 1,
  chilli: 1,
};

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-client-id.apps.googleusercontent.com';

function AppContent() {
  const [page, setPage] = useState<AppPage>('landing');
  const [startMode, setStartMode] = useState<StartMode>('scratch');
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('starter');
  const [sunlightBand, setSunlightBand] = useState<SunlightBand>('full');
  const [selectedPlants, setSelectedPlants] = useState<Record<PlantId, number>>(
    INITIAL_SELECTED_PLANTS
  );
  const [returnToResult, setReturnToResult] = useState(false);
  const [autoSaveOnResult, setAutoSaveOnResult] = useState(false);

  const handleTogglePlant = (id: PlantId) => {
    setSelectedPlants((prev) => ({
      ...prev,
      [id]: prev[id] > 0 ? 0 : 1,
    }));
  };

  const handleChangeQuantity = (id: PlantId, delta: number) => {
    setSelectedPlants((prev) => {
      const next = Math.max(1, Math.min(12, (prev[id] || 1) + delta));
      return {
        ...prev,
        [id]: next,
      };
    });
  };

  return (
    <div className="min-h-[100dvh] w-full bg-bg">
      {page === 'landing' && (
        <LandingPage
          onStartPlan={() => setPage('setup')}
          onOpenSignIn={() => {
            setReturnToResult(false);
            setPage('login');
          }}
        />
      )}
      {page === 'login' && (
        <LoginPage
          promptSavePlan={returnToResult}
          onContinue={() => {
            if (returnToResult) {
              setReturnToResult(false);
              setAutoSaveOnResult(true);
              setPage('result');
            } else {
              setPage('setup');
            }
          }}
          onSkipGuest={() => {
            if (returnToResult) {
              setReturnToResult(false);
              setPage('result');
            } else {
              setPage('setup');
            }
          }}
        />
      )}
      {page === 'setup' && (
        <SetupPage
          startMode={startMode}
          budgetTier={budgetTier}
          sunlightBand={sunlightBand}
          onChangeStartMode={setStartMode}
          onChangeBudgetTier={setBudgetTier}
          onChangeSunlightBand={setSunlightBand}
          onNext={() => setPage('picker')}
        />
      )}
      {page === 'picker' && (
        <PlantPicker
          selectedPlants={selectedPlants}
          onTogglePlant={handleTogglePlant}
          onChangeQuantity={handleChangeQuantity}
          onBack={() => setPage('setup')}
          onCalculate={() => setPage('result')}
        />
      )}
      {page === 'result' && (
        <PlanResult
          startMode={startMode}
          budgetTier={budgetTier}
          sunlightBand={sunlightBand}
          selectedPlants={selectedPlants}
          onBack={() => setPage('picker')}
          onEdit={() => setPage('setup')}
          onRequireAuth={() => {
            setReturnToResult(true);
            setPage('login');
          }}
          autoSaveOnMount={autoSaveOnResult}
          onAutoSaveHandled={() => setAutoSaveOnResult(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <LazyMotion features={domAnimation}>
        <AuthProvider>
          <LangProvider>
            <AppContent />
          </LangProvider>
        </AuthProvider>
      </LazyMotion>
    </GoogleOAuthProvider>
  );
}
