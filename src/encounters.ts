import {patrols,traps,trapPhase,trapType,camps,barriers} from "./expedition"
import type {Hero} from "./world"

export function encounters(n:number){
 return {n,tabletY:[0,0],pulse:0,cooldown:0,px:0,py:0,
 enemies:patrols[n].map((home,i)=>({
   home,x:home,y:510,dir:1,stun:0,windup:0,charge:0,rest:1+i*.21,
   mode:[0,1,2,1,0,2,3,0,3,2][n],shotX:0,shotY:0,shot:0,velocity:0
 }))}
}
export type Encounters=ReturnType<typeof encounters>;
export function flash(group:Encounters,a:Hero){
 if(group.cooldown>0)return false
 a.lantern=true;
 group.cooldown=3.6;group.pulse=.48;group.px=a.x;group.py=a.y-48
 for(const e of group.enemies){
   if(Math.hypot(e.x-group.px,e.y-group.py)<252){
     e.stun=3.1;e.windup=e.charge=0;e.rest=1.1;
   }
   if(Math.abs(e.shotX-a.x)<260)e.shot=0
 }
 return true
}
export function strike(a:Hero,n:number){
 if(a.hurt>0)return
 a.hp--;a.hurt=n===5?3:1.9;a.vy=-335;a.ground=false;a.climb=false
}
export function advance(group:Encounters,a:Hero,t:number,dt:number){
 const n=group.n
 group.cooldown=Math.max(0,group.cooldown-dt); group.pulse=Math.max(0,group.pulse-dt)
 const safe=a.x>6990||camps.some(x=>Math.abs(a.x-x)<92)||barriers.some(x=>Math.abs(a.x-x)<110)
 for(const e of group.enemies){
   if(Math.abs(a.x-e.home)>1100){e.shot=0;continue}
   const dx=a.x-e.x,phase=t*(1.4+n*.065)+e.home
   if(e.shot>0){
     e.shot-=dt;e.shotX+=e.velocity*dt
     if(Math.abs(e.shotX-a.x)<25&&a.y>e.shotY-6&&a.y-(a.crouch?48:93)<e.shotY+6){
       if(!safe)strike(a,n);e.shot=0
     }
   }
   if(e.stun>0){e.stun-=dt;continue}
   e.rest-=dt
   if(e.windup>0){
     e.windup-=dt
     if(e.windup<=0){
       if(e.mode===3){e.shot=1.5;e.velocity=e.dir*330;e.shotX=e.x;e.shotY=475}
       else e.charge=.69
       e.rest=2.4-n*.062
     }
   }else if(e.charge>0){
     e.charge=Math.max(0,e.charge-dt)
     e.x+=e.dir*(272+n*11)*dt
   }else if(Math.abs(dx)<(e.mode===3?420:275)&&e.rest<=0){
     e.windup=.8-n*.026;e.dir=dx>0?1:-1
   }else{
     const to=e.home+Math.sin(phase)*104-e.x
     e.dir=to>0?1:-1;e.x+=e.dir*Math.min(Math.abs(to),dt*(72+5*n))
   }
   e.x=Math.min(e.home+210,Math.max(e.home-210,e.x))
   e.y=e.mode===0?396+Math.sin(phase)*22+(e.charge?110*Math.sin(e.charge/.69*Math.PI):0):
       e.mode===2?508- (e.charge?153*Math.sin(e.charge/.69*Math.PI):0):
       e.mode===3?491:515
   if(!safe && Math.abs(e.x-a.x)<42 && a.y>e.y-22 && a.y-(a.crouch?48:87)<e.y+19)strike(a,n)
 }
 const type=trapType(n)
 for(const x of traps[n]){
   if(Math.abs(x-a.x)>48)continue
   const u=trapPhase(n,x,t)
   if(u<.61||u>.89)continue
   if(type==="beam"?(a.y>464&&!a.crouch):type==="press"||a.y>(type==="jet"?393:472))strike(a,n)
 }
}


