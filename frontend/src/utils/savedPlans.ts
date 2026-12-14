import { SavedPlanRecord } from '../types/garden';

export const SAVED_PLANS_KEY = 'terraceMaali_saved_plans_v1';

export function normalizeOwnerEmail(userEmail?: string | null): string {
  const trimmed = userEmail?.trim().toLowerCase();
  return trimmed || 'guest';
}

export function isValidSavedPlanRecord(value: unknown): value is SavedPlanRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<SavedPlanRecord>;
  return Boolean(
    record.savedAt &&
      record.selectedPlants &&
      typeof record.selectedPlants === 'object' &&
      record.plan &&
      typeof record.plan === 'object' &&
      record.plan.cost_breakdown &&
      typeof record.plan.cost_breakdown.total_inr === 'number' &&
      record.plan.soil_mix &&
      typeof record.plan.soil_mix.total_volume_liters === 'number'
  );
}

export function readAllSavedPlans(): SavedPlanRecord[] {
  try {
    const raw = localStorage.getItem(SAVED_PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSavedPlanRecord);
  } catch {
    return [];
  }
}

export function readSavedPlansForUser(userEmail?: string | null): SavedPlanRecord[] {
  const owner = normalizeOwnerEmail(userEmail);
  return readAllSavedPlans().filter(
    (record) => normalizeOwnerEmail(record.userEmail) === owner
  );
}

export function addSavedPlanForUser(record: SavedPlanRecord): number {
  const all = readAllSavedPlans();
  const next = [record, ...all];
  localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(next));
  const owner = normalizeOwnerEmail(record.userEmail);
  return next.filter((item) => normalizeOwnerEmail(item.userEmail) === owner).length;
}

export function deleteSavedPlanForUser(
  id: string,
  indexInUserList: number,
  userEmail?: string | null
): SavedPlanRecord[] {
  const owner = normalizeOwnerEmail(userEmail);
  const all = readAllSavedPlans();
  let userMatchIdx = -1;
  const nextAll = all.filter((item) => {
    if (normalizeOwnerEmail(item.userEmail) !== owner) {
      return true;
    }
    userMatchIdx += 1;
    if (id && item.id) {
      return item.id !== id;
    }
    return userMatchIdx !== indexInUserList;
  });

  localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(nextAll));
  return nextAll.filter((item) => normalizeOwnerEmail(item.userEmail) === owner);
}
