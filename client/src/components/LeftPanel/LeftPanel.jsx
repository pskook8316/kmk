import DocumentUpload from './DocumentUpload.jsx';
import DocumentList from './DocumentList.jsx';
import GapAnalysisPanel from './GapAnalysisPanel.jsx';
import { useStore } from '../../store/useStore.js';

export default function LeftPanel() {
  const documents = useStore((s) => s.documents);

  return (
    <aside className="left-panel">
      <div className="panel-header panel-header-ref">
        <span className="panel-badge badge-ref">📂 STEP 1</span>
        <h2>기존문서 분석</h2>
        <p>과거 위험성평가서 · 작업표준서 · 안전수칙 등을 업로드해 목차·추정방식·도출수준을 비교하고 갭을 분석하세요</p>
      </div>
      <div className="panel-scroll">
        <DocumentUpload />
        {documents.length === 0 ? (
          <div className="empty-hint" style={{ marginTop: 16 }}>
            아직 업로드된 문서가 없습니다.<br />
            PDF · DOCX · XLSX 파일을 올려보세요.
          </div>
        ) : (
          <>
            <DocumentList />
            <GapAnalysisPanel />
          </>
        )}
      </div>
    </aside>
  );
}
