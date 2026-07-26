import { REQUIRED_FIELDS, HAZARD_CATEGORIES, META_TABLE_FIELD_KEYS } from './masterChecklist.js';

function normalizeHeading(raw) {
  return raw
    .replace(/^[0-9]{1,2}[.)]\s*/, '')
    .replace(/^[가-힣][.)]\s*/, '')
    .replace(/^[IVX]+[.)]\s*/, '')
    .trim();
}

function matchesTemplateField(heading) {
  return REQUIRED_FIELDS.some((field) => {
    const bareLabel = field.label.replace(/\(.*\)/, '').trim();
    return heading.includes(bareLabel) || field.keywords.some((kw) => heading.includes(kw));
  });
}

// 여러 문서의 구조 분석 결과를 새 문서(JSA) 양식과 대조해 갭(Gap)을 도출한다.
// - 새 양식에는 있지만 기존 문서 어디에도 근거가 없는 '문서정보' 항목 -> 최종 문서에서 제외(finalMetaFieldKeys에서 빠짐)
// - 기존 문서에는 있지만 새 양식 어디에도 없는 항목 -> 새로 추가할 항목으로 제안(extraItems)
export function runGapAnalysis(docAnalyses) {
  if (!docAnalyses.length) {
    return {
      masterForm: REQUIRED_FIELDS.map((f) => ({ ...f, covered: false, sources: [] })),
      hazardCoverage: HAZARD_CATEGORIES.map((h) => ({ ...h, covered: false, sources: [] })),
      missingRequiredFields: REQUIRED_FIELDS.map((f) => f.label),
      missingHazardCategories: HAZARD_CATEGORIES.map((h) => h.label),
      coveredRequiredFields: [],
      coveredHazardCategories: [],
      finalMetaFieldKeys: META_TABLE_FIELD_KEYS.slice(),
      droppedMetaFields: [],
      extraItems: [],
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

  const metaForm = masterForm.filter((f) => f.group === 'meta');
  const finalMetaFieldKeys = metaForm.filter((f) => f.covered).map((f) => f.key);
  const droppedMetaFields = metaForm.filter((f) => !f.covered).map((f) => f.label);

  const seen = new Set();
  const extraItems = [];
  for (const doc of docAnalyses) {
    for (const raw of doc.headings || []) {
      const heading = normalizeHeading(raw);
      if (!heading || heading.length < 2 || seen.has(heading)) continue;
      if (matchesTemplateField(heading)) continue;
      seen.add(heading);
      extraItems.push({ label: heading, source: doc.filename });
    }
  }

  return {
    missingRequiredFields: masterForm.filter((f) => !f.covered).map((f) => f.label),
    missingHazardCategories: hazardCoverage.filter((h) => !h.covered).map((h) => h.label),
    coveredRequiredFields: masterForm.filter((f) => f.covered).map((f) => f.label),
    coveredHazardCategories: hazardCoverage.filter((h) => h.covered).map((h) => h.label),
    masterForm,
    hazardCoverage,
    finalMetaFieldKeys,
    droppedMetaFields,
    extraItems,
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
