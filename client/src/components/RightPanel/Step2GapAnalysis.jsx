import { useState } from 'react';
import { useStore } from '../../store/useStore.js';
import { runGapAnalysis as runGapAnalysisApi } from '../../api/client.js';

export default function Step2GapAnalysis() {
  const documents = useStore((s) => s.documents);
  const gapAnalysis = useStore((s) => s.gapAnalysis);
  const setGapAnalysis = useStore((s) => s.setGapAnalysis);
  const addMissingHazardsAsRows = useStore((s) => s.addMissingHazardsAsRows);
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

  return (
    <div className="step-content">
      <h1 className="step-title">Step 2. 갭 분석 및 마스터 폼 확정</h1>
      <p className="step-desc">
        업로드된 문서들을 비교하여 <strong>무엇이 빠졌는지</strong>를 도출합니다.
        법정 필수 항목과 유해·위험요인 카테고리가 모두 포함된 통합 표준 템플릿을 확정하세요.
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
                <h3>법정 필수 항목 (마스터 폼) — {gapAnalysis.coveredRequiredFields.length}/{gapAnalysis.masterForm.length} 충족</h3>
                <div className="gap-list">
                  {gapAnalysis.masterForm.map((f) => (
                    <div key={f.key} className={`gap-item ${f.covered ? 'covered' : 'missing'}`}>
                      <span>{f.covered ? '✓' : '✗'} {f.label}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {f.covered ? f.sources.join(', ') : '어느 문서에도 없음'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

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
