import { Router } from 'express';
import { env } from '../config/env';
import { buildRedirectUrl } from '../utils/url';

const router = Router();

// Array para almacenar historial de autenticaciones OAuth
interface AuthHistoryEntry {
  timestamp: string;
  fullUrl: string;
  protocol: string;
  host: string;
  hostname: string;
  queryParams: any;
  code: string;
  state: string;
  deepLinkUrl: string;
  userAgent: string;
  referer: string;
  origin: string;
}

const authHistory: AuthHistoryEntry[] = [];

const isAllowedOrigin = (hostname?: string | null) => {
  if (!hostname || env.allowedHostnames.length === 0) {
    return true;
  }
  return env.allowedHostnames.includes(hostname);
};

const isString = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0;

router.get('/tuya/oauth-callback', (req, res) => {
  // ===== INICIO DE LOGS PARA DEBUG =====
  console.log('\n========== TUYA OAUTH CALLBACK DEBUG ==========');
  console.log('Timestamp:', new Date().toISOString());
  
  // Log de la URL completa recibida
  console.log('\n[URL RECIBIDA]');
  console.log('Full URL:', req.protocol + '://' + req.get('host') + req.originalUrl);
  console.log('Protocol:', req.protocol);
  console.log('Host:', req.get('host'));
  console.log('Hostname:', req.hostname);
  console.log('Original URL:', req.originalUrl);
  console.log('Path:', req.path);
  
  // Log de headers importantes
  console.log('\n[HEADERS]');
  console.log('User-Agent:', req.get('user-agent'));
  console.log('Referer:', req.get('referer'));
  console.log('Origin:', req.get('origin'));
  console.log('X-Forwarded-For:', req.get('x-forwarded-for'));
  console.log('X-Forwarded-Proto:', req.get('x-forwarded-proto'));
  console.log('X-Forwarded-Host:', req.get('x-forwarded-host'));
  
  const query = req.query;
  
  // Log de todos los query parameters
  console.log('\n[QUERY PARAMETERS]');
  console.log('Raw query object:', JSON.stringify(query, null, 2));

  const codeCandidate = query.code;
  const code = Array.isArray(codeCandidate)
    ? codeCandidate[0]
    : (codeCandidate as string | undefined);
  
  console.log('\n[CODE PARAMETER]');
  console.log('Code candidate:', codeCandidate);
  console.log('Code (normalized):', code);
  
  if (!code) {
    console.log('\n[ERROR] Missing code parameter');
    console.log('===============================================\n');
    return res.status(400).json({ message: 'Missing "code" parameter' });
  }

  const stateCandidate = query.state;
  const state = Array.isArray(stateCandidate)
    ? stateCandidate[0]
    : (stateCandidate as string | undefined);
  
  console.log('\n[STATE PARAMETER]');
  console.log('State candidate:', stateCandidate);
  console.log('State (normalized):', state);

  const redirectHostname = req.hostname;
  console.log('\n[HOSTNAME VALIDATION]');
  console.log('Redirect hostname:', redirectHostname);
  console.log('Allowed hostnames:', env.allowedHostnames);
  console.log('Is allowed:', isAllowedOrigin(redirectHostname));
  
  if (!isAllowedOrigin(redirectHostname)) {
    console.log('\n[ERROR] Unauthorized redirect host');
    console.log('===============================================\n');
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

  console.log('\n[NORMALIZED PARAMETERS]');
  console.log('Params to forward:', JSON.stringify(params, null, 2));

  const deepLinkUrl = buildRedirectUrl(env.deepLinkTarget, params);
  
  console.log('\n[DEEPLINK URL GENERADA]');
  console.log('Target base:', env.deepLinkTarget);
  console.log('Final deeplink URL:', deepLinkUrl);
  console.log('Deeplink URL length:', deepLinkUrl.length);
  
  // Almacenar en el historial de autenticaciones
  const historyEntry: AuthHistoryEntry = {
    timestamp: new Date().toISOString(),
    fullUrl: req.protocol + '://' + req.get('host') + req.originalUrl,
    protocol: req.protocol,
    host: req.get('host') || '',
    hostname: req.hostname,
    queryParams: query,
    code: (code || '') as string,
    state: (state || '') as string,
    deepLinkUrl,
    userAgent: req.get('user-agent') || '',
    referer: req.get('referer') || '',
    origin: req.get('origin') || '',
  };
  
  authHistory.push(historyEntry);
  
  // Mostrar historial completo
  console.log('\n[HISTORIAL DE AUTENTICACIONES]');
  console.log(`Total de autenticaciones: ${authHistory.length}`);
  console.log('\n--- Historial completo ---');
  authHistory.forEach((entry, index) => {
    console.log(`\n#${index + 1} - ${entry.timestamp}`);
    console.log(`  URL: ${entry.fullUrl}`);
    console.log(`  Code: ${entry.code}`);
    console.log(`  State: ${entry.state}`);
    console.log(`  DeepLink: ${entry.deepLinkUrl}`);
    console.log(`  Host: ${entry.host}`);
    console.log(`  User-Agent: ${entry.userAgent}`);
    console.log(`  Referer: ${entry.referer}`);
    console.log(`  Origin: ${entry.origin}`);
  });
  console.log('\n--- Fin del historial ---');
  
  console.log('===============================================\n');
  
  return res.redirect(302, deepLinkUrl);
});

export default router;
