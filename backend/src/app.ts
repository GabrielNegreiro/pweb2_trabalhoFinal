import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { AppError } from './shared/errors/app-error.js';

import { env } from './config/env.js';
import { errorHandler } from './middlewares/error-handler.js';
import { notFoundHandler } from './middlewares/not-found.js';
import { requestLogger } from './middlewares/request-logger.js';
import {
  checkDatabaseConnection,
  type ReadinessProbe,
} from './modules/health/health.service.js';
import { createApiRouter } from './routes/index.js';

interface AppDependencies {
  readinessProbe?: ReadinessProbe;
}

function corsOrigin(): string | string[] {
  if (env.CORS_ORIGIN === '*') return []; // mesma origem por padrão
  return env.CORS_ORIGIN.split(',').map((origin) => origin.trim());
}

export function createApp(dependencies: AppDependencies = {}): Express {
  const app = express();
  const readinessProbe = dependencies.readinessProbe ?? checkDatabaseConnection;

  app.disable('x-powered-by');
  app.use(requestLogger);
  app.use(helmet());
  app.use(cors({ origin: corsOrigin() }));
  app.use(express.json({ limit: '64kb' }));
  app.use((req,res,next)=>{
    res.set({'X-Instance':process.env.FLO_INSTANCE??'local','Cache-Control':'no-store'});
    if (['POST','PATCH','DELETE','PUT'].includes(req.method)) {
      const origin=req.get('origin');
      if(req.get('X-Flo-Client')!=='web'||req.get('sec-fetch-site')==='cross-site'||(origin&& ![ `http://${req.get('host')}`, `https://${req.get('host')}`, ...(process.env.FLO_ORIGIN??'').split(',') ].includes(origin)))return next(new AppError(403,'FORBIDDEN','Origem ou cabeçalho inválido.'));
      if((req.get('content-length')??'0')!=='0'&&!req.is('application/json'))return next(new AppError(415,'UNSUPPORTED_MEDIA_TYPE','Utilize application/json.'));
    }
    next();
  });

  app.use('/api/v1', createApiRouter(readinessProbe));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
