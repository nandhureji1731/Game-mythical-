import * as T from "three"
import {material,random,group,curve,part} from "./models"
import {colors,species} from "./atlas"
import type {Duel} from "./battle"
const gold=0xffb34b
export function battleEffects(root:T.Group){
 const burst=group(root),ring=new T.Mesh(new T.TorusGeometry(1,.025,7,60),material(gold,2))
 burst.add(ring)
 const rng=random(117)
 const sparks=Array.from({length:32},(_,i)=>{
 const shard=part(burst,gold,0,0,0,.023,.17,.023,new T.OctahedronGeometry(1),2)
 const angle=i*2.4,velocity=.3+rng()*1.4
 return {shard,angle,velocity}
 })
 const beam=new T.PointLight(gold,0,5,2);burst.add(beam)
 return (d:Duel|null,moving:boolean,player:T.Vector3,t:number,active:number)=>{
  burst.visible=false
  if(!d&&!moving)return
  const toss=d&&d.clock-d.throwAt<1.64
  const ally=d?d.strike>=d.hit||d.clock<d.hit:true
  const age=d?d.clock-(toss?d.throwAt+.59:ally?d.strike:d.hit)+.02:t
  if(age<0||age>(toss?1:.65))return
  const u=age/(toss?1:.65)
  const id=d?(ally?d.ally.id:d.enemy.id):active
  const sp=species[id],rare=sp.rank>=4
  const color=toss?gold:colors[sp.element]
  burst.visible=true
  if(d)burst.position.set(ally||toss?2.7:-2.7,1,8)
  else burst.position.copy(player).y+=.78
  ring.material=material(color,1.68)
  ring.scale.setScalar(d?.35+1.12*u:8*u)
  ring.rotation.x=d&&!toss&&rare?u*Math.PI:d?0:Math.PI/2
  beam.intensity=17*Math.sin(Math.PI*u);beam.color.setHex(color)
  for(const {shard,velocity,angle} of sparks){
   const element=sp.element
   const r=velocity*(toss?1-u:u)*(d?rare?1.58:1.3:4.6)
   const a=angle+(rare&&!toss?u*(sp.region+1)*.73:0)
   shard.material=material(color,2)
   shard.position.set(r*Math.cos(a),r*Math.sin(a)+.8*u-1.1*u*u,.47*Math.sin(angle*7)*r)
   shard.scale.set(.032,.19,.028).multiplyScalar(Math.sin(Math.PI*u))
   if(!toss){
 const phase=element*Math.PI/6+u*6.28
 switch(element%6){
 case 0:shard.position.y+=u*.85;shard.scale.x*=2.4;break
 case 1:shard.position.y*=.35;shard.position.z+=r*Math.sin(a);break
 case 2:shard.position.set(r*Math.cos(a+phase),2*u-1,r*Math.sin(a+phase));break
 case 3:shard.position.x+=Math.sin(phase*8+angle)*.29;shard.scale.y*=1.7;break
 case 4:shard.position.y+=u*1.8;shard.position.x*=1-u*.77;break
 case 5:shard.scale.x*=3.7;shard.position.y+=1.4*u*(1-u);break
 }
 if(element>=6)shard.position.applyAxisAngle(new T.Vector3(0,0,1),u*Math.PI)
 }
 shard.rotation.z=a-Math.PI/2
  }
 }
}

export function weaponsFor(hero:T.Group){
 const grip=hero.getObjectByName("weapon")!
 const blades=grip.children.slice()
 const bow=group(grip)
 curve(bow,0x783f22,.036,[[0,-.89,.08],[0,-.52,.28],[0,0,.15],[0,.52,.28],[0,.89,.08]],.52)
 curve(bow,0xcdb386,.006,[[0,-.89,.08],[0,0,-.04],[0,.89,.08]],1)
 const staff=group(grip)
 curve(staff,0x5d3921,.046,[[0,-.88,.06],[0,0,.07],[0,.93,.12]],.88)
 part(staff,0x55ffd6,0,1,.11,.084,.182,.084,new T.OctahedronGeometry(),1.83)
 const second=group(hero.getObjectByName("arm-1")!,0,-.54,.09)
 part(second,0xf0d284,0,0,.115,.2,.048,.04,new T.BoxGeometry())
 part(second,0xaccddd,0,0,.348,.039,.025,.248)
 return (w:number)=>{
 blades.forEach(m=>{
 m.visible=w===0||w===2||w===4
 if(m.name==="blade")(m as T.Mesh).material=w===4?material(0xeec96b,.76,.8):material(0xbccbd5,0,.78)
 })
 bow.visible=w===1;staff.visible=w===3;second.visible=w===2
 grip.scale.z=w===2?.52:w===4?1.28:1
 }
}
