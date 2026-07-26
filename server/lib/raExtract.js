import { HAZARD_CATEGORIES } from './masterChecklist.js';

const STEP_HEADER_KEYWORDS = ['작업단계', '작업 단계', '공정', 'Step', '작업순서', '단위작업'];
const HAZARD_HEADER_KEYWORDS = ['유해', '위험요인', 'Hazard'];
const MAX_HAZARD_LEN = 80;

function findColumnIndex(headerRow, keywords) {
  return headerRow.findIndex((cell) => keywords.some((kw) => String(cell ?? '').includes(kw)));
}

// 엑셀 표(작업단계/유해요인 열이 있는 위험성평가표)에서 {작업단계, 유해요인} 쌍을 추출.
// 병합된 작업단계 셀은 raw 데이터상 빈 값이 되므로, 마지막으로 본 작업단계 값을 이어서 사용한다.
function extractFromTable(rows) {
  if (!rows || rows.length < 2) return [];

  let headerIdx = -1;
  let stepCol = -1;
  let hazardCol = -1;
  for (let i = 0; i < Math.min(rows.length, 6); i++) {
    const sCol = findColumnIndex(rows[i], STEP_HEADER_KEYWORDS);
    const hCol = findColumnIndex(rows[i], HAZARD_HEADER_KEYWORDS);
    if (sCol >= 0 && hCol >= 0) {
      headerIdx = i;
      stepCol = sCol;
      hazardCol = hCol;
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
    if (stepVal) lastStep = stepVal;
    if (hazardVal && lastStep && hazardVal.length <= MAX_HAZARD_LEN) {
      results.push({ processStep: lastStep, hazardFactor: hazardVal });
    }
  }
  return results;
}

function isHazardSentence(line) {
  return HAZARD_CATEGORIES.some((cat) => cat.keywords.some((kw) => line.includes(kw)));
}

// 목차/헤딩이 있는 일반 텍스트(PDF/DOCX/TXT)에서는, 각 헤딩을 작업단계 후보로 보고
// 다음 헤딩 전까지의 본문에서 유해요인 키워드가 포함된 줄만 유해요인 후보로 추출한다.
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
    for (const line of lines) {
      if (line.length <= MAX_HAZARD_LEN && isHazardSentence(line)) {
        results.push({ processStep: step, hazardFactor: line });
      }
    }
  }
  return results;
}

export function extractRaCandidates({ text, tables, headings }) {
  const fromTables = (tables || []).flatMap((t) => extractFromTable(t.rows));
  if (fromTables.length > 0) return fromTables;
  return extractFromText(text, headings);
}
