import pptxgen from 'pptxgenjs';
import JSZip from 'jszip';
import { calcRiskLevel, calcRiskGrade } from './riskCalc.js';

const NAVY = '13315C';
const ACCENT_BLUE = '3E7FD1';
const HEADER_GRAY = 'D9D9D9';
const HIGHLIGHT = 'FFFF00';
const FONT = 'Malgun Gothic';

const CELL_BORDER = { type: 'solid', color: 'BFBFBF', pt: 0.75 };

const META_COL_W = [1.6, 2.9, 1.9, 2.5, 1.5, 1.2]; // sums to 11.6
const RISK_COL_W = [1.3, 2.9, 3.6, 0.7, 0.7, 0.8, 0.7, 0.9]; // sums to 11.6
const TABLE_X = 0.35;
const TABLE_W = 11.6;

const FIRST_PAGE_ROW_BUDGET = 4; // header banner + meta table already fill most of the slide
const NEXT_PAGE_ROW_BUDGET = 8;

function addHeaderBanner(slide, docCode, workName) {
  slide.addShape('rect', { x: TABLE_X, y: 0.3, w: TABLE_W, h: 0.65, fill: { color: NAVY }, line: { type: 'none' } });
  slide.addShape('parallelogram', {
    x: TABLE_X + TABLE_W - 2.9, y: 0.3, w: 2.9, h: 0.65,
    fill: { color: ACCENT_BLUE, transparency: 35 }, line: { type: 'none' },
  });
  // NOTE: pptxgenjs emits one <a:pPr> per run when given a multi-run text array,
  // which produces a paragraph with more than one <a:pPr> -- invalid OOXML. Since
  // both parts share identical formatting anyway, use a single combined string
  // (one run) instead of an array of runs.
  const title = docCode ? `[${docCode}]  ${workName || '(작업명 미입력)'}` : (workName || '(작업명 미입력)');
  slide.addText(title, {
    x: TABLE_X + 0.2, y: 0.3, w: TABLE_W - 0.4, h: 0.65, valign: 'middle',
    bold: true, color: 'FFFFFF', fontSize: 15, fontFace: FONT,
  });
}

