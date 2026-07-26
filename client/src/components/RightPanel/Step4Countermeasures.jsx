import { useStore } from '../../store/useStore.js';
import { calcRiskLevel, calcRiskGrade } from '../../lib/riskCalc.js';
import RaTable from './RaTable.jsx';

export default function Step4Countermeasures() {
  const meta = useStore((s) => s.meta);
  const setMeta = useStore((s) => s.setMeta);
  const raItems = useStore((s) => s.raItems);
  const setActiveStep = useStore((s) => s.setActiveStep);

  const before = { 상: 0, 중: 0, 하: 0 };
  const after = { 상: 0, 중: 0, 하: 0 };
  raItems.forEach((item) => {
    const bg = calcRiskGrade(calcRiskLevel(item.before.frequency, item.before.severity)).grade;
    const ag = calcRiskGrade(calcRiskLevel(item.after.frequency, item.after.severity)).grade;
    if (before[bg] !== undefined) before[bg] += 1;
    if (after[ag] !== undefined) after[ag] += 1;
  });

  return (
    <div className="step-content">
      <h1 className="step-title">Step 4. 신규 작성 및 위험성 감소대책 수립</h1>
      <p className="step-desc">
        누락된 작업·신규 공정에 대해 위험성평가를 작성합니다. 개선 전 위험성(빈도×강도)을 평가하고,
        <strong> 본질적 안전화 &gt; 공학적 대책 &gt; 관리적 대책 &gt; 개인보호구</strong> 순으로 감소대책을 수립한 뒤
        대책 반영 후 잔류위험성을 재평가하세요.
      </p>

      <div className="card">
        <h3>작업표준 위험성평가서 기본 정보</h3>
        <div className="field-grid">
          <div className="field">
            <label>작업명</label>
            <input value={meta.workName} onChange={(e) => setMeta({ workName: e.target.value })} placeholder="예: OO설비 원료 투입 작업" />
          </div>
          <div className="field">
            <label>부서</label>
            <input value={meta.department} onChange={(e) => setMeta({ department: e.target.value })} placeholder="예: 생산1팀" />
          </div>
          <div className="field">
            <label>작성자</label>
            <input value={meta.writer} onChange={(e) => setMeta({ writer: e.target.value })} placeholder="예: 홍길동" />
          </div>
          <div className="field">
            <label>작성일</label>
            <input type="date" value={meta.writeDate} onChange={(e) => setMeta({ writeDate: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="stat-row" style={{ marginBottom: 16 }}>
        <div className="stat-box"><div className="num" style={{ color: '#ff3b30' }}>{before['상']} → {after['상']}</div><div className="label">상(고위험) 건수 개선전→후</div></div>
        <div className="stat-box"><div className="num" style={{ color: '#ff9500' }}>{before['중']} → {after['중']}</div><div className="label">중 건수 개선전→후</div></div>
        <div className="stat-box"><div className="num" style={{ color: '#34c759' }}>{before['하']} → {after['하']}</div><div className="label">하 건수 개선전→후</div></div>
      </div>

      <div className="card">
        <h3>위험성 감소대책 및 잔류위험성 재평가</h3>
        <RaTable mode="full" />
      </div>

      <div className="btn-row">
        <button className="btn ghost" onClick={() => setActiveStep(3)}>← 이전</button>
        <button className="btn primary" onClick={() => setActiveStep(5)}>다음: 문서 생성 →</button>
      </div>
    </div>
  );
}
