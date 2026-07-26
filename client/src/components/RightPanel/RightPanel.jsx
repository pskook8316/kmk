import { useStore } from '../../store/useStore.js';
import Step1Collect from './Step1Collect.jsx';
import Step2GapAnalysis from './Step2GapAnalysis.jsx';
import Step3SopMapping from './Step3SopMapping.jsx';
import Step4Countermeasures from './Step4Countermeasures.jsx';
import ExportPanel from './ExportPanel.jsx';

const STEPS = [
  { n: 1, label: '문서 수집·분석' },
  { n: 2, label: '갭 분석·표준화' },
  { n: 3, label: 'SOP-RA 매핑' },
  { n: 4, label: '감소대책·재평가' },
  { n: 5, label: '문서 생성' },
];

export default function RightPanel() {
  const activeStep = useStore((s) => s.activeStep);
  const setActiveStep = useStore((s) => s.setActiveStep);

  const stepInfo = STEPS.find((s) => s.n === activeStep);

  return (
    <main className="right-panel">
      <div className="panel-header panel-header-new">
        <span className="panel-badge badge-new">📝 신규 작성 중</span>
        <h2>새 작업표준 위험성평가 작성</h2>
        <p>왼쪽 참고자료를 확인하며 Step {activeStep} · {stepInfo?.label}을(를) 진행하세요</p>
      </div>
      <nav className="step-tabs">
        {STEPS.map((s) => (
          <button
            key={s.n}
            className={`step-tab${activeStep === s.n ? ' active' : ''}${activeStep > s.n ? ' done' : ''}`}
            onClick={() => setActiveStep(s.n)}
          >
            <span className="num">{activeStep > s.n ? '✓' : s.n}</span>
            {s.label}
          </button>
        ))}
      </nav>

      {activeStep === 1 && <Step1Collect />}
      {activeStep === 2 && <Step2GapAnalysis />}
      {activeStep === 3 && <Step3SopMapping />}
      {activeStep === 4 && <Step4Countermeasures />}
      {activeStep === 5 && <ExportPanel />}
    </main>
  );
}
