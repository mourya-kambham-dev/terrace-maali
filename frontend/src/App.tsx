import { useState } from 'react';
import { LangProvider } from './context/LangContext';
import { DEFAULT_SELECTED_PLANTS } from './data/plants';
import { LoginPage } from './pages/LoginPage';
import { PlanResult } from './pages/PlanResult';
import { PlantPicker } from './pages/PlantPicker';
import { SetupPage } from './pages/SetupPage';
import { AppPage, BudgetTier, PlantId, StartMode } from './types/garden';

function AppContent() {
  const [page, setPage] = useState<AppPage>('login');
  const [startMode, setStartMode] = useState<StartMode>('scratch');
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('starter');
  const [selectedPlants, setSelectedPlants] = useState<Record<PlantId, number>>(
    DEFAULT_SELECTED_PLANTS
  );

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
      {page === 'login' && <LoginPage onContinue={() => setPage('setup')} />}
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
          selectedPlants={selectedPlants}
          onBack={() => setPage('picker')}
          onEdit={() => setPage('setup')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AppContent />
    </LangProvider>
  );
}

