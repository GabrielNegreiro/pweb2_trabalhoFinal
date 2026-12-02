import pino from 'pino';

import { env } from './env.js';

export const logger = pino({
  enabled: env.NODE_ENV !== 'test',
  level: env.LOG_LEVEL,
  redact: ['req.headers.authorization','req.headers.cookie','res.headers["set-cookie"]','password','passwordHash','token'],
});
