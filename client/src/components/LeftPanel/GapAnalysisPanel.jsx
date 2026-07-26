import { useState } from 'react';
import { useStore } from '../../store/useStore.js';
import { runGapAnalysis as runGapAnalysisApi } from '../../api/client.js';

export default function GapAnalysisPanel() {
  const documents = useStore((s) => s.documents);
  const gapAnalysis = useStore((s) => s.gapAnalysis);
  const setGapAnalysis = useStore((s) => s.setGapAnalysis);
  const addMissingHazardsAsRows = useStore((s) => s.addMissingHazardsAsRows);
  const addExtraItemsAsRows = useStore((s) => s.addExtraItemsAsRows);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleRun() {
    setBusy(true);
    setError(null);
    try {
      const result = await runGapAnalysisApi(documents.map((d) => d.analysis));
      setGapAnalysis(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const metaFields = gapAnalysis?.masterForm.filter((f) => f.group === 'meta') ?? [];

  return (
    <div style={{ marginTop: 20 }}>
      <div className="section-divider">갭 분석 · 마스터 폼 확정</div>
      <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '0 0 10px' }}>
        업로드된 문서들을 새 문서(JSA) 양식과 비교합니다. <strong>새 양식에는 있지만 기존 문서에 없는 항목은 최종 문서에서 제외</strong>되고,
        <strong> 기존 문서에는 있지만 새 양식에 없는 항목</strong>은 오른쪽 신규 문서에 추가할 수 있습니다.
      </p>

      <div className="btn-row" style={{ justifyContent: 'flex-start', marginTop: 0, marginBottom: 12 }}>
        <button className="btn sm primary" onClick={handleRun} disabled={busy}>
          {busy ? <><span className="spinner" /> 분석 중...</> : '갭 분석 실행'}
        </button>
        {error && <span style={{ color: 'var(--danger)', fontSize: 12, alignSelf: 'center' }}>{error}</span>}
      </div>

      {gapAnalysis && (
        <>
          <div className="card">
            <h3 style={{ fontSize: 12.5 }}>
              📋 문서정보 항목 — {metaFields.filter((f) => f.covered).length}/{metaFields.length} 유지, {gapAnalysis.droppedMetaFields.length} 제외
            </h3>
            <div className="gap-list">
              {metaFields.map((f) => (
                <div key={f.key} className={`gap-item ${f.covered ? 'covered' : 'missing'}`} style={{ fontSize: 12 }}>
                  <span>{f.covered ? '✓ 유지' : '✗ 제외'} — {f.label}</span>
                </div>
              ))}
            </div>
          </div>

          {gapAnalysis.extraItems.length > 0 && (
            <div className="card">
              <h3 style={{ fontSize: 12.5 }}>🆕 기존 문서에만 있던 추가 항목 ({gapAnalysis.extraItems.length}건)</h3>
              <div className="gap-list">
                {gapAnalysis.extraItems.map((item, i) => (
                  <div key={i} className="gap-item missing" style={{ fontSize: 12 }}>
                    <span>{item.label}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.source}</span>
                  </div>
                ))}
              </div>
              <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
                <button className="btn sm" onClick={() => addExtraItemsAsRows(gapAnalysis.extraItems)}>
                  신규 문서에 {gapAnalysis.extraItems.length}건 추가 →
                </button>
              </div>
            </div>
          )}

          <div className="card">
            <h3 style={{ fontSize: 12.5 }}>유해·위험요인 커버리지 — {gapAnalysis.coveredHazardCategories.length}/{gapAnalysis.hazardCoverage.length}</h3>
            <div className="chip-row">
              {gapAnalysis.hazardCoverage.map((h) => (
                <span key={h.key} className={`chip ${h.covered ? 'on' : 'off'}`}>{h.covered ? '✓' : '·'} {h.label}</span>
              ))}
            </div>
            {gapAnalysis.missingHazardCategories.length > 0 && (
              <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
                <button className="btn sm" onClick={() => addMissingHazardsAsRows(gapAnalysis.missingHazardCategories)}>
                  누락 {gapAnalysis.missingHazardCategories.length}건 신규 문서에 추가 →
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
