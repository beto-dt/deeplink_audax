import path from 'path';
import { config } from 'dotenv';

const DEFAULT_ENV_PATH = path.resolve(process.cwd(), '.env');
const envFile = process.env.DEEPLINK_ENV_FILE || DEFAULT_ENV_PATH;
config({ path: envFile });

const toNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const env = {
  port: toNumber(process.env.PORT, 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  deepLinkTarget:
    process.env.DEEPLINK_TARGET_URL || 'audaxuniverxio://tuya/oauth-callback',
  allowedHostnames:
    process.env.ALLOWED_TUYA_HOSTS?.split(',')
      .map((host) => host.trim())
      .filter(Boolean) || [],
};
