import { pinoHttp } from 'pino-http';
import { randomUUID } from 'node:crypto';
import { logger } from '../config/logger.js';
export const requestLogger = pinoHttp({logger,genReqId:()=>randomUUID(),serializers:{req:req=>({id:req.id,method:req.method,path:String(req.url??'').split('?')[0]}),res:res=>({statusCode:res.statusCode}),err:()=>({message:'Falha na requisição'})},customLogLevel:(_req,res,error)=>error||res.statusCode>=500?'error':res.statusCode>=400?'warn':'info'});
