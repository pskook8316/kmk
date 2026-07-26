// 표준 3단계 위험성평가법: 빈도(1~3) x 강도(1~3) = 위험성(1~9)
export const FREQUENCY_LEVELS = [
  { value: 1, label: '낮음(1)' },
  { value: 2, label: '보통(2)' },
  { value: 3, label: '높음(3)' },
];

export const SEVERITY_LEVELS = [
  { value: 1, label: '경미(1)' },
  { value: 2, label: '중대(2)' },
  { value: 3, label: '치명적(3)' },
];

export const COUNTERMEASURE_TYPES = [
  '본질적(제거·대체)',
  '공학적(격리·방호장치)',
  '관리적(교육·절차·표지)',
  '개인보호구',
];

export function calcRiskLevel(frequency, severity) {
  const f = Number(frequency) || 0;
  const s = Number(severity) || 0;
  return f * s;
}

export function calcRiskGrade(riskLevel) {
  if (riskLevel >= 6) return { grade: '상', color: '#ff3b30', bg: '#fff1f0' };
  if (riskLevel >= 3) return { grade: '중', color: '#ff9500', bg: '#fff6e8' };
  if (riskLevel >= 1) return { grade: '하', color: '#34c759', bg: '#eefaf1' };
  return { grade: '-', color: '#9aa4b2', bg: '#f4f6f9' };
}

export function newRaItem() {
  return {
    id: `ra-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
    processStep: '',
    workStep: '',
    hazardCategory: '',
    hazardFactor: '',
    legalBasis: '',
    before: { frequency: 2, severity: 2 },
    countermeasureType: COUNTERMEASURE_TYPES[2],
    countermeasureDesc: '',
    after: { frequency: 1, severity: 1 },
  };
}
