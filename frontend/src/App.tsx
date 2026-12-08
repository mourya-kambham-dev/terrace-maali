import { GoogleOAuthProvider } from '@react-oauth/google';
import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { LangProvider } from './context/LangContext';
import { DEFAULT_SELECTED_PLANTS } from './data/plants';
import { LoginPage } from './pages/LoginPage';
import { PlanResult } from './pages/PlanResult';
import { PlantPicker } from './pages/PlantPicker';
import { SetupPage } from './pages/SetupPage';
import { AppPage, BudgetTier, PlantId, StartMode } from './types/garden';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-client-id.apps.googleusercontent.com';

function AppContent() {
  const [page, setPage] = useState<AppPage>('login');
  const [startMode, setStartMode] = useState<StartMode>('scratch');
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('starter');
  const [selectedPlants, setSelectedPlants] = useState<Record<PlantId, number>>(
    DEFAULT_SELECTED_PLANTS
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
          onChangeStartMode={setStartMode}
          onChangeBudgetTier={setBudgetTier}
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
      <AuthProvider>
        <LangProvider>
          <AppContent />
        </LangProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}
