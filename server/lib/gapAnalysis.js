import { REQUIRED_FIELDS, HAZARD_CATEGORIES } from './masterChecklist.js';

// 여러 문서의 구조 분석 결과를 합쳐 누락 항목(Gap)을 도출한다.
export function runGapAnalysis(docAnalyses) {
  if (!docAnalyses.length) {
    return {
      missingRequiredFields: REQUIRED_FIELDS.map((f) => f.label),
      missingHazardCategories: HAZARD_CATEGORIES.map((h) => h.label),
      coveredRequiredFields: [],
      coveredHazardCategories: [],
      masterForm: REQUIRED_FIELDS.map((f) => ({ ...f, covered: false, sources: [] })),
      hazardCoverage: HAZARD_CATEGORIES.map((h) => ({ ...h, covered: false, sources: [] })),
    };
  }

  const masterForm = REQUIRED_FIELDS.map((field) => {
    const sources = docAnalyses
      .filter((d) => d.requiredFields.find((f) => f.key === field.key)?.present)
      .map((d) => d.filename);
    return { ...field, covered: sources.length > 0, sources };
  });

  const hazardCoverage = HAZARD_CATEGORIES.map((cat) => {
    const sources = docAnalyses
      .filter((d) => d.hazardCategories.find((h) => h.key === cat.key)?.present)
      .map((d) => d.filename);
    return { ...cat, covered: sources.length > 0, sources };
  });

  return {
    missingRequiredFields: masterForm.filter((f) => !f.covered).map((f) => f.label),
    missingHazardCategories: hazardCoverage.filter((h) => !h.covered).map((h) => h.label),
    coveredRequiredFields: masterForm.filter((f) => f.covered).map((f) => f.label),
    coveredHazardCategories: hazardCoverage.filter((h) => h.covered).map((h) => h.label),
    masterForm,
    hazardCoverage,
  };
}

// Step3에서 작업절차 대비 위험요인이 비어있는 행을 찾는다 (SOP <-> RA 매핑 점검)
export function checkSopMapping(items) {
  return items.map((item) => ({
    id: item.id,
    processStep: item.processStep,
    workStep: item.workStep,
    hasHazard: !!(item.hazardFactor && item.hazardFactor.trim()),
    warning: !item.hazardFactor || !item.hazardFactor.trim()
      ? '이 작업단계에 매칭된 유해·위험요인이 없습니다.'
      : null,
  }));
}
