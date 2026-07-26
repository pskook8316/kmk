import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import uploadRouter from './routes/upload.js';
import analyzeRouter from './routes/analyze.js';
import exportRouter from './routes/export.js';
import { basicAuth, usingDefaultPassword } from './lib/basicAuth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' }));

// unauthenticated so hosting platform health checks don't get a 401
app.get('/api/health', (req, res) => res.json({ ok: true }));

// production only: local dev (separate Vite + Express origins) skips auth
if (process.env.NODE_ENV === 'production') {
  if (usingDefaultPassword()) {
    console.warn(
      '[kmk-server] APP_PASSWORD 환경변수가 설정되지 않아 기본 비밀번호(admin/change-me-1234)를 사용합니다. ' +
      '반드시 호스팅 대시보드에서 APP_USERNAME/APP_PASSWORD를 설정하세요.'
    );
  }
  app.use(basicAuth);
}

app.use('/api/upload', uploadRouter);
app.use('/api/analyze', analyzeRouter);
app.use('/api/export', exportRouter);

// production: serve the built React app from the same service (client/dist)
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`[kmk-server] listening on http://localhost:${PORT}`);
});
