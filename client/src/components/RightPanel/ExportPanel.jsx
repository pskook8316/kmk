import { useState } from 'react';
import { useStore } from '../../store/useStore.js';
import { exportFile } from '../../api/client.js';

const FORMATS = [
  { id: 'pptx', emoji: '📊', name: 'PowerPoint', desc: 'JSA 양식(문서정보표 + 작업단계별 위험성평가표) 슬라이드' },
  { id: 'docx', emoji: '📄', name: 'Word', desc: '작업표준 위험성평가서 표 문서' },
  { id: 'xlsx', emoji: '📈', name: 'Excel', desc: '색상 등급이 표시된 평가표' },
];

export default function ExportPanel() {
  const meta = useStore((s) => s.meta);
  const raItems = useStore((s) => s.raItems);
  const gapAnalysis = useStore((s) => s.gapAnalysis);
  const setActiveStep = useStore((s) => s.setActiveStep);
  const [format, setFormat] = useState('xlsx');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  // 갭 분석을 실행했다면, 기존 문서 어디에도 없던 문서정보 항목은 PPT에서 제외한다.
  const includeMetaKeys = gapAnalysis ? gapAnalysis.finalMetaFieldKeys : null;

  async function handleExport() {
    setBusy(true);
    try {
      await exportFile(format, meta, raItems, includeMetaKeys);
      setToast(`${FORMATS.find((f) => f.id === format).name} 파일이 저장되었습니다.`);
    } catch (err) {
      setToast(`저장 실패: ${err.message}`);
    } finally {
      setBusy(false);
      setTimeout(() => setToast(null), 3500);
    }
  }

  const incomplete = raItems.filter((i) => !i.processStep?.trim() || !i.hazardFactor?.trim()).length;

  return (
    <div className="step-content">
      <h1 className="step-title">최종 위험성평가 자료 저장</h1>
      <p className="step-desc">완성된 작업표준 위험성평가서를 원하는 형식으로 내보냅니다.</p>

      <div className="card">
        <h3>작성 요약</h3>
        <div className="mini-table" style={{ marginTop: 0 }}>
          <table className="mini-table" style={{ width: '100%' }}>
            <tbody>
              <tr><th style={{ width: 120 }}>작업명</th><td>{meta.workName || '(미입력)'}</td></tr>
              <tr><th>부서 / 작성자</th><td>{meta.department || '-'} / {meta.writer || '-'}</td></tr>
              <tr><th>작성일</th><td>{meta.writeDate}</td></tr>
              <tr><th>평가 항목 수</th><td>{raItems.length}건{incomplete > 0 && <span style={{ color: 'var(--danger)', marginLeft: 8 }}>({incomplete}건 입력 미완료)</span>}</td></tr>
              {gapAnalysis && (
                <tr>
                  <th>PPT 문서정보 항목</th>
                  <td>
                    {includeMetaKeys.length}개 포함
                    {gapAnalysis.droppedMetaFields.length > 0 && (
                      <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>
                        (기존 문서에 근거가 없어 제외됨: {gapAnalysis.droppedMetaFields.join(', ')})
                      </span>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>파일 형식 선택</h3>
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
          <button className="btn primary" onClick={handleExport} disabled={busy || raItems.length === 0}>
            {busy ? <><span className="spinner" /> 생성 중...</> : `${FORMATS.find((f) => f.id === format).name} 파일로 저장`}
          </button>
        </div>
      </div>

      <div className="btn-row">
        <button className="btn ghost" onClick={() => setActiveStep(4)}>← 이전</button>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
