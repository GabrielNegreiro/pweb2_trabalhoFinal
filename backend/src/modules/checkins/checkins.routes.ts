import { Router } from 'express';
import * as v from '../../shared/validation.js';
import { route,result,fail,found,allow,own,staff,mid,view,memberSelect,productView,orderView,issue,activeMember,makeMember,bump,cachedWorkouts } from '../studio/studio.shared.js';
export const checkInsRouter=Router();
route(checkInsRouter,'get','/me',async({tx,u})=>result(await tx.checkIn.findMany({where:{memberId:mid(u)},orderBy:{checkedInAt:'desc'}})));
route(checkInsRouter,'get','/',async({tx,u})=>{staff(u);return result(await tx.checkIn.findMany({orderBy:{checkedInAt:'desc'}}));});
route(checkInsRouter,'get','/:id',async({tx,u,id})=>{const c=found(await tx.checkIn.findUnique({where:{id}}));own(u,c.memberId);return result(c);});
route(checkInsRouter,'post','/',async({tx,u,req})=>{const data=v.checkin.parse(req.body);own(u,data.memberId);await activeMember(tx,data.memberId);return result(await tx.checkIn.create({data}),201);});
route(checkInsRouter,'delete','/:id',async({tx,u,id})=>{staff(u);await tx.checkIn.delete({where:{id}});return result({ok:true});});
