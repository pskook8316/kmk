import { useStore } from '../../store/useStore.js';

const KIND_LABEL = { pdf: 'PDF', docx: 'DOCX', xlsx: 'XLSX', txt: 'TXT' };

function DetailBadge({ level }) {
  const cls = level.startsWith('상') ? 'badge-green' : level.startsWith('중') ? 'badge-orange' : level.startsWith('하') ? 'badge-gray' : 'badge-red';
  return <span className={`badge ${cls}`}>도출수준 {level}</span>;
}

export default function DocumentList() {
  const documents = useStore((s) => s.documents);
  const activeDocId = useStore((s) => s.activeDocId);
  const setActiveDocId = useStore((s) => s.setActiveDocId);
  const removeDocument = useStore((s) => s.removeDocument);

  return (
    <div>
      {documents.map((doc) => {
        const a = doc.analysis;
        const open = activeDocId === doc.id;
        return (
          <div key={doc.id} className={`doc-card${open ? ' active' : ''}`} onClick={() => setActiveDocId(open ? null : doc.id)}>
            <div className="doc-card-top">
              <div>
                <div className="doc-card-title">{doc.filename}</div>
                <div className="doc-card-meta">
                  <span className="badge badge-blue">{KIND_LABEL[a.kind] || a.kind}</span>{' '}
                  <span style={{ marginLeft: 6 }}>{(doc.size / 1024).toFixed(0)} KB · {a.charCount.toLocaleString()}자</span>
                </div>
              </div>
              <button className="icon-btn" onClick={(e) => { e.stopPropagation(); removeDocument(doc.id); }}>✕</button>
            </div>

            <div className="doc-card-meta" style={{ marginTop: 8 }}>
              <div>추정방식: <strong>{a.riskEstimationMethod}</strong></div>
              <div style={{ marginTop: 4 }}><DetailBadge level={a.detailLevel} /></div>
            </div>

            {open && (
              <div onClick={(e) => e.stopPropagation()}>
                <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700 }}>목차 / 구조</div>
                {a.headings.length ? (
                  <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12 }}>
                    {a.headings.slice(0, 15).map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                ) : <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>목차를 자동 인식하지 못했습니다.</div>}

                <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700 }}>필수 항목 포함 여부</div>
                <div className="chip-row">
                  {a.requiredFields.map((f) => (
                    <span key={f.key} className={`chip ${f.present ? 'on' : 'off'}`}>{f.present ? '✓' : '·'} {f.label}</span>
                  ))}
                </div>

                <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700 }}>감지된 유해·위험요인</div>
                <div className="chip-row">
                  {a.hazardCategories.filter((h) => h.present).length ? (
                    a.hazardCategories.filter((h) => h.present).map((h) => (
                      <span key={h.key} className="chip on">{h.label} ×{h.hits}</span>
                    ))
                  ) : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>감지된 요인이 없습니다.</span>}
                </div>

                <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700 }}>본문 미리보기</div>
                <div className="doc-excerpt">{a.excerpt || '(내용 없음)'}</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
