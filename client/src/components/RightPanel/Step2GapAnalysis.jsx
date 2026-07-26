import { useState } from 'react';
import { useStore } from '../../store/useStore.js';
import { runGapAnalysis as runGapAnalysisApi } from '../../api/client.js';

export default function Step2GapAnalysis() {
  const documents = useStore((s) => s.documents);
  const gapAnalysis = useStore((s) => s.gapAnalysis);
  const setGapAnalysis = useStore((s) => s.setGapAnalysis);
  const addMissingHazardsAsRows = useStore((s) => s.addMissingHazardsAsRows);
  const addExtraItemsAsRows = useStore((s) => s.addExtraItemsAsRows);
  const setActiveStep = useStore((s) => s.setActiveStep);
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
  const tableFields = gapAnalysis?.masterForm.filter((f) => f.group === 'table') ?? [];

  return (
    <div className="step-content">
      <h1 className="step-title">Step 2. 갭 분석 및 마스터 폼 확정</h1>
      <p className="step-desc">
        업로드된 문서들을 새 문서(JSA) 양식과 비교합니다. <strong>새 양식에는 있지만 기존 문서 어디에도 없는 항목은 최종 문서에서 제외</strong>되고,
        <strong> 기존 문서에는 있지만 새 양식에 없는 항목은 신규 항목으로 추가</strong>할 수 있습니다.
      </p>

      {documents.length === 0 ? (
        <div className="empty-hint">Step 1에서 문서를 먼저 업로드하세요.</div>
      ) : (
        <>
          <div className="btn-row" style={{ justifyContent: 'flex-start', marginTop: 0, marginBottom: 16 }}>
            <button className="btn primary" onClick={handleRun} disabled={busy}>
              {busy ? <><span className="spinner" /> 분석 중...</> : '갭 분석 실행'}
            </button>
            {error && <span style={{ color: 'var(--danger)', fontSize: 13, alignSelf: 'center' }}>{error}</span>}
          </div>

          {gapAnalysis && (
            <>
              <div className="card">
                <h3>
                  📋 새 문서(JSA) 양식 — 문서정보 항목 확인
                  {' '}— {metaFields.filter((f) => f.covered).length}/{metaFields.length}개 유지, {gapAnalysis.droppedMetaFields.length}개 제외
                </h3>
                <div className="gap-list">
                  {metaFields.map((f) => (
                    <div key={f.key} className={`gap-item ${f.covered ? 'covered' : 'missing'}`}>
                      <span>{f.covered ? '✓ 유지' : '✗ 제외'} — {f.label}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {f.covered ? f.sources.join(', ') : '기존 문서 어디에도 근거 없음 → 최종 문서에서 빠짐'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3>🧾 위험성평가표 항목 (작업단계·유해요인·빈도·강도 등)</h3>
                <p className="step-desc" style={{ margin: '0 0 10px' }}>
                  아래 항목은 3단계 빈도×강도 평가법의 핵심 구조라 항상 최종 문서에 포함됩니다. 기존 문서 매칭 현황만 참고하세요.
                </p>
                <div className="chip-row">
                  {tableFields.map((f) => (
                    <span key={f.key} className={`chip ${f.covered ? 'on' : 'off'}`}>{f.covered ? '✓' : '·'} {f.label}</span>
                  ))}
                </div>
              </div>

              {gapAnalysis.extraItems.length > 0 && (
                <div className="card">
                  <h3>🆕 기존 문서에만 있던 추가 항목 ({gapAnalysis.extraItems.length}건)</h3>
                  <p className="step-desc" style={{ margin: '0 0 10px' }}>
                    새 양식에는 없지만 기존 문서에서 발견된 항목입니다. 신규 위험성평가 행으로 추가할 수 있습니다.
                  </p>
                  <div className="gap-list">
                    {gapAnalysis.extraItems.map((item, i) => (
                      <div key={i} className="gap-item missing">
                        <span>{item.label}</span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.source}</span>
                      </div>
                    ))}
                  </div>
                  <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
                    <button
                      className="btn"
                      onClick={() => {
                        addExtraItemsAsRows(gapAnalysis.extraItems);
                        setActiveStep(3);
                      }}
                    >
                      추가 {gapAnalysis.extraItems.length}건을 신규 작성 항목으로 추가 →
                    </button>
                  </div>
                </div>
              )}

              <div className="card">
                <h3>유해·위험요인 카테고리 커버리지 — {gapAnalysis.coveredHazardCategories.length}/{gapAnalysis.hazardCoverage.length} 충족</h3>
                <div className="gap-list">
                  {gapAnalysis.hazardCoverage.map((h) => (
                    <div key={h.key} className={`gap-item ${h.covered ? 'covered' : 'missing'}`}>
                      <span>{h.covered ? '✓' : '✗'} {h.label}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {h.covered ? h.sources.join(', ') : '누락'}
                      </span>
                    </div>
                  ))}
                </div>

                {gapAnalysis.missingHazardCategories.length > 0 && (
                  <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
                    <button
                      className="btn"
                      onClick={() => {
                        addMissingHazardsAsRows(gapAnalysis.missingHazardCategories);
                        setActiveStep(3);
                      }}
                    >
                      누락 {gapAnalysis.missingHazardCategories.length}건을 신규 작성 항목으로 추가 →
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      <div className="btn-row">
        <button className="btn ghost" onClick={() => setActiveStep(1)}>← 이전</button>
        <button className="btn primary" onClick={() => setActiveStep(3)}>다음: SOP-RA 매핑 →</button>
      </div>
    </div>
  );
}
