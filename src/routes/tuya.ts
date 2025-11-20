import { Router } from 'express';
import { env } from '../config/env';
import { buildRedirectUrl } from '../utils/url';

const router = Router();

const isAllowedOrigin = (hostname?: string | null) => {
  if (!hostname || env.allowedHostnames.length === 0) {
    return true;
  }
  return env.allowedHostnames.includes(hostname);
};

const isString = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0;

router.get('/tuya/oauth-callback', (req, res) => {
  const query = req.query;

  const codeCandidate = query.code;
  const code = Array.isArray(codeCandidate)
    ? codeCandidate[0]
    : (codeCandidate as string | undefined);
  if (!code) {
    return res.status(400).json({ message: 'Missing "code" parameter' });
  }

  const stateCandidate = query.state;
  const state = Array.isArray(stateCandidate)
    ? stateCandidate[0]
    : (stateCandidate as string | undefined);

  const redirectHostname = req.hostname;
  if (!isAllowedOrigin(redirectHostname)) {
    return res.status(403).json({ message: 'Unauthorized redirect host' });
  }

  const params: Record<string, string> = {};
  Object.entries(query).forEach(([key, value]) => {
    const normalized = Array.isArray(value) ? value[0] : value;
    if (isString(normalized)) {
      params[key] = normalized;
    }
  });

  if (!params.state && isString(state)) {
    params.state = state;
  }

  const deepLinkUrl = buildRedirectUrl(env.deepLinkTarget, params);
  return res.redirect(302, deepLinkUrl);
});

export default router;
