import { useMemo, useState } from 'react';
import { useStore } from '../../store/useStore.js';

export default function RaCandidatesPanel() {
  const documents = useStore((s) => s.documents);
  const raItems = useStore((s) => s.raItems);
  const addRaCandidateRow = useStore((s) => s.addRaCandidateRow);
  const removeRaCandidateRow = useStore((s) => s.removeRaCandidateRow);
  const addAllRaCandidates = useStore((s) => s.addAllRaCandidates);
  const [selectedStep, setSelectedStep] = useState('');

  const allCandidates = useMemo(() => {
    const seen = new Set();
    const list = [];
    documents.forEach((doc) => {
      (doc.analysis.raCandidates || []).forEach((c) => {
        const key = `${c.processStep}|||${c.hazardFactor}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({ ...c, source: doc.filename });
        }
      });
    });
    return list;
  }, [documents]);

  const stepNames = useMemo(
    () => [...new Set(allCandidates.map((c) => c.processStep))],
    [allCandidates]
  );

  if (allCandidates.length === 0) return null;

  const isAdded = (c) => raItems.some((i) => i.processStep === c.processStep && i.hazardFactor === c.hazardFactor);
  const visible = selectedStep ? allCandidates.filter((c) => c.processStep === selectedStep) : allCandidates;
  const addedCount = allCandidates.filter(isAdded).length;

  return (
    <div className="card">
      <h3>📑 기존 문서에서 자동 추출된 작업단계 · 유해요인 · 안전작업대책 ({allCandidates.length}건 중 {addedCount}건 반영)</h3>
      <p className="step-desc" style={{ margin: '0 0 10px' }}>
        업로드한 문서를 분석해 찾아낸 작업단계·유해요인·안전작업대책입니다. 작업단계를 선택해 관련 항목만 보고, 표에 추가하거나 뺄 수 있습니다.
        안전작업대책이 문서에서 함께 발견된 경우 자동으로 채워집니다.
      </p>

      <div className="field" style={{ maxWidth: 320, marginBottom: 12 }}>
        <label>작업단계 선택</label>
        <select value={selectedStep} onChange={(e) => setSelectedStep(e.target.value)}>
          <option value="">전체 보기 ({allCandidates.length}건)</option>
          {stepNames.map((s) => (
            <option key={s} value={s}>{s} ({allCandidates.filter((c) => c.processStep === s).length}건)</option>
          ))}
        </select>
      </div>

      <div className="gap-list">
        {visible.map((c, i) => {
          const added = isAdded(c);
          return (
            <div key={i} className={`gap-item ${added ? 'covered' : 'missing'}`} style={{ alignItems: 'flex-start' }}>
              <span>
                <strong>{c.processStep}</strong> — {c.hazardFactor}
                {c.countermeasureDesc && (
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>
                    ↳ 대책: {c.countermeasureDesc}
                  </div>
                )}
              </span>
              <button className="btn sm" onClick={() => (added ? removeRaCandidateRow(c) : addRaCandidateRow(c))}>
                {added ? '표에서 제거' : '표에 추가'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
        <button className="btn primary sm" onClick={() => addAllRaCandidates(allCandidates)}>
          전체 {allCandidates.length}건 위험성평가표에 자동 작성 →
        </button>
      </div>
    </div>
  );
}
