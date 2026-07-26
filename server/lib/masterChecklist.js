// 표준 위험성평가서 필수 구성 항목 (산업안전보건법 시행규칙 / 위험성평가 고시 기준)
export const REQUIRED_FIELDS = [
  { key: 'processStep', label: '공정/작업단계', keywords: ['공정', '작업단계', '작업순서', '단위작업'] },
  { key: 'hazardFactor', label: '유해·위험요인 파악', keywords: ['유해요인', '위험요인', '유해·위험요인', '유해위험요인'] },
  { key: 'legalBasis', label: '관련 근거(법령/기준)', keywords: ['관련근거', '관계법령', '산업안전보건기준', '근거법령'] },
  { key: 'currentControl', label: '현재 안전보건조치', keywords: ['현재조치', '안전보건조치', '기존대책', '현수준'] },
  { key: 'frequency', label: '가능성(빈도) 추정', keywords: ['빈도', '가능성', '발생가능성'] },
  { key: 'severity', label: '중대성(강도) 추정', keywords: ['강도', '중대성', '심각성'] },
  { key: 'riskLevel', label: '위험성 결정(등급)', keywords: ['위험성', '위험도', '위험등급'] },
  { key: 'countermeasure', label: '위험성 감소대책', keywords: ['감소대책', '개선대책', '저감대책', '안전대책'] },
  { key: 'residualRisk', label: '대책 후 재평가(잔류위험성)', keywords: ['잔류위험', '재평가', '개선후', '대책후'] },
  { key: 'evaluator', label: '평가자/평가일자', keywords: ['평가자', '평가일', '작성자', '작성일'] },
];

// 유해·위험요인 표준 분류 (KOSHA 위험성평가 지침 별표 기반)
export const HAZARD_CATEGORIES = [
  { key: 'pinch', label: '끼임(협착)', keywords: ['끼임', '협착', '말림'] },
  { key: 'fall_height', label: '추락(떨어짐)', keywords: ['추락', '떨어짐', '고소작업'] },
  { key: 'fall_slip', label: '전도(넘어짐/미끄러짐)', keywords: ['전도', '넘어짐', '미끄러짐', '미끄럼'] },
  { key: 'collision', label: '충돌(부딪힘)', keywords: ['충돌', '부딪힘', '접촉'] },
  { key: 'struck_by', label: '낙하·비래(맞음)', keywords: ['낙하', '비래', '맞음'] },
  { key: 'cut', label: '절단·베임·찔림', keywords: ['절단', '베임', '찔림', '절상'] },
  { key: 'fire_explosion', label: '화재·폭발', keywords: ['화재', '폭발', '인화', '발화'] },
  { key: 'electric', label: '감전', keywords: ['감전', '누전', '충전부'] },
  { key: 'burn', label: '고온·저온 접촉(화상/동상)', keywords: ['화상', '동상', '고온접촉', '저온접촉'] },
  { key: 'noise', label: '소음', keywords: ['소음', '난청'] },
  { key: 'vibration', label: '진동', keywords: ['진동'] },
  { key: 'chemical', label: '유해화학물질 노출', keywords: ['화학물질', '유해물질', '흡입', '피부접촉', 'MSDS'] },
  { key: 'dust', label: '분진', keywords: ['분진', '먼지'] },
  { key: 'asphyxiation', label: '산소결핍(질식)', keywords: ['질식', '산소결핍', '밀폐공간'] },
  { key: 'biological', label: '생물학적 요인(병원체 등)', keywords: ['병원체', '바이러스', '세균', '곤충'] },
  { key: 'msd', label: '근골격계질환(반복·중량물·무리한자세)', keywords: ['근골격계', '중량물', '반복작업', '무리한자세'] },
  { key: 'psychological', label: '직무스트레스/폭언폭행', keywords: ['직무스트레스', '폭언', '폭행', '감정노동'] },
  { key: 'pressure', label: '이상기압/방사선', keywords: ['이상기압', '방사선', '방사능'] },
];

export const RISK_ESTIMATION_METHODS = [
  { key: '3x3', label: '3단계 빈도×강도법(3x3)', pattern: /3\s*[x×*]\s*3|3단계.*빈도|빈도.*3단계/ },
  { key: '5x5', label: '5단계 빈도×강도법(5x5)', pattern: /5\s*[x×*]\s*5|5단계.*빈도|빈도.*5단계/ },
  { key: 'matrix', label: '가능성-중대성 행렬법', pattern: /행렬|매트릭스|matrix/i },
  { key: 'checklist', label: '체크리스트법', pattern: /체크리스트/ },
];
