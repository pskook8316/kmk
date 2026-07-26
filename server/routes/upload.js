import { Router } from 'express';
import multer from 'multer';
import { extractFromFile } from '../lib/textExtract.js';
import { analyzeDocument } from '../lib/structureAnalyze.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 30 * 1024 * 1024 } });
const router = Router();

router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: '파일이 없습니다.' });

  try {
    const extracted = await extractFromFile(req.file.buffer, req.file.mimetype, req.file.originalname);
    const analysis = analyzeDocument(extracted, req.file.originalname);
    res.json({
      id: `${Date.now()}-${Math.round(Math.random() * 1e6)}`,
      filename: req.file.originalname,
      size: req.file.size,
      analysis,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || '파일을 분석하지 못했습니다.' });
  }
});

export default router;
