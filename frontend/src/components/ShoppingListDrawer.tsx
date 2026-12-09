import { CheckCircle, X } from '@phosphor-icons/react';
import { AnimatePresence, m } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import {
  ApiContainer,
  ApiPlant,
  PlanResponseData,
  PlantId,
  StartMode,
} from '../types/garden';
import {
  BuyingSpecsCard,
  GrowBagsCard,
  MathBreakdownDrawer,
  PlanBudgetCard,
  PlanShareActions,
  PlanWarningsAndTips,
  PotSizeCustomizerCard,
  SoilMixCard,
  WetWeightCard,
} from './PlanResultCards';

interface ShoppingListDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PlanResponseData | null;
  startMode: StartMode;
  selectedEntries: { plant_id: string; count: number; container_id?: string }[];
  catalog: ApiPlant[];
  containers: ApiContainer[];
  potOverrides: Record<PlantId, string>;
  plantsByContainer: Record<string, string[]>;
  statusMessage: string | null;
  onChangePotSize: (plantId: PlantId, containerId: string) => void;
  onDownloadPdf: () => void;
  onSendWhatsApp: () => void;
  onSavePlan: () => void;
  onOpenSavedPlans: () => void;
}

export function ShoppingListDrawer({
  isOpen,
  onClose,
  plan,
  startMode,
  selectedEntries,
  catalog,
  containers,
  potOverrides,
  plantsByContainer,
  statusMessage,
  onChangePotSize,
  onDownloadPdf,
  onSendWhatsApp,
  onSavePlan,
  onOpenSavedPlans,
}: ShoppingListDrawerProps) {
  const { t } = useLang();
  const { isAuthenticated } = useAuth();

  const cocopeatExpandedL = plan ? Math.round(plan.soil_mix.cocopeat_kg * 12) : 0;
  const estimatedSavings = plan
    ? Math.max(150, Math.round(plan.cost_breakdown.total_inr * 0.24))
    : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 bg-text-primary/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <m.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.workspace.drawerTitle}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="print-container relative z-50 w-full max-w-lg h-full bg-bg border-l border-border shadow-2xl flex flex-col"
          >
            <header className="no-print px-5 py-4 border-b border-border bg-bg flex items-center justify-between gap-3">
              <h2 className="font-display text-headline-md text-text-primary">
                {t.workspace.drawerTitle}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.workspace.closeDrawerAria}
                className="w-10 h-10 rounded-full border border-border bg-surface-elevated text-text-primary inline-flex items-center justify-center hover:bg-surface"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-4">
              {plan && (
                <>
                  <PlanBudgetCard plan={plan} estimatedSavings={estimatedSavings} />
                  <SoilMixCard plan={plan} cocopeatExpandedL={cocopeatExpandedL} />
                  <GrowBagsCard
                    plan={plan}
                    startMode={startMode}
                    plantsByContainer={plantsByContainer}
                  />
                  <PotSizeCustomizerCard
                    entries={selectedEntries}
                    catalog={catalog}
                    containers={containers}
                    potOverrides={potOverrides}
                    onChangePotSize={onChangePotSize}
                  />
                  <WetWeightCard plan={plan} />
                  <MathBreakdownDrawer plan={plan} />
                  <BuyingSpecsCard plan={plan} />
                  <PlanWarningsAndTips plan={plan} />
                </>
              )}
            </div>

            <footer className="no-print px-5 py-4 border-t border-border bg-surface-elevated flex flex-col gap-3">
              {statusMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="w-full rounded-xl bg-clear-sky-tint border border-accent px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle
                      size={18}
                      weight="fill"
                      color="#006CA8"
                      className="shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-[14px] text-deep-sky">{statusMessage}</span>
                  </div>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSavedPlans();
                      }}
                      className="shrink-0 font-label text-[13px] text-accent hover:underline"
                    >
                      {t.result.viewSavedPlans}
                    </button>
                  )}
                </div>
              )}

              <PlanShareActions
                hasPlan={Boolean(plan)}
                onDownloadPdf={onDownloadPdf}
                onSendWhatsApp={onSendWhatsApp}
              />

              <button
                type="button"
                disabled={!plan}
                onClick={onSavePlan}
                className="w-full min-h-[48px] px-6 py-2.5 rounded-xl bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center transition-colors hover:bg-accent-hover disabled:opacity-50"
              >
                <span>{isAuthenticated ? t.result.savePlan : t.result.signInToSave}</span>
              </button>
            </footer>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

