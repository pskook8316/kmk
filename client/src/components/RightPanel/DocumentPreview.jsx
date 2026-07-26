import { Fragment } from 'react';
import { useStore } from '../../store/useStore.js';
import { calcRiskLevel, calcRiskGrade } from '../../lib/riskCalc.js';

const META_FIELDS = [
  { key: 'department', label: '부서명' },
  { key: 'workName', label: '평가대상 공정명' },
  { key: 'writer', label: '작성자(리더 및 팀원)' },
  { key: 'writeDate', label: '작성일자' },
  { key: 'workContent', label: '작업 내용' },
  { key: 'reviewer', label: '승인자' },
  { key: 'reviewDate', label: '검토일자' },
  { key: 'workLocation', label: '작업 장소' },
  { key: 'confirmer', label: '이행상태 확인자' },
];
const FULL_WIDTH_FIELDS = [
  { key: 'requiredPpe', label: '필요 보호구' },
  { key: 'requiredEquip', label: '필요 장비 / 공구' },
];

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

export default function DocumentPreview() {
  const meta = useStore((s) => s.meta);
  const raItems = useStore((s) => s.raItems);
  const gapAnalysis = useStore((s) => s.gapAnalysis);

  const includeKeys = gapAnalysis ? gapAnalysis.finalMetaFieldKeys : null;
  const isIncluded = (key) => !includeKeys || includeKeys.includes(key);
  const visiblePairFields = META_FIELDS.filter((f) => isIncluded(f.key));
  const visibleFullWidthFields = FULL_WIDTH_FIELDS.filter((f) => isIncluded(f.key));

  const items = raItems.filter((i) => i.processStep?.trim() || i.hazardFactor?.trim());
  const groups = groupByProcessStep(items);

  return (
    <div className="preview-page">
      <div className="preview-banner">
        <span>{meta.docCode ? `[${meta.docCode}]  ` : ''}{meta.workName || '(작업명 미입력)'}</span>
        <div className="preview-banner-swoosh" />
      </div>

      <div className="preview-section-label">○ 작업위험성평가 : 작업안전분석 (JSA : Job Safety Analysis)</div>

      {(visiblePairFields.length > 0 || visibleFullWidthFields.length > 0) ? (
        <table className="preview-meta-table">
          <tbody>
            {Array.from({ length: Math.ceil(visiblePairFields.length / 3) }).map((_, rowIdx) => (
              <tr key={rowIdx}>
                {visiblePairFields.slice(rowIdx * 3, rowIdx * 3 + 3).map((f) => (
                  <Fragment key={f.key}>
                    <th>{f.label}</th>
                    <td>{meta[f.key] || ''}</td>
                  </Fragment>
                ))}
              </tr>
            ))}
            {visibleFullWidthFields.map((f) => (
              <tr key={f.key}>
                <th>{f.label}</th>
                <td colSpan={5}>{meta[f.key] || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-hint" style={{ marginBottom: 16 }}>
          갭 분석 결과 기존 문서에 근거가 있는 문서정보 항목이 없어 정보표가 생략됩니다.
        </div>
      )}

      {groups.length === 0 ? (
        <div className="empty-hint">아직 작성된 위험성평가 항목이 없습니다. 아래 표에 작업단계와 유해요인을 입력하세요.</div>
      ) : (
        <table className="preview-risk-table">
          <thead>
            <tr>
              <th style={{ width: '11%' }}>작업단계(Step)</th>
              <th style={{ width: '21%' }}>유해/위험요인(Hazard)</th>
              <th style={{ width: '28%' }}>안전작업대책(Control)</th>
              <th style={{ width: '6%' }}>빈도</th>
              <th style={{ width: '6%' }}>강도</th>
              <th style={{ width: '7%' }}>위험도</th>
              <th style={{ width: '6%' }}>등급</th>
              <th style={{ width: '7%' }}>조치확인</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group, gi) =>
              group.items.map((item, idx) => {
                const level = calcRiskLevel(item.before?.frequency, item.before?.severity);
                const grade = calcRiskGrade(level);
                return (
                  <tr key={`${gi}-${idx}`}>
                    {idx === 0 && <td rowSpan={group.items.length} className="preview-step-cell">{group.processStep}</td>}
                    <td><mark>{item.hazardFactor}</mark></td>
                    <td><mark>{item.countermeasureDesc}</mark></td>
                    <td className="preview-num">{item.before?.frequency ?? ''}</td>
                    <td className="preview-num">{item.before?.severity ?? ''}</td>
                    <td className="preview-num">{level || ''}</td>
                    <td className="preview-num" style={{ color: grade.color, fontWeight: 800 }}>{grade.grade}</td>
                    <td />
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      )}

      {groups.length > 0 && (
        <p className="preview-note">
          ※ PPT로 내보내면 표가 한 페이지에 다 안 들어갈 경우, "작업위험성평가(JSA)"와 "작업 위험성 평가(Risk Assessment)" 두 구간으로 자동 분할되며
          잘린 작업단계는 다음 페이지에 같은 이름으로 이어서 표시됩니다.
        </p>
      )}
    </div>
  );
}
