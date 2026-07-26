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
        <div className="field-grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
          <div className="field">
            <label>문서번호</label>
            <input value={meta.docCode} onChange={(e) => setMeta({ docCode: e.target.value })} placeholder="예: DP-1001-101-012" />
          </div>
          <div className="field">
            <label>평가대상 공정명 (PPT 상단 제목)</label>
            <input value={meta.workName} onChange={(e) => setMeta({ workName: e.target.value })} placeholder="예: 유해화학물질 입고·관리 작업" />
          </div>
        </div>

        <div className="field-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginTop: 12 }}>
          <div className="field">
            <label>부서명</label>
            <input value={meta.department} onChange={(e) => setMeta({ department: e.target.value })} placeholder="예: 생산1팀" />
          </div>
          <div className="field">
            <label>작업 내용</label>
            <input value={meta.workContent} onChange={(e) => setMeta({ workContent: e.target.value })} placeholder="예: 염산 취급설비 조치 작업" />
          </div>
          <div className="field">
            <label>작성자 (리더 및 팀원)</label>
            <input value={meta.writer} onChange={(e) => setMeta({ writer: e.target.value })} placeholder="예: 홍길동" />
          </div>

          <div className="field">
            <label>작성일자</label>
            <input type="date" value={meta.writeDate} onChange={(e) => setMeta({ writeDate: e.target.value })} />
          </div>
          <div className="field">
            <label>작업 장소</label>
            <input value={meta.workLocation} onChange={(e) => setMeta({ workLocation: e.target.value })} placeholder="예: 순수설비" />
          </div>
          <div className="field">
            <label>승인자</label>
            <input value={meta.reviewer} onChange={(e) => setMeta({ reviewer: e.target.value })} placeholder="예: 김안전" />
          </div>

          <div className="field">
            <label>검토일자</label>
            <input type="date" value={meta.reviewDate} onChange={(e) => setMeta({ reviewDate: e.target.value })} />
          </div>
          <div className="field" />
          <div className="field">
            <label>이행상태 확인자</label>
            <input value={meta.confirmer} onChange={(e) => setMeta({ confirmer: e.target.value })} placeholder="예: 박현장" />
          </div>
        </div>

        <div className="field-grid" style={{ gridTemplateColumns: '1fr', marginTop: 12, gap: 12 }}>
          <div className="field">
            <label>필요 보호구</label>
            <input value={meta.requiredPpe} onChange={(e) => setMeta({ requiredPpe: e.target.value })} placeholder="예: 안전화, 안전모, 보안경, 안면보호구, 내화학 보호장갑, 방독마스크 등" />
          </div>
          <div className="field">
            <label>필요 장비 / 공구</label>
            <input value={meta.requiredEquip} onChange={(e) => setMeta({ requiredEquip: e.target.value })} placeholder="예: 무전기, 바디캠, 가스검지기 등" />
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
