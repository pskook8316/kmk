import { create } from 'zustand';
import { newRaItem } from '../lib/riskCalc.js';

const today = new Date().toISOString().slice(0, 10);

export const useStore = create((set, get) => ({
  // Step 1: 업로드된 기존 서류
  documents: [],
  activeDocId: null,

  // Step 2: 갭 분석 결과
  gapAnalysis: null,

  // Step 3/4: 신규 작성 위험성평가 데이터
  meta: {
    docCode: '',
    workName: '',
    department: '',
    writer: '',
    writeDate: today,
    workContent: '',
    workLocation: '',
    reviewDate: today,
    reviewer: '',
    confirmer: '',
    requiredPpe: '',
    requiredEquip: '',
  },
  raItems: [newRaItem()],

  activeStep: 1,
  setActiveStep: (n) => set({ activeStep: n }),

  addDocument: (doc) =>
    set((state) => ({
      documents: [...state.documents, doc],
      activeDocId: doc.id,
      gapAnalysis: null,
    })),

  removeDocument: (id) =>
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
      activeDocId: state.activeDocId === id ? null : state.activeDocId,
      gapAnalysis: null,
    })),

  setActiveDocId: (id) => set({ activeDocId: id }),

  setGapAnalysis: (result) => set({ gapAnalysis: result }),

  setMeta: (patch) => set((state) => ({ meta: { ...state.meta, ...patch } })),

  addRaItem: (initial) =>
    set((state) => ({ raItems: [...state.raItems, { ...newRaItem(), ...initial }] })),

  updateRaItem: (id, patch) =>
    set((state) => ({
      raItems: state.raItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    })),

  updateRaItemNested: (id, group, patch) =>
    set((state) => ({
      raItems: state.raItems.map((item) =>
        item.id === id ? { ...item, [group]: { ...item[group], ...patch } } : item
      ),
    })),

  removeRaItem: (id) =>
    set((state) => ({ raItems: state.raItems.filter((item) => item.id !== id) })),

  addMissingHazardsAsRows: (labels) =>
    set((state) => ({
      raItems: [
        ...state.raItems,
        ...labels.map((label) => ({ ...newRaItem(), hazardCategory: label })),
      ],
    })),
}));
