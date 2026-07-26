import {
  Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun,
  HeadingLevel, WidthType, AlignmentType, ShadingType, VerticalAlign,
} from 'docx';
import { calcRiskLevel, calcRiskGrade } from './riskCalc.js';

const HEADER = [
  '공정/작업단계', '세부 작업내용', '유해·위험요인', '관련 근거',
  '빈도', '강도', '위험성', '등급',
  '감소대책 유형', '감소대책 내용',
  '빈도', '강도', '위험성', '등급',
];

function headerCell(text) {
  return new TableCell({
    shading: { type: ShadingType.SOLID, color: '2C3E50', fill: '2C3E50' },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text, bold: true, color: 'FFFFFF', size: 16 })] })],
  });
}

function cell(text, opts = {}) {
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.fill ? { type: ShadingType.SOLID, color: opts.fill, fill: opts.fill } : undefined,
    children: [new Paragraph({ alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT, children: [new TextRun({ text: String(text ?? ''), size: 16 })] })],
  });
}

export async function buildDocx(meta, items) {
  const headerRow = new TableRow({ tableHeader: true, children: HEADER.map(headerCell) });

  const rows = items.map((item) => {
    const beforeLevel = calcRiskLevel(item.before?.frequency, item.before?.severity);
    const beforeGrade = calcRiskGrade(beforeLevel);
    const afterLevel = calcRiskLevel(item.after?.frequency, item.after?.severity);
    const afterGrade = calcRiskGrade(afterLevel);

    return new TableRow({
      children: [
        cell(item.processStep),
        cell(item.workStep),
        cell(item.hazardFactor),
        cell(item.legalBasis),
        cell(item.before?.frequency, { center: true }),
        cell(item.before?.severity, { center: true }),
        cell(beforeLevel, { center: true }),
        cell(beforeGrade.grade, { center: true, fill: beforeGrade.color }),
        cell(item.countermeasureType),
        cell(item.countermeasureDesc),
        cell(item.after?.frequency, { center: true }),
        cell(item.after?.severity, { center: true }),
        cell(afterLevel, { center: true }),
        cell(afterGrade.grade, { center: true, fill: afterGrade.color }),
      ],
    });
  });

  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...rows],
  });

  const doc = new Document({
    sections: [
      {
        properties: { page: { size: { orientation: 'landscape' } } },
        children: [
          new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun({ text: `작업표준 위험성평가서`, bold: true })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: meta.workName || '', size: 24 })] }),
          new Paragraph({
            spacing: { after: 300 },
            children: [
              new TextRun({ text: `부서: ${meta.department || '-'}    `, size: 18 }),
              new TextRun({ text: `작성자: ${meta.writer || '-'}    `, size: 18 }),
              new TextRun({ text: `작성일: ${meta.writeDate || '-'}    `, size: 18 }),
              new TextRun({ text: `평가방법: 3단계 빈도×강도법`, size: 18 }),
            ],
          }),
          table,
          new Paragraph({ spacing: { before: 300 }, children: [new TextRun({ text: '※ 감소대책 우선순위: 본질적 안전화 > 공학적 대책 > 관리적 대책 > 개인보호구', italics: true, size: 16 })] }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
