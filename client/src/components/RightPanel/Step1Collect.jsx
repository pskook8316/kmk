import { useStore } from '../../store/useStore.js';

export default function Step1Collect() {
  const documents = useStore((s) => s.documents);
  const setActiveStep = useStore((s) => s.setActiveStep);

  return (
    <div className="step-content">
      <h1 className="step-title">Step 1. 현행 문서 수집 및 구조 분석</h1>
      <p className="step-desc">
        좌측에서 비교할 기존 서류(과거 위험성평가서, 작업표준서, 안전수칙 등)를 업로드하세요.
        각 문서의 목차, 위험성 추정방식, 유해·위험요인 도출 수준을 자동으로 비교합니다.
      </p>

      <div className="stat-row" style={{ marginBottom: 18 }}>
        <div className="stat-box"><div className="num">{documents.length}</div><div className="label">업로드된 문서</div></div>
        <div className="stat-box"><div className="num">{new Set(documents.map((d) => d.analysis.riskEstimationMethod)).size}</div><div className="label">서로 다른 추정방식</div></div>
        <div className="stat-box"><div className="num">{documents.reduce((sum, d) => sum + d.analysis.hazardCategories.filter((h) => h.present).length, 0)}</div><div className="label">감지된 위험요인 합계</div></div>
      </div>

      {documents.length === 0 ? (
        <div className="empty-hint">좌측 패널에서 문서를 업로드하면 이곳에 비교표가 표시됩니다.</div>
      ) : (
        <div className="card">
          <h3>문서 간 구조 비교</h3>
          <table className="mini-table">
            <thead>
              <tr>
                <th>문서명</th>
                <th>형식</th>
                <th>목차 항목 수</th>
                <th>위험성 추정방식</th>
                <th>유해·위험요인 도출 수준</th>
                <th>필수항목 충족</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => {
                const a = doc.analysis;
                const requiredCount = a.requiredFields.filter((f) => f.present).length;
                return (
                  <tr key={doc.id}>
                    <td>{doc.filename}</td>
                    <td>{a.kind.toUpperCase()}</td>
                    <td>{a.headings.length}</td>
                    <td>{a.riskEstimationMethod}</td>
                    <td>{a.detailLevel}</td>
                    <td>{requiredCount} / {a.requiredFields.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="btn-row">
        <button className="btn primary" onClick={() => setActiveStep(2)}>다음: 갭 분석 →</button>
      </div>
    </div>
  );
}
