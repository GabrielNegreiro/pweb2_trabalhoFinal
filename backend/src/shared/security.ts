import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
// scrypt N=32768, r=8, p=3; salt aleatório de 128 bits.
const derive = (password:string,salt:Buffer) => new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,{N:32768,r:8,p:3,maxmem:128*1024*1024},(err,key)=>err?reject(err):resolve(key)));
export async function hashPassword(password:string) { const salt=randomBytes(16); return `${salt.toString('hex')}:${(await derive(password,salt)).toString('hex')}`; }
export async function verifyPassword(password:string,encoded:string) { const [salt,hash]=encoded.split(':'); if(!salt||!hash||!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{128}$/.test(hash))return false; return timingSafeEqual(await derive(password,Buffer.from(salt,'hex')),Buffer.from(hash,'hex')); }
export const digest=(token:string)=>createHash('sha256').update(token).digest('hex');
export const newToken=()=>randomBytes(32).toString('base64url');
export const TTL=3600;
