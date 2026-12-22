import React, { createContext, useContext, useEffect, useState } from 'react';
import { BasicsTopic } from '../types/garden';

export type ContainerType = 'grow_bags' | 'terracotta' | 'buckets' | 'self_watering';
export type ContainerDepth = 'shallow' | 'medium' | 'deep';
export type SoilPresetId = 'standard' | 'herb' | 'lightweight';
export type SeasonType = 'summer' | 'monsoon' | 'winter';
export type WaterContainerType = 'grow_bags' | 'terracotta' | 'self_watering';

export interface TerracePlanState {
  sunHours: string[];
  terraceCrops: string[];
  containerType: ContainerType;
  depth: ContainerDepth;
  soilPreset: SoilPresetId;
  soilChecks: string[];
  potCount: number;
  season: SeasonType;
  wateringPotType: WaterContainerType;
  savedRemedies: string[];
  buyingChecklist: string[];
  interactedSteps: BasicsTopic[];
}

const STORAGE_KEY = 'terracemaali_live_terrace_plan_v1';

const DEFAULT_STATE: TerracePlanState = {
  sunHours: ['9 AM', '1 PM', '4 PM'],
  terraceCrops: [],
  containerType: 'grow_bags',
  depth: 'medium',
  soilPreset: 'standard',
  soilChecks: [],
  potCount: 5,
  season: 'summer',
  wateringPotType: 'grow_bags',
  savedRemedies: [],
  buyingChecklist: ['grow_bags', 'cocopeat'],
  interactedSteps: ['sun'],
};

interface TerracePlanContextValue extends TerracePlanState {
  toggleSunHour: (hour: string) => void;
  setSunZone: (zone: 'sun' | 'shade') => void;
  toggleTerraceCrop: (cropId: string) => void;
  setContainerType: (type: ContainerType) => void;
  setDepth: (depth: ContainerDepth) => void;
  setSoilPreset: (preset: SoilPresetId) => void;
  toggleSoilCheck: (checkId: string) => void;
  setPotCount: (count: number) => void;
  setSeason: (season: SeasonType) => void;
  setWateringPotType: (type: WaterContainerType) => void;
  toggleSavedRemedy: (remedyId: string) => void;
  toggleBuyingItem: (itemId: string) => void;
  clearBuyingList: () => void;
  markStepInteracted: (step: BasicsTopic) => void;
}

const TerracePlanContext = createContext<TerracePlanContextValue | null>(null);

function toggleInArray(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

function addUniqueTopic(list: BasicsTopic[], topic: BasicsTopic): BasicsTopic[] {
  return list.includes(topic) ? list : [...list, topic];
}

export function TerracePlanProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TerracePlanState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw) as Partial<TerracePlanState>;
      return { ...DEFAULT_STATE, ...parsed };
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const value: TerracePlanContextValue = {
    ...state,
    toggleSunHour: (hour) =>
      setState((prev) => ({
        ...prev,
        sunHours: toggleInArray(prev.sunHours, hour),
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'sun'),
      })),
    setSunZone: (zone) =>
      setState((prev) => ({
        ...prev,
        sunHours: zone === 'sun' ? ['9 AM', '1 PM', '4 PM'] : ['9 AM'],
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'sun'),
      })),
    toggleTerraceCrop: (cropId) =>
      setState((prev) => ({
        ...prev,
        terraceCrops: toggleInArray(prev.terraceCrops, cropId),
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'sun'),
      })),
    setContainerType: (containerType) =>
      setState((prev) => ({
        ...prev,
        containerType,
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'containers'),
      })),
    setDepth: (depth) =>
      setState((prev) => ({
        ...prev,
        depth,
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'containers'),
      })),
    setSoilPreset: (soilPreset) =>
      setState((prev) => ({
        ...prev,
        soilPreset,
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'soil'),
      })),
    toggleSoilCheck: (checkId) =>
      setState((prev) => ({
        ...prev,
        soilChecks: toggleInArray(prev.soilChecks, checkId),
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'soil'),
      })),
    setPotCount: (potCount) =>
      setState((prev) => ({
        ...prev,
        potCount,
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'soil'),
      })),
    setSeason: (season) =>
      setState((prev) => ({
        ...prev,
        season,
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'watering'),
      })),
    setWateringPotType: (wateringPotType) =>
      setState((prev) => ({
        ...prev,
        wateringPotType,
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'watering'),
      })),
    toggleSavedRemedy: (remedyId) =>
      setState((prev) => ({
        ...prev,
        savedRemedies: toggleInArray(prev.savedRemedies, remedyId),
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'pests'),
      })),
    toggleBuyingItem: (itemId) =>
      setState((prev) => ({
        ...prev,
        buyingChecklist: toggleInArray(prev.buyingChecklist, itemId),
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'buying'),
      })),
    clearBuyingList: () =>
      setState((prev) => ({
        ...prev,
        buyingChecklist: [],
        interactedSteps: addUniqueTopic(prev.interactedSteps, 'buying'),
      })),
    markStepInteracted: (step) =>
      setState((prev) => ({
        ...prev,
        interactedSteps: addUniqueTopic(prev.interactedSteps, step),
      })),
  };

  return <TerracePlanContext.Provider value={value}>{children}</TerracePlanContext.Provider>;
}

export function useTerracePlan(): TerracePlanContextValue {
  const ctx = useContext(TerracePlanContext);
  if (!ctx) {
    throw new Error('useTerracePlan must be used inside a TerracePlanProvider');
  }
  return ctx;
}
