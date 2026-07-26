import { HAZARD_CATEGORIES } from './masterChecklist.js';

const STEP_HEADER_KEYWORDS = ['작업단계', '작업 단계', '공정', 'Step', '작업순서', '단위작업'];
const HAZARD_HEADER_KEYWORDS = ['유해', '위험요인', 'Hazard'];
const CONTROL_HEADER_KEYWORDS = ['안전작업대책', '안전대책', 'Control', '감소대책', '개선대책', '조치사항'];
const CONTROL_ACTION_KEYWORDS = [
  '착용', '실시', '준수', '확인', '이용', '조치', '점검', '사용', '유지', '세척',
  '의뢰', '설치', '주시', '휴대', '금지', '통제', '표지', '교육', '환기',
];
const MAX_HAZARD_LEN = 80;
const MAX_CONTROL_LEN = 100;

function findColumnIndex(headerRow, keywords) {
  return headerRow.findIndex((cell) => keywords.some((kw) => String(cell ?? '').includes(kw)));
}

// 엑셀 표(작업단계/유해요인/안전작업대책 열이 있는 위험성평가표)에서 항목을 추출.
// 병합된 작업단계 셀은 raw 데이터상 빈 값이 되므로, 마지막으로 본 작업단계 값을 이어서 사용한다.
function extractFromTable(rows) {
  if (!rows || rows.length < 2) return [];

  let headerIdx = -1;
  let stepCol = -1;
  let hazardCol = -1;
  let controlCol = -1;
  for (let i = 0; i < Math.min(rows.length, 6); i++) {
    const sCol = findColumnIndex(rows[i], STEP_HEADER_KEYWORDS);
    const hCol = findColumnIndex(rows[i], HAZARD_HEADER_KEYWORDS);
    if (sCol >= 0 && hCol >= 0) {
      headerIdx = i;
      stepCol = sCol;
      hazardCol = hCol;
      controlCol = findColumnIndex(rows[i], CONTROL_HEADER_KEYWORDS);
      break;
    }
  }
  if (headerIdx === -1) return [];

  const results = [];
  let lastStep = '';
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    const stepVal = String(row[stepCol] ?? '').trim();
    const hazardVal = String(row[hazardCol] ?? '').trim();
    const controlVal = controlCol >= 0 ? String(row[controlCol] ?? '').trim() : '';
    if (stepVal) lastStep = stepVal;
    if (hazardVal && lastStep && hazardVal.length <= MAX_HAZARD_LEN) {
      results.push({
        processStep: lastStep,
        hazardFactor: hazardVal,
        countermeasureDesc: controlVal.length <= MAX_CONTROL_LEN ? controlVal : '',
      });
    }
  }
  return results;
}

function isHazardSentence(line) {
  return HAZARD_CATEGORIES.some((cat) => cat.keywords.some((kw) => line.includes(kw)));
}

function looksLikeControlSentence(line) {
  return CONTROL_ACTION_KEYWORDS.some((kw) => line.includes(kw));
}

// 목차/헤딩이 있는 일반 텍스트(PDF/DOCX/TXT)에서는, 각 헤딩을 작업단계 후보로 보고
// 다음 헤딩 전까지의 본문에서 유해요인 키워드가 포함된 줄만 유해요인 후보로 추출한다.
// 유해요인 줄 바로 다음 줄이 (그 자체로는 유해요인이 아니면서) 조치성 동사를 포함하면
// 안전작업대책으로 함께 추출한다.
function extractFromText(text, headings) {
  const results = [];
  if (!headings || headings.length === 0) return results;

  for (let i = 0; i < headings.length; i++) {
    const start = text.indexOf(headings[i]);
    if (start === -1) continue;
    const searchFrom = start + headings[i].length;
    const nextStart = i + 1 < headings.length ? text.indexOf(headings[i + 1], searchFrom) : -1;
    const segment = text.slice(searchFrom, nextStart === -1 ? text.length : nextStart);

    const step = headings[i].replace(/^[0-9]{1,2}[.)]\s*/, '').trim();
    const lines = segment.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const consumed = new Set();
    for (let j = 0; j < lines.length; j++) {
      if (consumed.has(j)) continue;
      const line = lines[j];
      if (line.length > MAX_HAZARD_LEN || !isHazardSentence(line)) continue;

      let countermeasureDesc = '';
      const next = lines[j + 1];
      // 조치성 동사가 있으면 그 줄이 우연히 위험요인 키워드(예: "접촉")를 포함하더라도
      // 다음 위험요인으로 다시 취급되지 않도록 소비 처리한다.
      if (next && !consumed.has(j + 1) && next.length <= MAX_CONTROL_LEN && looksLikeControlSentence(next)) {
        countermeasureDesc = next;
        consumed.add(j + 1);
      }
      results.push({ processStep: step, hazardFactor: line, countermeasureDesc });
    }
  }
  return results;
}

export function extractRaCandidates({ text, tables, headings }) {
  const fromTables = (tables || []).flatMap((t) => extractFromTable(t.rows));
  if (fromTables.length > 0) return fromTables;
  return extractFromText(text, headings);
}
