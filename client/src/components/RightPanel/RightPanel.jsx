import { useState } from 'react';
import { useStore } from '../../store/useStore.js';
import { calcRiskLevel, calcRiskGrade } from '../../lib/riskCalc.js';
import { checkSopMapping, exportFile } from '../../api/client.js';
import RaTable from './RaTable.jsx';
import RaCandidatesPanel from './RaCandidatesPanel.jsx';
import DocumentPreview from './DocumentPreview.jsx';

const FORMATS = [
  { id: 'pptx', emoji: '📊', name: 'PowerPoint', desc: 'JSA 양식(문서정보표 + 작업단계별 위험성평가표) 슬라이드' },
  { id: 'docx', emoji: '📄', name: 'Word', desc: '작업표준 위험성평가서 표 문서' },
  { id: 'xlsx', emoji: '📈', name: 'Excel', desc: '색상 등급이 표시된 평가표' },
];

export default function RightPanel() {
  const meta = useStore((s) => s.meta);
  const setMeta = useStore((s) => s.setMeta);
  const raItems = useStore((s) => s.raItems);
  const gapAnalysis = useStore((s) => s.gapAnalysis);

  const [mappingResult, setMappingResult] = useState(null);
  const [mappingBusy, setMappingBusy] = useState(false);
  const [format, setFormat] = useState('xlsx');
  const [exportBusy, setExportBusy] = useState(false);
  const [toast, setToast] = useState(null);

  async function handleVerifyMapping() {
    setMappingBusy(true);
    try {
      const { results } = await checkSopMapping(raItems);
      setMappingResult(results);
    } finally {
      setMappingBusy(false);
    }
  }

  const includeMetaKeys = gapAnalysis ? gapAnalysis.finalMetaFieldKeys : null;

  async function handleExport() {
    setExportBusy(true);
    try {
      await exportFile(format, meta, raItems, includeMetaKeys);
      setToast(`${FORMATS.find((f) => f.id === format).name} 파일이 저장되었습니다.`);
    } catch (err) {
      setToast(`저장 실패: ${err.message}`);
    } finally {
      setExportBusy(false);
      setTimeout(() => setToast(null), 3500);
    }
  }

  const warnCount = mappingResult ? mappingResult.filter((r) => r.warning).length : null;
  const incomplete = raItems.filter((i) => !i.processStep?.trim() || !i.hazardFactor?.trim()).length;

  const before = { 상: 0, 중: 0, 하: 0 };
  const after = { 상: 0, 중: 0, 하: 0 };
  raItems.forEach((item) => {
    const bg = calcRiskGrade(calcRiskLevel(item.before.frequency, item.before.severity)).grade;
    const ag = calcRiskGrade(calcRiskLevel(item.after.frequency, item.after.severity)).grade;
    if (before[bg] !== undefined) before[bg] += 1;
    if (after[ag] !== undefined) after[ag] += 1;
  });

  return (
    <main className="right-panel">
      <div className="panel-header panel-header-new">
        <span className="panel-badge badge-new">📝 STEP 2</span>
        <h2>신규문서 생성</h2>
        <p>기본정보를 입력하고 위험성평가표를 작성한 뒤, 미리보기로 확인하고 원하는 형식으로 저장하세요</p>
      </div>

      <div className="panel-scroll">
        <div className="card">
          <h3>작업표준 위험성평가서 기본 정보</h3>
          <div className="field-grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
            <div className="field">
              <label>문서번호</label>
              <input value={meta.docCode} onChange={(e) => setMeta({ docCode: e.target.value })} placeholder="예: DP-1001-101-012" />
            </div>
            <div className="field">
              <label>평가대상 공정명 (문서 상단 제목)</label>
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

        <RaCandidatesPanel />

        <div className="card">
          <h3>작업표준(SOP)-위험성평가(RA) 매핑 및 감소대책 · 잔류위험성 재평가</h3>
          <p className="step-desc" style={{ margin: '0 0 12px' }}>
            작업 절차마다 유해·위험요인을 매칭하고, 개선 전 위험성(빈도×강도)을 평가한 뒤
            <strong> 본질적 안전화 &gt; 공학적 대책 &gt; 관리적 대책 &gt; 개인보호구</strong> 순으로 감소대책을 수립하고 잔류위험성을 재평가하세요.
          </p>
          <RaTable mode="full" />
          <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
            <button className="btn sm" onClick={handleVerifyMapping} disabled={mappingBusy}>
              {mappingBusy ? <><span className="spinner" style={{ borderColor: 'rgba(37,99,235,.3)', borderTopColor: '#2563eb' }} /> 검증 중...</> : '매핑 검증 실행'}
            </button>
            {warnCount !== null && (
              <span style={{ fontSize: 13, alignSelf: 'center', color: warnCount ? 'var(--danger)' : 'var(--success)' }}>
                {warnCount === 0 ? '모든 작업단계에 위험요인이 매칭되었습니다.' : `${warnCount}개 작업단계에 위험요인이 누락되었습니다 (표에서 빨간 칸 확인).`}
              </span>
            )}
          </div>
        </div>

        <div className="section-divider">미리보기</div>
        <DocumentPreview />

        <div className="section-divider">문서 생성</div>
        <div className="card">
          <h3>파일 형식 선택</h3>
          {incomplete > 0 && (
            <p style={{ color: 'var(--danger)', fontSize: 12.5, margin: '0 0 10px' }}>
              {incomplete}건은 작업단계 또는 유해요인이 비어 있습니다.
            </p>
          )}
          <div className="export-formats">
            {FORMATS.map((f) => (
              <div key={f.id} className={`format-card${format === f.id ? ' selected' : ''}`} onClick={() => setFormat(f.id)}>
                <div className="emoji">{f.emoji}</div>
                <div className="name">{f.name}</div>
                <div className="desc">{f.desc}</div>
              </div>
            ))}
          </div>
          <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
            <button className="btn primary" onClick={handleExport} disabled={exportBusy || raItems.length === 0}>
              {exportBusy ? <><span className="spinner" /> 생성 중...</> : `${FORMATS.find((f) => f.id === format).name} 파일로 저장`}
            </button>
          </div>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
