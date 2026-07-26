import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

// pdf-parse ships a debug harness in its package index that tries to read a
// local test fixture at import-time; requiring the internal lib path avoids it.
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export async function extractFromFile(buffer, mimetype, originalname) {
  const ext = (originalname.split('.').pop() || '').toLowerCase();

  if (ext === 'pdf' || mimetype === 'application/pdf') {
    const data = await pdfParse(buffer);
    return { text: data.text, tables: [], kind: 'pdf', pages: data.numpages };
  }

  if (ext === 'docx' || mimetype?.includes('wordprocessingml')) {
    const result = await mammoth.extractRawText({ buffer });
    return { text: result.value, tables: [], kind: 'docx' };
  }

  if (ext === 'xlsx' || ext === 'xls' || mimetype?.includes('spreadsheetml')) {
    const wb = XLSX.read(buffer, { type: 'buffer' });
    const tables = [];
    let text = '';
    for (const sheetName of wb.SheetNames) {
      const sheet = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
      tables.push({ sheetName, rows });
      text += `\n[시트: ${sheetName}]\n`;
      for (const row of rows) {
        text += row.filter((c) => String(c).trim() !== '').join(' | ') + '\n';
      }
    }
    return { text, tables, kind: 'xlsx' };
  }

  if (ext === 'txt') {
    return { text: buffer.toString('utf-8'), tables: [], kind: 'txt' };
  }

  throw new Error(`지원하지 않는 파일 형식입니다: .${ext}`);
}
