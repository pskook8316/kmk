import crypto from 'crypto';

const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'change-me-1234';

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function usingDefaultPassword() {
  return !process.env.APP_PASSWORD;
}

export function basicAuth(req, res, next) {
  const expectedUser = process.env.APP_USERNAME || DEFAULT_USER;
  const expectedPass = process.env.APP_PASSWORD || DEFAULT_PASS;

  const header = req.headers.authorization || '';
  const [scheme, encoded] = header.split(' ');

  if (scheme === 'Basic' && encoded) {
    const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
    const sep = decoded.indexOf(':');
    const reqUser = sep >= 0 ? decoded.slice(0, sep) : decoded;
    const reqPass = sep >= 0 ? decoded.slice(sep + 1) : '';
    if (safeEqual(reqUser, expectedUser) && safeEqual(reqPass, expectedPass)) {
      return next();
    }
  }

  res.set('WWW-Authenticate', 'Basic realm="kmk-risk-assessment"');
  res.status(401).send('401 Unauthorized');
}
