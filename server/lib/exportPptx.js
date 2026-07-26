import pptxgen from 'pptxgenjs';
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
  slide.addText(
    [
      { text: docCode ? `[${docCode}]  ` : '', options: { bold: true, color: 'FFFFFF', fontSize: 15 } },
      { text: workName || '(작업명 미입력)', options: { bold: true, color: 'FFFFFF', fontSize: 15 } },
    ],
    { x: TABLE_X + 0.2, y: 0.3, w: TABLE_W - 0.4, h: 0.65, valign: 'middle', fontFace: FONT }
  );
}

function addSectionLabel(slide, text, y) {
  slide.addText(`○  ${text}`, {
    x: TABLE_X, y, w: TABLE_W, h: 0.32, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
}

function addMetaTable(slide, meta, y) {
  const labelOpt = { bold: true, fill: { color: HEADER_GRAY }, align: 'center', valign: 'middle', fontSize: 10.5, fontFace: FONT, border: CELL_BORDER };
  const valueOpt = { align: 'left', valign: 'middle', fontSize: 10.5, fontFace: FONT, border: CELL_BORDER };

  const rows = [
    [
      { text: '부서명', options: labelOpt }, { text: meta.department || '', options: valueOpt },
      { text: '평가대상 공정명', options: labelOpt }, { text: meta.workName || '', options: valueOpt },
      { text: '작성자\n(리더 및 팀원)', options: labelOpt }, { text: meta.writer || '', options: valueOpt },
    ],
    [
      { text: '작성일자', options: labelOpt }, { text: meta.writeDate || '', options: valueOpt },
      { text: '작업 내용', options: labelOpt }, { text: meta.workContent || '', options: valueOpt },
      { text: '승인자', options: labelOpt }, { text: meta.reviewer || '', options: valueOpt },
    ],
    [
      { text: '검토일자', options: labelOpt }, { text: meta.reviewDate || '', options: valueOpt },
      { text: '작업 장소', options: labelOpt }, { text: meta.workLocation || '', options: valueOpt },
      { text: '이행상태\n확인자', options: labelOpt }, { text: meta.confirmer || '', options: valueOpt },
    ],
    [
      { text: '필요 보호구', options: labelOpt },
      { text: meta.requiredPpe || '', options: { ...valueOpt, colspan: 5 } },
    ],
    [
      { text: '필요 장비 / 공구', options: labelOpt },
      { text: meta.requiredEquip || '', options: { ...valueOpt, colspan: 5 } },
    ],
  ];

  const rowH = [0.4, 0.35, 0.4, 0.32, 0.32];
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

function paginateGroups(groups, firstMax, nextMax) {
  const pages = [];
  let current = [];
  let currentRows = 0;

  for (const group of groups) {
    const max = pages.length === 0 ? firstMax : nextMax;
    if (currentRows > 0 && currentRows + group.items.length > max) {
      pages.push(current);
      current = [];
      currentRows = 0;
    }
    current.push(group);
    currentRows += group.items.length;
  }
  if (current.length) pages.push(current);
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

export async function buildPptx(meta, items) {
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'WIDE', width: 13.33, height: 7.5 });
  pptx.layout = 'WIDE';

  const groups = groupByProcessStep(items.filter((i) => i.processStep?.trim() || i.hazardFactor?.trim()));
  const pages = paginateGroups(groups, FIRST_PAGE_ROW_BUDGET, NEXT_PAGE_ROW_BUDGET);

  if (pages.length === 0) {
    const slide = pptx.addSlide();
    addHeaderBanner(slide, meta.docCode, meta.workName);
    addSectionLabel(slide, '작업위험성평가 : 작업안전분석 (JSA : Job Safety Analysis)', 1.1);
    addMetaTable(slide, meta, 1.5);
  } else {
    pages.forEach((pageGroups, pageIdx) => {
      const slide = pptx.addSlide();
      addHeaderBanner(slide, meta.docCode, meta.workName);

      let y = 1.1;
      if (pageIdx === 0) {
        addSectionLabel(slide, '작업위험성평가 : 작업안전분석 (JSA : Job Safety Analysis)', y);
        y += 0.35;
        const metaHeight = addMetaTable(slide, meta, y);
        y += metaHeight + 0.25;
      } else {
        addSectionLabel(slide, '작업 위험성 평가 (Risk Assessment)', y);
        y += 0.4;
      }

      const rows = buildRiskRows(pageGroups);
      slide.addTable(rows, { x: TABLE_X, y, w: TABLE_W, colW: RISK_COL_W, border: CELL_BORDER, autoPage: false });
    });
  }

  return pptx.write({ outputType: 'nodebuffer' });
}
