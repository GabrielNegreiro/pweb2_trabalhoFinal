export type CourseId = 'funcional' | 'ginastica' | 'yoga' | 'pilates';
export type Role = 'member' | 'trainer' | 'admin';
export type PlanId = 'essencial' | 'equilibrio' | 'integral';
export type ProductCategory = 'roupas' | 'acessorios' | 'suplementos';
export type Course = {id:CourseId; label:string; subtitle:string; description:string; details:string; image:string; minutes:number; intensity:string; coach:string; tag:string; benefits:string[];};
export type Product = {id:string; name:string; category:ProductCategory; price:number; description:string; image:string; options:string[]; badge?:string; stock:number;};
export type Plan = {id:PlanId; title:string; price:number; description:string; perks:string[]; featured?:boolean};
export type User = {id:string;name:string;email:string;role:Role;memberId?:string};
export type Member = {id:string;name:string;email:string;phone:string;plan:PlanId;active:boolean;joinedAt:string};
export type Workout = {id:string;memberId:string;title:string;category:CourseId;description:string;scheduledAt:string;duration:number};
export type CheckIn = {id:string;memberId:string;checkedInAt:string;category:CourseId};
export type Session = {id:string;courseId:CourseId;weekday:number;time:string;capacity:number;coach:string};
export type Booking = {id:string;memberId:string;sessionId:string};
export type Order = {id:string;memberId:string;date:string;total:number;status:'Recebido'|'Preparando'|'Concluído';items:{id:string;name:string;quantity:number;price:number;option:string}[]};
export type CartLine = {key:string;id:string;option:string;quantity:number};
export type StudioDB = {members:Member[];workouts:Workout[];checkins:CheckIn[];bookings:Booking[];orders:Order[];products:Product[];};

