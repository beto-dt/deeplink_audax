import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import tuyaRouter from './routes/tuya';

const app = express();

app.use(helmet());
app.use(
  morgan(env.nodeEnv === 'production' ? 'combined' : 'dev', {
    skip: () => env.nodeEnv === 'test',
  }),
);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/', tuyaRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // eslint-disable-next-line no-console
  console.error('[deeplink] Unexpected error:', err);
  res.status(500).json({ message: 'Unexpected error', details: err.message });
});

app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`Deeplink redirect service listening on port ${env.port}`);
});
