import { create } from 'zustand'
import type { Dataset, FieldMeta, Mapping, ChartSpec } from '@/types'

interface AppState {
  dataset?: Dataset
  mapping: Mapping
  recommendations: ChartSpec[]
  selectedSpec?: ChartSpec
  setDataset: (d: Dataset) => void
  setFields: (fields: FieldMeta[]) => void
  updateMapping: (partial: Partial<Mapping>) => void
  setRecommendations: (list: ChartSpec[]) => void
  setSelectedSpec: (spec: ChartSpec | undefined) => void
  reset: () => void
}

export const useAppStore = create<AppState>((set) => ({
  dataset: undefined,
  mapping: { ys: [] },
  recommendations: [],
  setDataset: (d) => set({ dataset: d }),
  setFields: (fields) => set((s) => s.dataset ? { dataset: { ...s.dataset, fields } } : s),
  updateMapping: (partial) => set((s) => ({ mapping: { ...s.mapping, ...partial } })),
  setRecommendations: (list) => set({ recommendations: list }),
  setSelectedSpec: (spec) => set({ selectedSpec: spec }),
  reset: () => set({ dataset: undefined, mapping: { ys: [] }, recommendations: [], selectedSpec: undefined })
}))
