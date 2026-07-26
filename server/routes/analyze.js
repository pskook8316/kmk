import { Router } from 'express';
import { runGapAnalysis, checkSopMapping } from '../lib/gapAnalysis.js';

const router = Router();

// body: { analyses: [ ...analyzeDocument() results from client-cached uploads ] }
router.post('/gap', (req, res) => {
  const { analyses } = req.body;
  if (!Array.isArray(analyses)) return res.status(400).json({ error: 'analyses 배열이 필요합니다.' });
  res.json(runGapAnalysis(analyses));
});

// body: { items: [ raItem, ... ] }
router.post('/sop-mapping', (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) return res.status(400).json({ error: 'items 배열이 필요합니다.' });
  res.json({ results: checkSopMapping(items) });
});

export default router;
