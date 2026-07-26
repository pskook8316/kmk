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

  // 기존 문서에는 있었지만 새 양식(JSA 템플릿)에는 없던 항목을 신규 위험성평가 행으로 반영
  addExtraItemsAsRows: (items) =>
    set((state) => ({
      raItems: [
        ...state.raItems,
        ...items.map((item) => ({ ...newRaItem(), hazardFactor: item.label })),
      ],
    })),

  // 기존 문서 분석으로 추출된 작업단계+유해요인(+안전작업대책) 후보를 표에 추가/제거 (중복 방지)
  addRaCandidateRow: ({ processStep, hazardFactor, countermeasureDesc }) =>
    set((state) => {
      const exists = state.raItems.some((i) => i.processStep === processStep && i.hazardFactor === hazardFactor);
      if (exists) return state;
      return { raItems: [...state.raItems, { ...newRaItem(), processStep, hazardFactor, countermeasureDesc: countermeasureDesc || '' }] };
    }),

  removeRaCandidateRow: ({ processStep, hazardFactor }) =>
    set((state) => ({
      raItems: state.raItems.filter((i) => !(i.processStep === processStep && i.hazardFactor === hazardFactor)),
    })),

  addAllRaCandidates: (candidates) =>
    set((state) => {
      const existingKeys = new Set(state.raItems.map((i) => `${i.processStep}|||${i.hazardFactor}`));
      const newRows = candidates
        .filter((c) => !existingKeys.has(`${c.processStep}|||${c.hazardFactor}`))
        .map((c) => ({ ...newRaItem(), processStep: c.processStep, hazardFactor: c.hazardFactor, countermeasureDesc: c.countermeasureDesc || '' }));
      const isDefaultEmptyRow = state.raItems.length === 1 && !state.raItems[0].processStep?.trim() && !state.raItems[0].hazardFactor?.trim();
      return { raItems: isDefaultEmptyRow ? newRows : [...state.raItems, ...newRows] };
    }),
}));