function addSectionLabel(slide, text, y) {
  slide.addText(`○  ${text}`, {
    x: TABLE_X, y, w: TABLE_W, h: 0.32, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
}

// 3열(라벨,값) 페어로 묶이는 필드. 이 순서가 문서정보표의 배치 순서가 된다.
const META_PAIR_FIELDS = [
  { key: 'department', label: '부서명' },
  { key: 'workName', label: '평가대상 공정명' },
  { key: 'writer', label: '작성자\n(리더 및 팀원)' },
  { key: 'writeDate', label: '작성일자' },
  { key: 'workContent', label: '작업 내용' },
  { key: 'reviewer', label: '승인자' },
  { key: 'reviewDate', label: '검토일자' },
  { key: 'workLocation', label: '작업 장소' },
  { key: 'confirmer', label: '이행상태\n확인자' },
];
// 전체 폭(라벨+값)을 쓰는 필드
const META_FULL_WIDTH_FIELDS = [
  { key: 'requiredPpe', label: '필요 보호구' },
  { key: 'requiredEquip', label: '필요 장비 / 공구' },
];

// includeKeys가 null이면 전체 필드 표시, 배열이면 그 키에 해당하는 필드만 표시
// (갭 분석 결과 기존 문서 어디에도 없는 필드는 최종 문서에서 제외됨)
function addMetaTable(slide, meta, y, includeKeys) {
  const labelOpt = { bold: true, fill: { color: HEADER_GRAY }, align: 'center', valign: 'middle', fontSize: 10.5, fontFace: FONT, border: CELL_BORDER };
  const valueOpt = { align: 'left', valign: 'middle', fontSize: 10.5, fontFace: FONT, border: CELL_BORDER };

  const isIncluded = (key) => !includeKeys || includeKeys.includes(key);
  const pairFields = META_PAIR_FIELDS.filter((f) => isIncluded(f.key));
  const fullWidthFields = META_FULL_WIDTH_FIELDS.filter((f) => isIncluded(f.key));

  const rows = [];
  for (let i = 0; i < pairFields.length; i += 3) {
    const chunk = pairFields.slice(i, i + 3);
    const row = [];
    let usedCols = 0;
    chunk.forEach((field, idx) => {
      row.push({ text: field.label, options: labelOpt });
      usedCols += 1;
      const isLast = idx === chunk.length - 1;
      // last value cell in a short (partial) row absorbs the remaining columns so the row still totals 6
      const span = isLast ? Math.max(1, 6 - usedCols) : 1;
      row.push({ text: meta[field.key] || '', options: span > 1 ? { ...valueOpt, colspan: span } : valueOpt });
      usedCols += span;
    });
    rows.push(row);
  }
  for (const field of fullWidthFields) {
    rows.push([
      { text: field.label, options: labelOpt },
      { text: meta[field.key] || '', options: { ...valueOpt, colspan: 5 } },
    ]);
  }

  if (rows.length === 0) return 0;

  const rowH = rows.map((r) => (r.length <= 2 ? 0.32 : 0.4));
  slide.addTable(rows, { x: TABLE_X, y, w: TABLE_W, colW: META_COL_W, rowH, border: CELL_BORDER, autoPage: false });
  return rowH.reduce((a, b) => a + b, 0);
}

function groupByProcessStep(items) {
  const groups = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    const step = item.processStep?.trim() || '(미지정)';
    if (last && last.processStep === step) {
      last.items.push(item);
    } else {
      groups.push({ processStep: step, items: [item] });
    }
  }
  return groups;
}

// Paginates by individual row, not whole group: when a group's rows don't all fit
// on the current page, it splits mid-group and repeats the same 작업단계 label
// (with its own rowspan) at the top of the continuation page -- matching the
// reference document, where "2. 유해화학물질 유출시" appears once at the bottom of the
// first (JSA) table with 1 row, then again at the top of the second (Risk
// Assessment) table with its remaining rows.
function paginateItemsByRows(groups, firstMax, nextMax) {
  const pages = [];
  let currentPage = [];
  let currentRows = 0;

  function startNewPage() {
    if (currentPage.length) pages.push(currentPage);
    currentPage = [];
    currentRows = 0;
  }

  for (const group of groups) {
    let remaining = group.items.slice();
    while (remaining.length > 0) {
      const effectiveBudget = pages.length === 0 ? firstMax : nextMax;
      const spaceLeft = effectiveBudget - currentRows;
      if (spaceLeft <= 0) {
        startNewPage();
        continue;
      }
      const take = Math.min(spaceLeft, remaining.length);
      currentPage.push({ processStep: group.processStep, items: remaining.slice(0, take) });
      currentRows += take;
      remaining = remaining.slice(take);
      if (remaining.length > 0) startNewPage();
    }
  }
  if (currentPage.length) pages.push(currentPage);
  return pages;
}

function numCell(value) {
  return { text: value === undefined || value === null ? '' : String(value), options: { bold: true, align: 'center', valign: 'middle', fontSize: 11, fontFace: FONT, border: CELL_BORDER } };
}

function highlightCell(text) {
  return {
    text: [{ text: text || '', options: { highlight: HIGHLIGHT } }],
    options: { fontSize: 10.5, valign: 'middle', fontFace: FONT, border: CELL_BORDER },
  };
}

function buildRiskHeaderRow() {
  const headers = ['작업단계\n(Step)', '유해/위험요인\n(Hazard)', '안전작업대책\n(Control)', '빈도', '강도', '위험도', '등급', '조치\n확인'];
  return headers.map((h) => ({
    text: h,
    options: { bold: true, fill: { color: HEADER_GRAY }, align: 'center', valign: 'middle', fontSize: 10.5, fontFace: FONT, border: CELL_BORDER },
  }));
}

function buildRiskRows(pageGroups) {
  const rows = [buildRiskHeaderRow()];

  for (const group of pageGroups) {
    group.items.forEach((item, idx) => {
      const beforeLevel = calcRiskLevel(item.before?.frequency, item.before?.severity);
      const beforeGrade = calcRiskGrade(beforeLevel);
      const row = [];

      if (idx === 0) {
        row.push({
          text: group.processStep,
          options: {
            bold: true, align: 'center', valign: 'middle', fontSize: 11, fontFace: FONT,
            border: CELL_BORDER, rowspan: group.items.length,
          },
        });
      }

      row.push(highlightCell(item.hazardFactor));
      row.push(highlightCell(item.countermeasureDesc));
      row.push(numCell(item.before?.frequency));
      row.push(numCell(item.before?.severity));
      row.push(numCell(beforeLevel || ''));
      row.push({
        text: beforeGrade.grade,
        options: {
          bold: true, align: 'center', valign: 'middle', fontSize: 11, fontFace: FONT,
          color: beforeGrade.color.replace('#', ''), border: CELL_BORDER,
        },
      });
      row.push({ text: '', options: { border: CELL_BORDER } });

      rows.push(row);
    });
  }
  return rows;
}

export async function buildPptx(meta, items, includeMetaKeys = null) {
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'WIDE', width: 13.33, height: 7.5 });
  pptx.layout = 'WIDE';

  const groups = groupByProcessStep(items.filter((i) => i.processStep?.trim() || i.hazardFactor?.trim()));
  const pages = paginateItemsByRows(groups, FIRST_PAGE_ROW_BUDGET, NEXT_PAGE_ROW_BUDGET);

  if (pages.length === 0) {
    const slide = pptx.addSlide();
    addHeaderBanner(slide, meta.docCode, meta.workName);
    addSectionLabel(slide, '작업위험성평가 : 작업안전분석 (JSA : Job Safety Analysis)', 1.1);
    addMetaTable(slide, meta, 1.5, includeMetaKeys);
  } else {
    pages.forEach((pageGroups, pageIdx) => {
      const slide = pptx.addSlide();
      addHeaderBanner(slide, meta.docCode, meta.workName);

      let y = 1.1;
      if (pageIdx === 0) {
        addSectionLabel(slide, '작업위험성평가 : 작업안전분석 (JSA : Job Safety Analysis)', y);
        y += 0.35;
        const metaHeight = addMetaTable(slide, meta, y, includeMetaKeys);
        y += metaHeight + 0.25;
      } else {
        addSectionLabel(slide, '작업 위험성 평가 (Risk Assessment)', y);
        y += 0.4;
      }

      const rows = buildRiskRows(pageGroups);
      slide.addTable(rows, { x: TABLE_X, y, w: TABLE_W, colW: RISK_COL_W, border: CELL_BORDER, autoPage: false });
    });
  }

  const rawBuffer = await pptx.write({ outputType: 'nodebuffer' });
  return sanitizePptx(rawBuffer);
}

