import { createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode } from 'react';
import { apiRequest,ApiError,isApiMode } from '../lib/api';
import { type Session,type PlanId,type Booking,type CartLine,type CheckIn,type Member,type Order,type Product,type StudioDB,type User,type Workout } from '../data/catalog';
type Toast={id:number;text:string;kind:'success'|'error'|'info'};
type Schedule=Session & {available:number};
type NewMember=Omit<Member,'id'|'joinedAt'> & {password:string};
type ContextShape={
 db:StudioDB;session:User|null;ready:boolean;cart:CartLine[];toast:Toast|null;isApiMode:boolean;schedule:Schedule[];
 login:(email:string,password:string)=>Promise<void>;register:(name:string,email:string,password:string,plan?:PlanId)=>Promise<void>;logout:()=>void;
 addMember:(member:NewMember)=>Promise<void>;updateMember:(id:string,updates:Partial<Member>)=>Promise<void>;removeMember:(id:string)=>Promise<void>;
 saveWorkout:(workout:Omit<Workout,'id'>,id?:string)=>Promise<void>;deleteWorkout:(id:string)=>Promise<void>;
 registerCheckin:(memberId:string,category:CheckIn['category'])=>Promise<void>;deleteCheckin:(id:string)=>Promise<void>;
 toggleBooking:(sessionId:string)=>Promise<void>;addCart:(productId:string,option:string)=>void;setCartQty:(key:string,quantity:number)=>void;clearCart:()=>void;
 placeOrder:()=>Promise<void>;updateOrder:(id:string,status:Order['status'])=>Promise<void>;saveProduct:(product:Omit<Product,'id'>,id?:string)=>Promise<void>;deleteProduct:(id:string)=>Promise<void>;
 notify:(text:string,kind?:Toast['kind'])=>void;
};
const Context=createContext<ContextShape|null>(null);
const emptyDB:StudioDB={members:[],workouts:[],checkins:[],bookings:[],orders:[],products:[]};
const cartInitial=():CartLine[]=>{try{const x=JSON.parse(localStorage.getItem('flo-cart-v2')||'[]');return Array.isArray(x)?x.filter(l=>typeof l.id==='string'&&typeof l.option==='string'&&Number.isInteger(l.quantity)&&l.quantity>0):[];}catch{return [];}};
const body=(method:string,data?:unknown):RequestInit=>({method,...(data===undefined?{}:{body:JSON.stringify(data)})});
const message=(e:unknown)=>e instanceof Error?e.message:'Não foi possível concluir a operação.';
export function StudioProvider({children}:{children:ReactNode}){
 const [db,setDB]=useState<StudioDB>(emptyDB),[session,setSession]=useState<User|null>(null),[ready,setReady]=useState(false),[schedule,setSchedule]=useState<Schedule[]>([]),[cart,setCart]=useState<CartLine[]>(cartInitial),[toast,setToast]=useState<Toast|null>(null);
 const current=useRef<User|null>(null),generation=useRef(0),pending=useRef(new Set<string>()),publicGeneration=useRef(0),privateGeneration=useRef(0);
 const notify=useCallback((text:string,kind:Toast['kind']='success')=>setToast({text,kind,id:Date.now()}),[]);
 const clearPrivate=()=>{setDB(old=>({...emptyDB,products:old.products}));};
 const loadPublic=useCallback(async()=>{const version=++publicGeneration.current;const [products,sessions]=await Promise.all([apiRequest<Product[]>('/products'),apiRequest<Schedule[]>('/sessions')]);if(version===publicGeneration.current){setDB(old=>({...old,products}));setSchedule(sessions);}},[]);
 const loadPrivate=useCallback(async(u:User)=>{const version=++privateGeneration.current;const member=u.role==='member';const [members,workouts,checkins,bookings,orders]=await Promise.all([
 member?apiRequest<Member>('/members/me').then(m=>[m]):apiRequest<Member[]>('/members'),apiRequest<Workout[]>(member?'/workouts/me':'/workouts'),apiRequest<CheckIn[]>(member?'/checkins/me':'/checkins'),apiRequest<Booking[]>('/bookings'),u.role==='trainer'?Promise.resolve([]):apiRequest<Order[]>('/orders')]);
 if(current.current?.id===u.id&&version===privateGeneration.current)setDB(old=>({...old,members,workouts,checkins,bookings,orders}));},[]);
 const refresh=async()=>{await Promise.all([loadPublic(),current.current?loadPrivate(current.current):Promise.resolve()]);};
 useEffect(()=>{localStorage.setItem('flo-cart-v2',JSON.stringify(cart));},[cart]);
 useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(null),4200);return()=>window.clearTimeout(timer);},[toast]);
 useEffect(()=>{let cancelled=false;const g=++generation.current;
  // Remover resíduos do antigo protótipo, sem reutilizar autenticação/dados simulados.
  ['flo-db-v1','flo-users-v1','flo-session-v1','flo-api-token'].forEach(k=>{localStorage.removeItem(k);sessionStorage.removeItem(k);});
  const expire=()=>{generation.current++;current.current=null;setSession(null);clearPrivate();setReady(true);notify('Sua sessão expirou. Entre novamente.','info');};
  const focus=()=>{loadPublic().catch(()=>{});if(current.current)loadPrivate(current.current).catch(()=>{});};
  window.addEventListener('flo-session-expired',expire);window.addEventListener('focus',focus);
  (async()=>{try{await loadPublic();}catch(e){if(!cancelled)notify(message(e),'error');}
   try{const u=await apiRequest<User>('/auth/me');if(!cancelled&&generation.current===g){current.current=u;await loadPrivate(u);if(!cancelled&&generation.current===g)setSession(u);}}catch(e){if(!cancelled&&!(e instanceof ApiError&&e.status===401))notify(message(e),'error');}finally{if(!cancelled)setReady(true);}})();
  return()=>{cancelled=true;window.removeEventListener('flo-session-expired',expire);window.removeEventListener('focus',focus);};
 },[loadPrivate,loadPublic,notify]);
 const signIn=async(route:string,data:unknown)=>{const result=await apiRequest<{user:User}>(route,body('POST',data));generation.current++;clearPrivate();current.current=result.user;try{await loadPrivate(result.user);}catch(e){notify(message(e),'error');}setSession(result.user);};
 const login=(email:string,password:string)=>signIn('/auth/login',{email,password});
 const register=(name:string,email:string,password:string,plan:PlanId='essencial')=>signIn('/auth/register',{name,email,password,plan});
 const logout=()=>{void (async()=>{try{await apiRequest('/auth/logout',body('POST'));}catch(e){if(!(e instanceof ApiError&&e.status===401)){notify(message(e),'error');return;}}generation.current++;current.current=null;setSession(null);clearPrivate();setCart([]);})();};
 const mutate=async(route:string,method:string,data:unknown,success:string)=>{await apiRequest(route,body(method,data));try{await refresh();}catch(e){notify('Operação salva, mas a atualização da tela falhou: '+message(e),'info');return;}notify(success);};
 const addMember=(m:NewMember)=>mutate('/members','POST',m,'Aluna cadastrada com sucesso.');
 const updateMember=(id:string,updates:Partial<Member>)=>mutate(session?.role==='member'?'/members/me':`/members/${id}`,'PATCH',updates,'Cadastro atualizado.');
 const removeMember=(id:string)=>mutate(`/members/${id}`,'DELETE',undefined,'Aluna removida.');
 const saveWorkout=(workout:Omit<Workout,'id'>,id?:string)=>{const {memberId,title,category,description,scheduledAt,duration}=workout;return mutate(id?`/workouts/${id}`:'/workouts',id?'PATCH':'POST',{memberId,title,category,description,scheduledAt,duration},id?'Treino atualizado.':'Treino cadastrado.');};
 const deleteWorkout=(id:string)=>mutate(`/workouts/${id}`,'DELETE',undefined,'Treino excluído.');
 const registerCheckin=(memberId:string,category:CheckIn['category'])=>mutate('/checkins','POST',{memberId,category},'Check-in registrado com sucesso.');
 const deleteCheckin=(id:string)=>mutate(`/checkins/${id}`,'DELETE',undefined,'Check-in removido.');
 const guarded=async(key:string,fn:()=>Promise<void>)=>{if(pending.current.has(key))return;pending.current.add(key);try{await fn();}catch(e){notify(message(e),'error');}finally{pending.current.delete(key);}};
 const toggleBooking=(sessionId:string)=>guarded('booking:'+sessionId,async()=>{if(!session?.memberId)throw new Error('Entre como aluna para agendar uma aula.');const existing=db.bookings.find(b=>b.memberId===session.memberId&&b.sessionId===sessionId);await mutate(existing?`/bookings/${existing.id}`:'/bookings',existing?'DELETE':'POST',existing?undefined:{sessionId},existing?'Reserva cancelada.':'Aula agendada.');});
 const addCart=(id:string,option:string)=>{const p=db.products.find(p=>p.id===id);if(!p||!p.options.includes(option)){notify('Escolha uma opção válida.','error');return;}const count=cart.filter(l=>l.id===id).reduce((n,l)=>n+l.quantity,0);if(count>=p.stock){notify('Estoque insuficiente.','error');return;}const key=id+'|'+option;setCart(old=>old.some(l=>l.key===key)?old.map(l=>l.key===key?{...l,quantity:l.quantity+1}:l):[...old,{key,id,option,quantity:1}]);notify('Produto adicionado à sacola.');};
 const setCartQty=(key:string,quantity:number)=>setCart(old=>old.map(l=>l.key!==key?l:{...l,quantity:Math.min(Math.max(0,quantity),Math.max(0,(db.products.find(p=>p.id===l.id)?.stock??0)-old.filter(x=>x.id===l.id&&x.key!==key).reduce((n,x)=>n+x.quantity,0)))}).filter(l=>l.quantity>0));
 const clearCart=()=>setCart([]);
 const placeOrder=()=>guarded('order',async()=>{if(!session?.memberId||!cart.length)throw new Error('Entre como aluna e adicione produtos à sacola.');await apiRequest('/orders',body('POST',{items:cart.map(({id,option,quantity})=>({id,option,quantity}))}));clearCart();notify('Pedido registrado. Nenhum pagamento foi cobrado.');try{await refresh();}catch(e){notify('Pedido registrado; atualize a página para consultar.','info');}});
 const updateOrder=(id:string,status:Order['status'])=>guarded('order:'+id,()=>mutate(`/orders/${id}`,'PATCH',{status},'Status do pedido atualizado.'));
 const saveProduct=(product:Omit<Product,'id'>,id?:string)=>{const {name,category,price,description,image,options,badge,stock}=product;return mutate(id?`/products/${id}`:'/products',id?'PATCH':'POST',{name,category,price,description,image,options,badge,stock},'Produto salvo.');};
 const deleteProduct=(id:string)=>guarded('product:'+id,()=>mutate(`/products/${id}`,'DELETE',undefined,'Produto removido.'));
 return <Context.Provider value={{db,session,ready,schedule,cart,toast,isApiMode,login,register,logout,addMember,updateMember,removeMember,saveWorkout,deleteWorkout,registerCheckin,deleteCheckin,toggleBooking,addCart,setCartQty,clearCart,placeOrder,updateOrder,saveProduct,deleteProduct,notify}}>{children}</Context.Provider>;
}
export const useStudio=()=>{const value=useContext(Context);if(!value)throw new Error('StudioProvider não encontrado');return value;};
