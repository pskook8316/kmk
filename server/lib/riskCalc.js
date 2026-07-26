// 표준 3단계 위험성평가법: 빈도(1~3) x 강도(1~3) = 위험성(1~9)
export const FREQUENCY_LEVELS = [
  { value: 1, label: '낮음(1)', desc: '거의 발생하지 않음' },
  { value: 2, label: '보통(2)', desc: '가끔 발생함' },
  { value: 3, label: '높음(3)', desc: '자주 발생함' },
];

export const SEVERITY_LEVELS = [
  { value: 1, label: '경미(1)', desc: '경상, 응급처치 수준' },
  { value: 2, label: '중대(2)', desc: '휴업재해 수준' },
  { value: 3, label: '치명적(3)', desc: '사망, 중대재해 수준' },
];

export function calcRiskLevel(frequency, severity) {
  const f = Number(frequency) || 0;
  const s = Number(severity) || 0;
  return f * s;
}

export function calcRiskGrade(riskLevel) {
  if (riskLevel >= 6) return { grade: '상', color: 'FF3B30', action: '즉시 개선 / 작업중지 검토' };
  if (riskLevel >= 3) return { grade: '중', color: 'FF9500', action: '개선계획 수립 후 조치' };
  if (riskLevel >= 1) return { grade: '하', color: '34C759', action: '현 상태 유지(수용 가능)' };
  return { grade: '-', color: '999999', action: '' };
}

export const COUNTERMEASURE_TYPES = [
  '본질적(제거·대체)',
  '공학적(격리·방호장치)',
  '관리적(교육·절차·표지)',
  '개인보호구',
];
