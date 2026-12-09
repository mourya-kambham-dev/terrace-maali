import { GoogleOAuthProvider } from '@react-oauth/google';
import { domAnimation, LazyMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AuthProvider } from './context/AuthContext';
import { LangProvider } from './context/LangContext';
import { BasicsDeck } from './pages/BasicsDeck';
import { LoginPage } from './pages/LoginPage';
import { SavedPlansPage } from './pages/SavedPlansPage';
import { WorkspacePage } from './pages/WorkspacePage';
import {
  BudgetTier,
  PlantId,
  SavedPlanRecord,
  StartMode,
  SunlightBand,
} from './types/garden';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-client-id.apps.googleusercontent.com';
const DRAFT_STORAGE_KEY = 'terraceMaali_draft_v1';
const SAVED_PLANS_KEY = 'terraceMaali_saved_plans_v1';

interface DraftState {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  selectedPlants: Record<PlantId, number>;
  potOverrides: Record<PlantId, string>;
}

const DEFAULT_DRAFT: DraftState = {
  startMode: 'scratch',
  budgetTier: 'starter',
  sunlightBand: 'full',
  selectedPlants: { tomato: 1, coriander: 1, chilli: 1 },
  potOverrides: {},
};

function loadDraft(): DraftState {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return DEFAULT_DRAFT;
    const parsed = JSON.parse(raw) as Partial<DraftState>;
    return {
      startMode: parsed.startMode ?? DEFAULT_DRAFT.startMode,
      budgetTier: parsed.budgetTier ?? DEFAULT_DRAFT.budgetTier,
      sunlightBand: parsed.sunlightBand ?? DEFAULT_DRAFT.sunlightBand,
      selectedPlants: parsed.selectedPlants ?? DEFAULT_DRAFT.selectedPlants,
      potOverrides: parsed.potOverrides ?? {},
    };
  } catch {
    return DEFAULT_DRAFT;
  }
}

function readSavedCount(): number {
  try {
    const raw = localStorage.getItem(SAVED_PLANS_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function AppRoutes() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<DraftState>(() => loadDraft());
  const [savedCount, setSavedCount] = useState<number>(() => readSavedCount());
  const [returnToSave, setReturnToSave] = useState(false);
  const [autoSaveOnMount, setAutoSaveOnMount] = useState(false);

  const refreshSavedCount = useCallback(() => {
    setSavedCount(readSavedCount());
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft]);

  const handleTogglePlant = (id: PlantId) => {
    setDraft((prev) => ({
      ...prev,
      selectedPlants: {
        ...prev.selectedPlants,
        [id]: prev.selectedPlants[id] > 0 ? 0 : 1,
      },
    }));
  };

  const handleChangeQuantity = (id: PlantId, delta: number) => {
    setDraft((prev) => {
      const next = Math.max(1, Math.min(12, (prev.selectedPlants[id] || 1) + delta));
      return {
        ...prev,
        selectedPlants: { ...prev.selectedPlants, [id]: next },
      };
    });
  };

  const handleChangePotSize = (plantId: PlantId, containerId: string) => {
    setDraft((prev) => ({
      ...prev,
      potOverrides: { ...prev.potOverrides, [plantId]: containerId },
    }));
  };

  const handleApplyPreset = (plants: Record<PlantId, number>) => {
    setDraft((prev) => ({
      ...prev,
      selectedPlants: plants,
      potOverrides: {},
    }));
  };

  const handleOpenSavedPlan = (record: SavedPlanRecord) => {
    setDraft({
      startMode: record.startMode,
      budgetTier: record.budgetTier,
      sunlightBand: record.sunlightBand ?? 'full',
      selectedPlants: record.selectedPlants,
      potOverrides: record.potOverrides ?? {},
    });
    navigate('/');
  };

  return (
    <AppShell savedCount={savedCount}>
      <Routes>
        <Route
          path="/"
          element={
            <WorkspacePage
              startMode={draft.startMode}
              budgetTier={draft.budgetTier}
              sunlightBand={draft.sunlightBand}
              selectedPlants={draft.selectedPlants}
              potOverrides={draft.potOverrides}
              onChangeStartMode={(startMode) =>
                setDraft((prev) => ({ ...prev, startMode }))
              }
              onChangeBudgetTier={(budgetTier) =>
                setDraft((prev) => ({ ...prev, budgetTier }))
              }
              onChangeSunlightBand={(sunlightBand) =>
                setDraft((prev) => ({ ...prev, sunlightBand }))
              }
              onTogglePlant={handleTogglePlant}
              onChangeQuantity={handleChangeQuantity}
              onChangePotSize={handleChangePotSize}
              onApplyPreset={handleApplyPreset}
              onRequireAuth={() => {
                setReturnToSave(true);
                navigate('/login');
              }}
              onOpenSavedPlans={() => navigate('/saved')}
              onSavedCountChange={refreshSavedCount}
              autoSaveOnMount={autoSaveOnMount}
              onAutoSaveHandled={() => setAutoSaveOnMount(false)}
            />
          }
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
                }
                navigate('/');
              }}
              onSkipGuest={() => {
                setReturnToSave(false);
                navigate('/');
              }}
            />
          }
        />
        <Route
          path="/saved"
          element={
            <SavedPlansPage
              onBack={() => navigate('/')}
              onStartNew={() => navigate('/')}
              onOpenPlan={handleOpenSavedPlan}
              onPlansChanged={refreshSavedCount}
            />
          }
        />
        <Route path="/basics" element={<BasicsDeck />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <LazyMotion features={domAnimation}>
        <AuthProvider>
          <LangProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </LangProvider>
        </AuthProvider>
      </LazyMotion>
    </GoogleOAuthProvider>
  );
}
