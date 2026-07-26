import ExcelJS from 'exceljs';
import { calcRiskLevel, calcRiskGrade } from './riskCalc.js';

const HEADER = [
  '공정/작업단계', '세부 작업내용', '유해·위험요인 분류', '유해·위험요인 상세', '관련 근거',
  '빈도(개선전)', '강도(개선전)', '위험성(개선전)', '등급(개선전)',
  '감소대책 유형', '감소대책 내용',
  '빈도(개선후)', '강도(개선후)', '위험성(개선후)', '등급(개선후)',
];

export async function buildXlsx(meta, items) {
  const wb = new ExcelJS.Workbook();
  wb.creator = meta.writer || 'kmk';
  wb.created = new Date();

  const ws = wb.addWorksheet('위험성평가표', { views: [{ state: 'frozen', ySplit: 4 }] });

  ws.mergeCells('A1', 'O1');
  ws.getCell('A1').value = `작업표준 위험성평가서 - ${meta.workName || ''}`;
  ws.getCell('A1').font = { size: 16, bold: true };
  ws.getCell('A1').alignment = { horizontal: 'center' };

  ws.mergeCells('A2', 'D2');
  ws.getCell('A2').value = `부서: ${meta.department || ''}`;
  ws.mergeCells('E2', 'H2');
  ws.getCell('E2').value = `작성자: ${meta.writer || ''}`;
  ws.mergeCells('I2', 'K2');
  ws.getCell('I2').value = `작성일: ${meta.writeDate || ''}`;
  ws.mergeCells('L2', 'O2');
  ws.getCell('L2').value = `평가방법: 3단계 빈도×강도법`;

  ws.addRow([]);
  const headerRow = ws.addRow(HEADER);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2C3E50' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
  });

  for (const item of items) {
    const beforeLevel = calcRiskLevel(item.before?.frequency, item.before?.severity);
    const beforeGrade = calcRiskGrade(beforeLevel);
    const afterLevel = calcRiskLevel(item.after?.frequency, item.after?.severity);
    const afterGrade = calcRiskGrade(afterLevel);

    const row = ws.addRow([
      item.processStep, item.workStep, item.hazardCategory, item.hazardFactor, item.legalBasis,
      item.before?.frequency ?? '', item.before?.severity ?? '', beforeLevel || '', beforeGrade.grade,
      item.countermeasureType, item.countermeasureDesc,
      item.after?.frequency ?? '', item.after?.severity ?? '', afterLevel || '', afterGrade.grade,
    ]);

    row.getCell(9).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${beforeGrade.color}` } };
    row.getCell(15).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${afterGrade.color}` } };
    row.eachCell((cell) => {
      cell.alignment = { vertical: 'middle', wrapText: true };
      cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
    });
  }

  ws.columns.forEach((col, i) => {
    col.width = [16, 20, 16, 26, 16, 8, 8, 10, 8, 14, 26, 8, 8, 10, 8][i] || 14;
  });

  return wb.xlsx.writeBuffer();
}
