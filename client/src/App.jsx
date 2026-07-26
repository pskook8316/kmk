import LeftPanel from './components/LeftPanel/LeftPanel.jsx';
import RightPanel from './components/RightPanel/RightPanel.jsx';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">📋 작업표준 위험성평가 작성 도구</div>
        <div className="subtitle">기존 서류 비교 · 갭 분석 · 3단계(빈도×강도) 위험성평가 · PPT/Word/Excel 자동 생성</div>
      </header>
      <div className="app-body">
        <LeftPanel />
        <RightPanel />
      </div>
    </div>
  );
}
