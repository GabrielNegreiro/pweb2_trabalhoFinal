// Sessão opaca em cookie HttpOnly; a API é servida na mesma origem pelo proxy.
const BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');
export const isApiMode = true;
export class ApiError extends Error {constructor(public status:number,message:string){super(message);this.name='ApiError';}}
export async function apiRequest<T>(route:string, options:RequestInit={}):Promise<T>{
 const response=await fetch(BASE+route,{...options,credentials:'same-origin',headers:{Accept:'application/json','X-Flo-Client':'web',...(options.body?{'Content-Type':'application/json'}:{}),...options.headers}});
 const data=await response.json().catch(()=>null);
 if(!response.ok){if(response.status===401&&!['/auth/login','/auth/register','/auth/me'].includes(route))window.dispatchEvent(new Event('flo-session-expired'));throw new ApiError(response.status,data?.error?.message||`Erro HTTP ${response.status}`);}
 return data?.data as T;
}
