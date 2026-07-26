import pptxgen from 'pptxgenjs';
import { calcRiskLevel, calcRiskGrade } from './riskCalc.js';

const ROWS_PER_SLIDE = 5;
const NAVY = '2C3E50';

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export async function buildPptx(meta, items) {
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'WIDE', width: 13.33, height: 7.5 });
  pptx.layout = 'WIDE';

  // 표지
  const title = pptx.addSlide();
  title.background = { color: NAVY };
  title.addText('작업표준 위험성평가서', { x: 0.5, y: 2.6, w: 12.3, h: 1, fontSize: 40, bold: true, color: 'FFFFFF', align: 'center' });
  title.addText(meta.workName || '', { x: 0.5, y: 3.6, w: 12.3, h: 0.7, fontSize: 22, color: 'FFFFFF', align: 'center' });
  title.addText(
    `부서: ${meta.department || '-'}   |   작성자: ${meta.writer || '-'}   |   작성일: ${meta.writeDate || '-'}`,
    { x: 0.5, y: 4.5, w: 12.3, h: 0.5, fontSize: 14, color: 'D0D7DE', align: 'center' }
  );
  title.addText('평가방법: 표준 3단계 위험성평가법 (빈도 × 강도)', { x: 0.5, y: 5.0, w: 12.3, h: 0.5, fontSize: 14, color: 'D0D7DE', align: 'center' });

  // 요약 슬라이드
  const gradeCounts = { 상: 0, 중: 0, 하: 0 };
  for (const item of items) {
    const lvl = calcRiskLevel(item.before?.frequency, item.before?.severity);
    const g = calcRiskGrade(lvl).grade;
    if (gradeCounts[g] !== undefined) gradeCounts[g] += 1;
  }
  const summary = pptx.addSlide();
  summary.addText('개선 전 위험성 등급 요약', { x: 0.5, y: 0.4, w: 12, h: 0.6, fontSize: 24, bold: true, color: NAVY });
  summary.addTable(
    [
      [{ text: '등급', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF' } },
       { text: '건수', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF' } },
       { text: '조치기준', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF' } }],
      ['상 (위험성 6~9)', String(gradeCounts['상']), '즉시 개선 / 작업중지 검토'],
      ['중 (위험성 3~4)', String(gradeCounts['중']), '개선계획 수립 후 조치'],
      ['하 (위험성 1~2)', String(gradeCounts['하']), '현 상태 유지(수용 가능)'],
    ],
    { x: 0.5, y: 1.3, w: 8, colW: [3, 2, 3], fontSize: 14, border: { type: 'solid', color: 'CCCCCC' } }
  );

  // 상세 항목 슬라이드
  const groups = chunk(items, ROWS_PER_SLIDE);
  const header = ['공정/단계', '유해·위험요인', '개선전(빈도×강도=위험성/등급)', '감소대책', '개선후(위험성/등급)'].map((t) => ({
    text: t,
    options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', fontSize: 11, align: 'center' },
  }));

  groups.forEach((group, gi) => {
    const slide = pptx.addSlide();
    slide.addText(`상세 위험성평가 (${gi + 1}/${groups.length})`, { x: 0.5, y: 0.3, w: 12, h: 0.5, fontSize: 20, bold: true, color: NAVY });

    const rows = [header];
    for (const item of group) {
      const beforeLevel = calcRiskLevel(item.before?.frequency, item.before?.severity);
      const beforeGrade = calcRiskGrade(beforeLevel);
      const afterLevel = calcRiskLevel(item.after?.frequency, item.after?.severity);
      const afterGrade = calcRiskGrade(afterLevel);
      rows.push([
        { text: `${item.processStep || ''}\n${item.workStep || ''}`, options: { fontSize: 10 } },
        { text: item.hazardFactor || '', options: { fontSize: 10 } },
        {
          text: `${item.before?.frequency ?? '-'} × ${item.before?.severity ?? '-'} = ${beforeLevel || '-'} (${beforeGrade.grade})`,
          options: { fontSize: 10, fill: { color: beforeGrade.color }, color: '1A1A1A', align: 'center' },
        },
        { text: `[${item.countermeasureType || '-'}]\n${item.countermeasureDesc || ''}`, options: { fontSize: 10 } },
        {
          text: `${item.after?.frequency ?? '-'} × ${item.after?.severity ?? '-'} = ${afterLevel || '-'} (${afterGrade.grade})`,
          options: { fontSize: 10, fill: { color: afterGrade.color }, color: '1A1A1A', align: 'center' },
        },
      ]);
    }

    slide.addTable(rows, {
      x: 0.4, y: 1.0, w: 12.5, colW: [2.3, 2.7, 2.8, 2.9, 2.0],
      border: { type: 'solid', color: 'CCCCCC', pt: 0.5 },
      autoPage: false,
      valign: 'middle',
    });
  });

  return pptx.write({ outputType: 'nodebuffer' });
}
