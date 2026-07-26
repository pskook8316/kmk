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

// PPT 내보내기와 동일한 페이지 분할 규칙 (server/lib/exportPptx.js와 값 일치)
const FIRST_PAGE_ROW_BUDGET = 4;
const NEXT_PAGE_ROW_BUDGET = 8;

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

// 작업단계 그룹이 한 페이지에 다 안 들어가면 중간에 쪼개서, 남은 항목을 다음 페이지 표
// 맨 위에 같은 작업단계 이름으로 이어서 표시한다 (PPT 내보내기와 동일한 로직).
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

function HeaderBanner({ meta }) {
  return (
    <div className="preview-banner">
      <span>{meta.docCode ? `[${meta.docCode}]  ` : ''}{meta.workName || '(작업명 미입력)'}</span>
      <div className="preview-banner-swoosh" />
    </div>
  );
}

function MetaTable({ meta, pairFields, fullWidthFields }) {
  if (pairFields.length === 0 && fullWidthFields.length === 0) {
    return (
      <div className="empty-hint" style={{ marginBottom: 16 }}>
        갭 분석 결과 기존 문서에 근거가 있는 문서정보 항목이 없어 정보표가 생략됩니다.
      </div>
    );
  }
  return (
    <table className="preview-meta-table">
      <tbody>
        {Array.from({ length: Math.ceil(pairFields.length / 3) }).map((_, rowIdx) => (
          <tr key={rowIdx}>
            {pairFields.slice(rowIdx * 3, rowIdx * 3 + 3).map((f) => (
              <Fragment key={f.key}>
                <th>{f.label}</th>
                <td>{meta[f.key] || ''}</td>
              </Fragment>
            ))}
          </tr>
        ))}
        {fullWidthFields.map((f) => (
          <tr key={f.key}>
            <th>{f.label}</th>
            <td colSpan={5}>{meta[f.key] || ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RiskTable({ pageGroups }) {
  return (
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
        {pageGroups.map((group, gi) =>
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
  );
}

export default function DocumentPreview() {
  const meta = useStore((s) => s.meta);
  const raItems = useStore((s) => s.raItems);
  const gapAnalysis = useStore((s) => s.gapAnalysis);

  const includeKeys = gapAnalysis ? gapAnalysis.finalMetaFieldKeys : null;
  const isIncluded = (key) => !includeKeys || includeKeys.includes(key);
  const pairFields = META_FIELDS.filter((f) => isIncluded(f.key));
  const fullWidthFields = FULL_WIDTH_FIELDS.filter((f) => isIncluded(f.key));

  const items = raItems.filter((i) => i.processStep?.trim() || i.hazardFactor?.trim());
  const groups = groupByProcessStep(items);
  const pages = paginateItemsByRows(groups, FIRST_PAGE_ROW_BUDGET, NEXT_PAGE_ROW_BUDGET);

  if (pages.length === 0) {
    return (
      <div className="preview-page">
        <HeaderBanner meta={meta} />
        <div className="preview-section-label">○ 작업위험성평가 : 작업안전분석 (JSA : Job Safety Analysis)</div>
        <MetaTable meta={meta} pairFields={pairFields} fullWidthFields={fullWidthFields} />
        <div className="empty-hint">아직 작성된 위험성평가 항목이 없습니다. 아래 표에 작업단계와 유해요인을 입력하세요.</div>
      </div>
    );
  }

  return (
    <>
      {pages.map((pageGroups, pageIdx) => (
        <div className="preview-page" key={pageIdx} style={{ marginBottom: pageIdx < pages.length - 1 ? 20 : 0 }}>
          <HeaderBanner meta={meta} />
          <div className="preview-section-label">
            {pageIdx === 0
              ? '○ 작업위험성평가 : 작업안전분석 (JSA : Job Safety Analysis)'
              : '○ 작업 위험성 평가 (Risk Assessment)'}
          </div>
          {pageIdx === 0 && <MetaTable meta={meta} pairFields={pairFields} fullWidthFields={fullWidthFields} />}
          <RiskTable pageGroups={pageGroups} />
        </div>
      ))}
      {pages.length > 1 && (
        <p className="preview-note">
          ※ 표가 한 페이지에 다 들어가지 않아 "작업위험성평가(JSA)"와 "작업 위험성 평가(Risk Assessment)" 두 구간으로 자동 분할되었습니다.
          잘린 작업단계는 다음 표 맨 위에 같은 이름으로 이어서 표시됩니다. (PPT 내보내기와 동일)
        </p>
      )}
    </>
  );
}
