import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

import { logger } from '../config/logger.js';
import { AppError } from '../shared/errors/app-error.js';
import { sendError } from '../shared/http/api-response.js';

interface JsonSyntaxError extends SyntaxError {
  status?: number;
  type?: string;
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof ZodError) {
    sendError(response, 400, {
      code: 'VALIDATION_ERROR',
      message: 'Dados inválidos. Confira os campos informados.',
      details: error.issues.map(i=>({path:i.path,message:i.message})),
    });
    return;
  }

  if (error instanceof SyntaxError) {
    const jsonError = error as JsonSyntaxError;
    if (jsonError.status === 400 && jsonError.type === 'entity.parse.failed') {
      sendError(response, 400, {
        code: 'INVALID_JSON',
        message: 'Request body contains invalid JSON',
      });
      return;
    }
  }

  if (error instanceof AppError) {
    sendError(response, error.statusCode, {
      code: error.code,
      message: error.message,
      ...(error.details === undefined ? {} : { details: error.details }),
    });
    return;
  }

  const e=error as {code?:string;status?:number;type?:string};
  if(e?.code==='P2002'||e?.code==='P2003'){sendError(response,409,{code:'CONFLICT',message:'Registro duplicado ou relação inválida.'});return;}
  if(e?.code==='P2025'){sendError(response,404,{code:'NOT_FOUND',message:'Registro não encontrado.'});return;}
  if(e?.status===413){sendError(response,413,{code:'PAYLOAD_TOO_LARGE',message:'Corpo muito grande.'});return;}
  logger.error({code:e?.code}, 'Unhandled request error');
  sendError(response, 500, {
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred',
  });
};
