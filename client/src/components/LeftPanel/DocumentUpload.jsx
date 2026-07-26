import { useRef, useState } from 'react';
import { uploadDocument } from '../../api/client.js';
import { useStore } from '../../store/useStore.js';

const ACCEPT = '.pdf,.docx,.xlsx,.xls,.txt';

export default function DocumentUpload() {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const addDocument = useStore((s) => s.addDocument);

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setBusy(true);
    setError(null);
    for (const file of files) {
      try {
        const doc = await uploadDocument(file);
        addDocument(doc);
      } catch (err) {
        setError(`${file.name}: ${err.message}`);
      }
    }
    setBusy(false);
  }

  return (
    <div>
      <div
        className={`dropzone${dragging ? ' dragover' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        {busy ? (
          <span><span className="spinner" style={{ borderColor: 'rgba(37,99,235,.3)', borderTopColor: '#2563eb' }} /> 분석 중...</span>
        ) : (
          <>
            <div><strong>클릭하거나 파일을 끌어다 놓으세요</strong></div>
            <div style={{ fontSize: 12, marginTop: 4 }}>PDF · DOCX · XLSX · TXT (여러 개 선택 가능)</div>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
      />
      {error && (
        <div className="gap-item missing" style={{ marginTop: 10 }}>
          <span>⚠ {error}</span>
        </div>
      )}
    </div>
  );
}
