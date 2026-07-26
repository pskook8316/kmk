import { REQUIRED_FIELDS, HAZARD_CATEGORIES, RISK_ESTIMATION_METHODS } from './masterChecklist.js';
import { extractRaCandidates } from './raExtract.js';

function extractHeadings(text) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const headingPattern = /^(\d{1,2}[.)]|[가나다라마바사아자차카타파하][.)]|[IVX]+[.)]|■|□|○|◇|◆|\d+\.\d+)\s*.{1,40}$/;
  const seen = new Set();
  const headings = [];
  for (const line of lines) {
    if (line.length <= 40 && headingPattern.test(line)) {
      const clean = line.replace(/^[■□○◇◆]\s*/, '');
      if (!seen.has(clean)) {
        seen.add(clean);
        headings.push(clean);
      }
    }
  }
  return headings.slice(0, 40);
}

function detectRequiredFields(text) {
  return REQUIRED_FIELDS.map((field) => ({
    ...field,
    present: field.keywords.some((kw) => text.includes(kw)),
  }));
}

function detectHazardCategories(text) {
  return HAZARD_CATEGORIES.map((cat) => {
    const hits = cat.keywords.reduce((sum, kw) => sum + (text.split(kw).length - 1), 0);
    return { ...cat, present: hits > 0, hits };
  });
}

function detectRiskEstimationMethod(text) {
  for (const method of RISK_ESTIMATION_METHODS) {
    if (method.pattern.test(text)) return method.label;
  }
  if (/빈도|가능성/.test(text) && /강도|중대성/.test(text)) return '빈도×강도법(단계 미상)';
  return '판별 불가 / 정성적 서술';
}

function detectDetailLevel(hazardCategories) {
  const presentCount = hazardCategories.filter((c) => c.present).length;
  if (presentCount >= 10) return '상 (세부적)';
  if (presentCount >= 5) return '중 (보통)';
  if (presentCount >= 1) return '하 (개략적)';
  return '미도출';
}

export function analyzeDocument({ text, tables, kind }, filename) {
  const cleanText = text.replace(/\s+/g, (m) => (m.includes('\n') ? '\n' : ' '));
  const requiredFields = detectRequiredFields(cleanText);
  const hazardCategories = detectHazardCategories(cleanText);
  const headings = extractHeadings(text);

  return {
    filename,
    kind,
    charCount: text.length,
    headings,
    requiredFields,
    hazardCategories,
    riskEstimationMethod: detectRiskEstimationMethod(cleanText),
    detailLevel: detectDetailLevel(hazardCategories),
    tableCount: tables?.length || 0,
    raCandidates: extractRaCandidates({ text, tables, headings }),
    excerpt: text.trim().slice(0, 800),
  };
}