// pptxgenjs 3.12.0 ships several packaging bugs that make PowerPoint flag the file as
// needing repair (confirmed against our own output, and matches gitbrent/PptxGenJS#1449):
//
// 1. [Content_Types].xml registers a "/ppt/slideMasters/slideMasterN.xml" Override per
//    *slide* (N = slide index+1) instead of per actual slide master file, but the
//    library only ever writes a single slideMaster1.xml. Any presentation with 2+
//    slides ends up with dangling overrides pointing at slideMaster2.xml, etc. that
//    don't exist in the package.
// 2. notesMaster1.xml is generated with 6 placeholder shapes that PowerPoint considers
//    malformed (and strips during its own repair pass), and we never use presenter
//    notes anyway -- simplest fix is to drop the whole notes subsystem (notesMaster +
//    notesSlides + every reference to them) rather than patch the malformed XML.
// 3. Empty ppt/charts/ and ppt/embeddings/ directories are created even when no chart
//    or embedded object is used.
//
// This strips all three so the package only contains parts we actually use, and only
// references parts that actually exist.
async function sanitizePptx(buffer) {
  const zip = await JSZip.loadAsync(buffer);

  zip.remove('ppt/charts');
  zip.remove('ppt/embeddings');
  zip.remove('ppt/notesMasters');
  zip.remove('ppt/notesSlides');

  let presentationXml = await zip.file('ppt/presentation.xml').async('string');
  presentationXml = presentationXml.replace(/<p:notesMasterIdLst>.*?<\/p:notesMasterIdLst>/s, '');
  zip.file('ppt/presentation.xml', presentationXml);

  let presRels = await zip.file('ppt/_rels/presentation.xml.rels').async('string');
  presRels = presRels.replace(/<Relationship[^>]*Type="[^"]*\/notesMaster"[^>]*\/>/g, '');
  zip.file('ppt/_rels/presentation.xml.rels', presRels);

  const slideRelsPaths = Object.keys(zip.files).filter((p) => /^ppt\/slides\/_rels\/slide\d+\.xml\.rels$/.test(p));
  for (const relsPath of slideRelsPaths) {
    let xml = await zip.file(relsPath).async('string');
    xml = xml.replace(/<Relationship[^>]*Type="[^"]*\/notesSlide"[^>]*\/>/g, '');
    zip.file(relsPath, xml);
  }

  const path = '[Content_Types].xml';
  let contentTypesXml = await zip.file(path).async('string');
  contentTypesXml = contentTypesXml.replace(/<Override PartName="\/ppt\/notesMasters\/[^"]*"[^>]*\/>/g, '');
  contentTypesXml = contentTypesXml.replace(/<Override PartName="\/ppt\/notesSlides\/[^"]*"[^>]*\/>/g, '');

  // Generic safety net: after all removals, drop any remaining Override whose
  // PartName doesn't correspond to an actual part left in the zip (catches bug #1
  // above and any other dangling reference we haven't seen yet).
  const existingParts = new Set(
    Object.keys(zip.files).filter((p) => !zip.files[p].dir).map((p) => `/${p}`)
  );
  contentTypesXml = contentTypesXml.replace(/<Override PartName="([^"]+)"[^>]*\/>/g, (tag, partName) => (
    existingParts.has(partName) ? tag : ''
  ));
  zip.file(path, contentTypesXml);

  return zip.generateAsync({ type: 'nodebuffer' });
}
