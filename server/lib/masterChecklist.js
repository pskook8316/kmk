// 새 문서(JSA) 양식의 구성 항목 — 이 앱이 최종 생성하는 PPT/Word/Excel 템플릿의 필드와 1:1로 대응된다.
// meta: 문서 정보 영역 항목, table: 위험성평가표의 열(항상 고정, 갭 분석으로 제외되지 않음)
export const REQUIRED_FIELDS = [
  { key: 'docCode', group: 'meta', label: '문서번호', keywords: ['문서번호', '문서 번호'] },
  { key: 'department', group: 'meta', label: '부서명', keywords: ['부서명', '부서'] },
  { key: 'workName', group: 'meta', label: '평가대상 공정명', keywords: ['평가대상', '공정명', '대상공정'] },
  { key: 'writer', group: 'meta', label: '작성자(리더 및 팀원)', keywords: ['작성자', '리더 및 팀원'] },
  { key: 'writeDate', group: 'meta', label: '작성일자', keywords: ['작성일자', '작성일'] },
  { key: 'reviewDate', group: 'meta', label: '검토일자', keywords: ['검토일자', '검토일'] },
  { key: 'workContent', group: 'meta', label: '작업 내용', keywords: ['작업내용', '작업 내용'] },
  { key: 'workLocation', group: 'meta', label: '작업 장소', keywords: ['작업장소', '작업 장소'] },
  { key: 'reviewer', group: 'meta', label: '승인자', keywords: ['승인자'] },
  { key: 'confirmer', group: 'meta', label: '이행상태 확인자', keywords: ['이행상태', '이행 확인자'] },
  { key: 'requiredPpe', group: 'meta', label: '필요 보호구', keywords: ['필요보호구', '필요 보호구', '보호구'] },
  { key: 'requiredEquip', group: 'meta', label: '필요 장비/공구', keywords: ['필요장비', '장비/공구', '필요 공구'] },
  { key: 'processStep', group: 'table', label: '작업단계(Step)', keywords: ['작업단계', '작업 단계'] },
  { key: 'hazardFactor', group: 'table', label: '유해·위험요인(Hazard)', keywords: ['유해요인', '위험요인', '유해·위험요인', '유해위험요인'] },
  { key: 'countermeasure', group: 'table', label: '안전작업대책(Control)', keywords: ['안전작업대책', '안전대책', '감소대책', '개선대책'] },
  { key: 'frequency', group: 'table', label: '빈도', keywords: ['빈도', '가능성'] },
  { key: 'severity', group: 'table', label: '강도', keywords: ['강도', '중대성'] },
  { key: 'riskLevel', group: 'table', label: '위험도', keywords: ['위험도', '위험성'] },
  { key: 'riskGrade', group: 'table', label: '등급', keywords: ['등급'] },
  { key: 'actionCheck', group: 'table', label: '조치확인', keywords: ['조치확인', '조치 확인'] },
];

// meta 그룹 중 PPT 문서정보표에 실제로 렌더링되는 필드 (docCode는 헤더 배너에 별도 표시됨)
export const META_TABLE_FIELD_KEYS = [
  'department', 'workName', 'writer', 'writeDate', 'workContent',
  'reviewer', 'reviewDate', 'workLocation', 'confirmer', 'requiredPpe', 'requiredEquip',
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
