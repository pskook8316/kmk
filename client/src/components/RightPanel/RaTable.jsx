import { useStore } from '../../store/useStore.js';
import { calcRiskLevel, calcRiskGrade, FREQUENCY_LEVELS, SEVERITY_LEVELS, COUNTERMEASURE_TYPES } from '../../lib/riskCalc.js';
import { HAZARD_CATEGORY_LABELS } from '../../lib/hazardCategories.js';

function RiskPill({ level }) {
  const g = calcRiskGrade(level);
  return <span className="risk-pill" style={{ background: g.color }}>{level || '-'} {g.grade !== '-' ? `(${g.grade})` : ''}</span>;
}

export default function RaTable({ mode = 'sop' }) {
  const raItems = useStore((s) => s.raItems);
  const updateRaItem = useStore((s) => s.updateRaItem);
  const updateRaItemNested = useStore((s) => s.updateRaItemNested);
  const removeRaItem = useStore((s) => s.removeRaItem);
  const addRaItem = useStore((s) => s.addRaItem);

  const showScoring = mode === 'full';

  return (
    <div className="ra-table-wrap">
      <table className="ra-table">
        <thead>
          <tr>
            <th style={{ minWidth: 130 }}>공정/작업단계</th>
            <th style={{ minWidth: 160 }}>세부 작업내용</th>
            <th style={{ minWidth: 140 }}>유해·위험요인 분류</th>
            <th style={{ minWidth: 180 }}>유해·위험요인 상세</th>
            <th style={{ minWidth: 130 }}>관련 근거</th>
            {showScoring && (
              <>
                <th style={{ minWidth: 70 }}>빈도</th>
                <th style={{ minWidth: 70 }}>강도</th>
                <th style={{ minWidth: 90 }}>위험성(개선전)</th>
                <th style={{ minWidth: 150 }}>감소대책 유형</th>
                <th style={{ minWidth: 200 }}>감소대책 내용</th>
                <th style={{ minWidth: 70 }}>빈도</th>
                <th style={{ minWidth: 70 }}>강도</th>
                <th style={{ minWidth: 90 }}>위험성(개선후)</th>
              </>
            )}
            <th style={{ width: 36 }} />
          </tr>
        </thead>
        <tbody>
          {raItems.map((item) => {
            const beforeLevel = calcRiskLevel(item.before.frequency, item.before.severity);
            const afterLevel = calcRiskLevel(item.after.frequency, item.after.severity);
            const missingHazard = !item.hazardFactor?.trim();
            return (
              <tr key={item.id}>
                <td><input value={item.processStep} placeholder="예: 원료 투입" onChange={(e) => updateRaItem(item.id, { processStep: e.target.value })} /></td>
                <td><input value={item.workStep} placeholder="예: 호퍼에 원료 투입" onChange={(e) => updateRaItem(item.id, { workStep: e.target.value })} /></td>
                <td>
                  <select value={item.hazardCategory} onChange={(e) => updateRaItem(item.id, { hazardCategory: e.target.value })}>
                    <option value="">선택</option>
                    {HAZARD_CATEGORY_LABELS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </td>
                <td>
                  <textarea
                    style={missingHazard ? { background: 'var(--danger-bg)', borderColor: '#ffd4d1' } : undefined}
                    value={item.hazardFactor}
                    placeholder="예: 회전체에 손이 끼일 위험"
                    onChange={(e) => updateRaItem(item.id, { hazardFactor: e.target.value })}
                  />
                </td>
                <td><input value={item.legalBasis} placeholder="예: 산안기준 규칙 제87조" onChange={(e) => updateRaItem(item.id, { legalBasis: e.target.value })} /></td>

                {showScoring && (
                  <>
                    <td className="group-before">
                      <select value={item.before.frequency} onChange={(e) => updateRaItemNested(item.id, 'before', { frequency: Number(e.target.value) })}>
                        {FREQUENCY_LEVELS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                      </select>
                    </td>
                    <td className="group-before">
                      <select value={item.before.severity} onChange={(e) => updateRaItemNested(item.id, 'before', { severity: Number(e.target.value) })}>
                        {SEVERITY_LEVELS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="group-before" style={{ textAlign: 'center' }}><RiskPill level={beforeLevel} /></td>

                    <td>
                      <select value={item.countermeasureType} onChange={(e) => updateRaItem(item.id, { countermeasureType: e.target.value })}>
                        {COUNTERMEASURE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </td>
                    <td><textarea value={item.countermeasureDesc} placeholder="예: 방호덮개 설치 및 인터록 적용" onChange={(e) => updateRaItem(item.id, { countermeasureDesc: e.target.value })} /></td>

                    <td className="group-after">
                      <select value={item.after.frequency} onChange={(e) => updateRaItemNested(item.id, 'after', { frequency: Number(e.target.value) })}>
                        {FREQUENCY_LEVELS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                      </select>
                    </td>
                    <td className="group-after">
                      <select value={item.after.severity} onChange={(e) => updateRaItemNested(item.id, 'after', { severity: Number(e.target.value) })}>
                        {SEVERITY_LEVELS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="group-after" style={{ textAlign: 'center' }}><RiskPill level={afterLevel} /></td>
                  </>
                )}

                <td style={{ textAlign: 'center' }}>
                  <button className="icon-btn" onClick={() => removeRaItem(item.id)}>✕</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div style={{ padding: 10 }}>
        <button className="btn sm" onClick={() => addRaItem()}>+ 행 추가</button>
      </div>
    </div>
  );
}
