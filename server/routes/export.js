import { Router } from 'express';
import { buildXlsx } from '../lib/exportXlsx.js';
import { buildDocx } from '../lib/exportDocx.js';
import { buildPptx } from '../lib/exportPptx.js';

const router = Router();

function safeName(name) {
  return (name || '위험성평가서').replace(/[\\/:*?"<>|]/g, '_');
}

router.post('/xlsx', async (req, res) => {
  try {
    const { meta = {}, items = [] } = req.body;
    const buffer = await buildXlsx(meta, items);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(safeName(meta.workName))}.xlsx"`);
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/docx', async (req, res) => {
  try {
    const { meta = {}, items = [] } = req.body;
    const buffer = await buildDocx(meta, items);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(safeName(meta.workName))}.docx"`);
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/pptx', async (req, res) => {
  try {
    const { meta = {}, items = [], includeMetaKeys = null } = req.body;
    const buffer = await buildPptx(meta, items, includeMetaKeys);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(safeName(meta.workName))}.pptx"`);
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
