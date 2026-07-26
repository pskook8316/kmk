import { useState } from 'react';
import { useStore } from '../../store/useStore.js';
import { checkSopMapping } from '../../api/client.js';
import RaTable from './RaTable.jsx';

export default function Step3SopMapping() {
  const raItems = useStore((s) => s.raItems);
  const setActiveStep = useStore((s) => s.setActiveStep);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleVerify() {
    setBusy(true);
    try {
      const { results } = await checkSopMapping(raItems);
      setResult(results);
    } finally {
      setBusy(false);
    }
  }

  const warnCount = result ? result.filter((r) => r.warning).length : null;

  return (
    <div className="step-content">
      <h1 className="step-title">Step 3. 작업표준서(SOP)와 위험성평가(RA) 매핑</h1>
      <p className="step-desc">
        작업표준서의 <strong>작업 절차(순서)</strong>를 행으로 입력하고, 각 단계마다 잠재적 위험(끼임·추락·화재 등)이
        빠짐없이 1:1로 매칭되는지 확인하세요.
      </p>

      <div className="card">
        <h3>작업 절차 ↔ 유해·위험요인 매핑표</h3>
        <RaTable mode="sop" />
      </div>

      <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
        <button className="btn" onClick={handleVerify} disabled={busy}>
          {busy ? <><span className="spinner" style={{ borderColor: 'rgba(37,99,235,.3)', borderTopColor: '#2563eb' }} /> 검증 중...</> : '매핑 검증 실행'}
        </button>
        {warnCount !== null && (
          <span style={{ fontSize: 13, alignSelf: 'center', color: warnCount ? 'var(--danger)' : 'var(--success)' }}>
            {warnCount === 0 ? '모든 작업단계에 위험요인이 매칭되었습니다.' : `${warnCount}개 작업단계에 위험요인이 누락되었습니다 (표에서 빨간 칸 확인).`}
          </span>
        )}
      </div>

      <div className="btn-row">
        <button className="btn ghost" onClick={() => setActiveStep(2)}>← 이전</button>
        <button className="btn primary" onClick={() => setActiveStep(4)}>다음: 감소대책 수립 →</button>
      </div>
    </div>
  );
}
