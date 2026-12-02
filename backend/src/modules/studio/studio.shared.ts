import { type Router, type Request, type Response } from 'express';
import type { Prisma, UserRole } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import { AppError } from '../../shared/errors/app-error.js';
import { sendSuccess } from '../../shared/http/api-response.js';
import { digest, hashPassword, verifyPassword, newToken, TTL } from '../../shared/security.js';
import * as v from '../../shared/validation.js';
import { logger } from '../../config/logger.js';
type Tx=Prisma.TransactionClient;
type Actor={id:string;name:string;email:string;role:UserRole;memberId:string|null};
const codes:Record<number,string>={400:'INVALID_INPUT',401:'UNAUTHENTICATED',403:'FORBIDDEN',404:'NOT_FOUND',409:'CONFLICT',429:'RATE_LIMITED'};
function fail(status:number,message:string):never {throw new AppError(status,codes[status]??'ERROR',message);}
function found<T>(value:T|null):T {if(value===null)fail(404,'Registro não encontrado.');return value;}
function allow(u:Actor,...roles:UserRole[]){if(!roles.includes(u.role))fail(403,'Você não tem permissão para esta operação.');}
function own(u:Actor,memberId:string){if(u.role==='MEMBER'&&u.memberId!==memberId)fail(403,'Acesso negado.');}
const staff=(u:Actor)=>allow(u,'ADMIN','TRAINER');
const mid=(u:Actor)=>{allow(u,'MEMBER');if(!u.memberId)fail(401,'Conta sem vínculo.');return u.memberId;};
const view=(u:Actor)=>({id:u.id,name:u.name,email:u.email,role:u.role.toLowerCase(),...(u.memberId?{memberId:u.memberId}:{})});
const memberSelect={id:true,name:true,email:true,phone:true,plan:true,active:true,joinedAt:true} as const;
const productView=<T extends {price:number;badge:string|null;position:number}>(p:T)=>{const {position,badge,...rest}=p;return {...rest,price:p.price/100,...(badge===null?{}:{badge})};};
const orderView=<T extends {total:number}>(o:T)=>({...o,total:o.total/100});
function cookie(req:Request){return req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith('flo_session='))?.slice(12)??'';}
const cookieOptions={httpOnly:true,sameSite:'strict' as const,secure:process.env.FLO_SECURE_COOKIE==='1',path:'/api/v1'};
async function authenticate(tx:Tx,token:string):Promise<Actor>{if(!/^[\w-]{43}$/.test(token))fail(401,'Entre na sua conta.');const row=await tx.token.findUnique({where:{digest:digest(token)},include:{user:{include:{member:true}}}});if(!row||row.expires<=new Date()||(row.user.role==='MEMBER'&&!row.user.member?.active))fail(401,'Sessão inválida ou expirada.');return row.user;}
async function issue(tx:Tx,userId:string,old:string){const token=newToken();await tx.token.deleteMany({where:{OR:[{expires:{lte:new Date()}},...(old?[{digest:digest(old)}]:[])]}});await tx.token.create({data:{digest:digest(token),userId,expires:new Date(Date.now()+TTL*1000)}});return token;}
async function activeMember(tx:Tx,id:string){const m=found(await tx.member.findUnique({where:{id}}));if(!m.active)fail(409,'Aluna inativa.');return m;}
async function makeMember(tx:Tx,data:{name:string;email:string;phone:string;plan:string;active:boolean},password:string){if(await tx.user.findUnique({where:{email:data.email}})||await tx.member.findUnique({where:{email:data.email}}))fail(409,'Já existe uma conta com esse e-mail.');const member=await tx.member.create({data,select:memberSelect});const user=await tx.user.create({data:{name:data.name,email:data.email,role:'MEMBER',memberId:member.id,passwordHash:await hashPassword(password)}});return {member,user};}
const bump=(tx:Tx)=>tx.metadata.update({where:{key:'workouts_version'},data:{value:{increment:1}}});
const cache=new Map<string,{version:number;expires:number;data:unknown}>();
async function cachedWorkouts(tx:Tx,u:Actor,res:Response,personal:boolean){if(personal)allow(u,'MEMBER');else staff(u);const key=personal?mid(u):'staff';const {value:version}=await tx.metadata.findUniqueOrThrow({where:{key:'workouts_version'}});const hit=cache.get(key);if(hit&&hit.version===version&&hit.expires>Date.now()){res.set('X-Flo-Cache','HIT');return hit.data;}const data=await tx.workout.findMany({where:personal?{memberId:key}:{},orderBy:{scheduledAt:'asc'}});if(cache.size>=256)cache.clear();cache.set(key,{version,expires:Date.now()+30000,data});res.set('X-Flo-Cache','MISS');return data;}
type Context={tx:Tx;req:Request;res:Response;u:Actor;id:string;token:string};
type Result={data:unknown;status?:number;token?:string;error?:AppError};
type Handler=(c:Context)=>Promise<Result>|Result;
const result=(data:unknown,status=200):Result=>({data,status});
// Cada operação passa pela autenticação (quando privada), autorização e validação Zod.
// Escritas usam lock transacional compartilhado: concorrência entre as duas réplicas.
function route(router:Router,method:'get'|'post'|'patch'|'delete',path:string,handler:Handler,isPublic=false){router[method](path,async(req,res)=>{const token=cookie(req);const out=await prisma.$transaction(async tx=>{if(method!=='get')await tx.$executeRaw`SELECT pg_advisory_xact_lock(7262001)`;const u=isPublic?({} as Actor):await authenticate(tx,token);const id=req.params.id===undefined?'':v.id.parse(req.params.id);return handler({tx,req,res,u,id,token});},{maxWait:15000,timeout:45000,isolationLevel:method==='get'?'RepeatableRead':'ReadCommitted'});if(out.error)throw out.error;if(out.token!==undefined){if(out.token)res.cookie('flo_session',out.token,{...cookieOptions,maxAge:TTL*1000});else res.clearCookie('flo_session',cookieOptions);}sendSuccess(res,out.data,out.status??200);});}

export { route,result,fail,found,allow,own,staff,mid,view,memberSelect,productView,orderView,issue,activeMember,makeMember,bump,cachedWorkouts };