export const courses:Course[] = [
 {id:'funcional',label:'Funcional',subtitle:'Força para a vida real.',description:'Movimento inteligente para desenvolver força, resistência e autonomia no seu ritmo.',details:'Treinamentos completos com exercícios dinâmicos e adaptações para diferentes níveis. Cada encontro é um convite para descobrir sua força e ganhar confiança.',image:'/images/funcional.webp',minutes:50,intensity:'Moderada a alta',coach:'Marina Costa',tag:'Energia & força',benefits:['Fortalecimento global','Mais disposição','Condicionamento físico']},
 {id:'ginastica',label:'Ginástica',subtitle:'Leveza que se transforma em energia.',description:'Aulas coletivas para se movimentar com alegria, flexibilidade e muita disposição.',details:'Combina mobilidade, coordenação e movimentos aeróbicos em um espaço de incentivo mútuo. Uma experiência dinâmica e acolhedora.',image:'/images/ginastica.webp',minutes:45,intensity:'Leve a moderada',coach:'Júlia Mendes',tag:'Ritmo & vitalidade',benefits:['Flexibilidade','Coordenação motora','Bem-estar coletivo']},
 {id:'yoga',label:'Yoga',subtitle:'Respire. Conecte. Floresça.',description:'Uma pausa para equilibrar corpo e mente com presença, consciência e suavidade.',details:'Práticas guiadas de respiração, posturas e atenção plena. Indicadas para quem busca mais mobilidade, equilíbrio e um momento de conexão consigo.',image:'/images/yoga.webp',minutes:60,intensity:'Leve a moderada',coach:'Clara Azevedo',tag:'Presença & equilíbrio',benefits:['Consciência corporal','Mobilidade e respiração','Relaxamento']},
 {id:'pilates',label:'Pilates',subtitle:'Fortaleça seu centro.',description:'Controle, postura e movimentos precisos em uma prática que respeita o seu corpo.',details:'Exercícios de solo e aparelhos que promovem estabilidade, força e coordenação, com atenção individualizada e progressão consciente.',image:'/images/pilates.webp',minutes:50,intensity:'Leve a moderada',coach:'Beatriz Lima',tag:'Postura & controle',benefits:['Fortalecimento do core','Consciência postural','Estabilidade']},
];
export const plans:Plan[] = [
 {id:'essencial',title:'Essencial',price:99.90,description:'Seu primeiro passo para florescer.',perks:['1 modalidade à sua escolha','Acesso aos horários regulares','Acompanhamento de frequência','Área da aluna online']},
 {id:'equilibrio',title:'Equilíbrio',price:149.90,description:'Um pouco mais de você, todos os dias.',perks:['2 modalidades à sua escolha','Agendamento pelo site','Acompanhamento de treinos','5% de desconto na loja'],featured:true},
 {id:'integral',title:'Flo Integral',price:189.90,description:'Liberdade para viver o seu movimento.',perks:['Todas as 4 modalidades','Prioridade no agendamento','Acompanhamento de treinos','10% de desconto na loja']},
];
export const products:Product[] = [
 {id:'top-flo',name:'Top Flo Essential',category:'roupas',price:119.90,description:'Top esportivo feminino em tecido confortável, com a assinatura Flo Studio.',image:'/images/lucrecialindaflo.png',options:['PP','P','M','G','GG'],badge:'Mais amado',stock:18},
 {id:'legging-flo',name:'Legging Flo Sculpt',category:'roupas',price:179.90,description:'Legging de cintura alta, recortes delicados e identidade Flo Studio.',image:'/images/lucrecialeggin.png',options:['PP','P','M','G','GG'],stock:22},
 {id:'camiseta-flo',name:'Camiseta Flo Move',category:'roupas',price:89.90,description:'Camiseta feminina de treino com caimento leve e estampa exclusiva Flo Studio.',image:'/images/lucreciadryftibranca.png',options:['P','M','G','GG'],badge:'Novo',stock:16},
 {id:'jaqueta-flo',name:'Jaqueta Flo Studio',category:'roupas',price:219.90,description:'Jaqueta feminina esportiva para pré e pós-treino, com logo Flo Studio.',image:'/images/jaquetaflo-lu.png',options:['P','M','G'],stock:9},
 {id:'shorts-flo',name:'Shorts Flo Motion',category:'roupas',price:109.90,description:'Shorts feminino de treino com cintura confortável e assinatura Flo Studio.',image:'/images/lucreciashort.png',options:['PP','P','M','G'],stock:14},
 {id:'tenis-flo',name:'Tênis Flo Motion',category:'roupas',price:299.90,description:'Tênis feminino ilustrativo para o dia a dia, com identidade exclusiva Flo Studio.',image:'/images/tenisflo.png',options:['34','35','36','37','38','39','40'],stock:12},
 {id:'garrafa-flo',name:'Garrafa Flo Daily',category:'acessorios',price:59.90,description:'Garrafa reutilizável para acompanhar cada movimento.',image:'/images/garrafaFlo.png',options:['Verde-sálvia','Creme'],stock:25},
 {id:'bolsa-flo',name:'Bolsa Flo Everyday',category:'acessorios',price:109.90,description:'Bolsa de treino espaçosa com acabamento minimalista e assinatura Flo Studio.',image:'/images/bolsa-flo.png',options:['Oliva','Areia'],stock:12},
 {id:'tapete-flo',name:'Tapete Flo Flow',category:'acessorios',price:139.90,description:'Tapete de prática ideal para yoga, Pilates e alongamentos.',image:'/images/flotapeteyoga.png',options:['Verde-sálvia','Terracota'],stock:15},
 {id:'meia-flo',name:'Meias Flo Comfort',category:'roupas',price:34.90,description:'Par de meias femininas esportivas com detalhe bordado Flo Studio.',image:'/images/meia.png',options:['34–36','37–39','40–42'],stock:30},
 {id:'whey-flo',name:'Whey Flo Protein',category:'suplementos',price:159.90,description:'Item ilustrativo de catálogo: suplemento sujeito à validação e rotulagem reais.',image:'/images/flosuplemento.png',options:['Baunilha','Chocolate'],stock:14},
];
export const sessions:Session[] = [
 {id:'s01',courseId:'pilates',weekday:1,time:'07:00',capacity:10,coach:'Beatriz Lima'},
 {id:'s02',courseId:'funcional',weekday:1,time:'18:00',capacity:16,coach:'Marina Costa'},
 {id:'s03',courseId:'yoga',weekday:2,time:'08:00',capacity:14,coach:'Clara Azevedo'},
 {id:'s04',courseId:'ginastica',weekday:2,time:'17:30',capacity:18,coach:'Júlia Mendes'},
 {id:'s05',courseId:'pilates',weekday:3,time:'07:00',capacity:10,coach:'Beatriz Lima'},
 {id:'s06',courseId:'funcional',weekday:3,time:'18:00',capacity:16,coach:'Marina Costa'},
 {id:'s07',courseId:'yoga',weekday:4,time:'08:00',capacity:14,coach:'Clara Azevedo'},
 {id:'s08',courseId:'ginastica',weekday:4,time:'17:30',capacity:18,coach:'Júlia Mendes'},
 {id:'s09',courseId:'pilates',weekday:5,time:'07:00',capacity:10,coach:'Beatriz Lima'},
 {id:'s10',courseId:'funcional',weekday:5,time:'17:00',capacity:16,coach:'Marina Costa'},
 {id:'s11',courseId:'yoga',weekday:6,time:'09:00',capacity:14,coach:'Clara Azevedo'},
 {id:'s12',courseId:'ginastica',weekday:6,time:'10:00',capacity:18,coach:'Júlia Mendes'}
];
const isoDaysAgo=(n:number)=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString()};
export const demoUsers:User[] = [
 {id:'u-aluna',name:'Ana Beatriz',email:'aluna@flostudio.com',role:'member',memberId:'m1'},
 {id:'u-treinadora',name:'Marina Costa',email:'treinadora@flostudio.com',role:'trainer'},
 {id:'u-admin',name:'Fernanda Alves',email:'admin@flostudio.com',role:'admin'},
];
export const initialDB:StudioDB = {
 members:[
  {id:'m1',name:'Ana Beatriz',email:'aluna@flostudio.com',phone:'(89) 99991-1200',plan:'equilibrio',active:true,joinedAt:isoDaysAgo(92)},
  {id:'m2',name:'Larissa Melo',email:'larissa@exemplo.com',phone:'(89) 99991-3120',plan:'integral',active:true,joinedAt:isoDaysAgo(63)},
  {id:'m3',name:'Camila Rocha',email:'camila@exemplo.com',phone:'(89) 99991-2233',plan:'essencial',active:true,joinedAt:isoDaysAgo(50)},
  {id:'m4',name:'Júlia Santos',email:'julia@exemplo.com',phone:'(89) 99991-3344',plan:'equilibrio',active:false,joinedAt:isoDaysAgo(29)},
 ],
 workouts:[
  {id:'w1',memberId:'m1',title:'Força e estabilidade',category:'funcional',description:'3 séries de 12 agachamentos; 3 séries de 10 remadas; prancha de 30s.',scheduledAt:isoDaysAgo(-1),duration:50},
  {id:'w2',memberId:'m1',title:'Fluxo de mobilidade',category:'yoga',description:'Saudação ao sol, respiração guiada e sequência de alongamentos.',scheduledAt:isoDaysAgo(-2),duration:60},
  {id:'w3',memberId:'m2',title:'Centro forte',category:'pilates',description:'Controle respiratório, estabilização do core e mobilidade da coluna.',scheduledAt:isoDaysAgo(-1),duration:50},
  {id:'w4',memberId:'m3',title:'Ritmo e coordenação',category:'ginastica',description:'Aquecimento, movimentos coordenados e alongamento final.',scheduledAt:isoDaysAgo(-3),duration:45},
 ],
 checkins:[
  {id:'c1',memberId:'m1',checkedInAt:isoDaysAgo(1),category:'funcional'},
  {id:'c2',memberId:'m1',checkedInAt:isoDaysAgo(3),category:'yoga'},
  {id:'c3',memberId:'m1',checkedInAt:isoDaysAgo(5),category:'pilates'},
  {id:'c4',memberId:'m2',checkedInAt:isoDaysAgo(2),category:'pilates'},
  {id:'c5',memberId:'m3',checkedInAt:isoDaysAgo(2),category:'ginastica'},
 ],
 bookings:[{id:'b1',memberId:'m1',sessionId:'s03'}],
 orders:[{id:'o1',memberId:'m1',date:isoDaysAgo(6),total:119.90,status:'Concluído',items:[{id:'top-flo',name:'Top Flo Essential',quantity:1,price:119.90,option:'M'}]}],
 products,
};
export const money=(v:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
export const formatDate=(v:string)=>new Date(v).toLocaleDateString('pt-BR');
export const weekdays=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
export const planName=(id:PlanId)=>plans.find(p=>p.id===id)?.title||id;
export const courseName=(id:CourseId)=>courses.find(c=>c.id===id)?.label||id;
