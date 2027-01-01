import * as T from "three"
import {group,part,animal,pose,hero,material} from "./models"
import {scene,camera,render,quality} from "./render"
import {regions} from "./atlas"
import {type Save,region,has,set,petName,train,maxHP} from "./save"
import {message,reduced} from "./ui"
import {tone} from "./audio"

export function grounds(s:Save,garden:boolean,page=0){
 const root=group(scene,0,35,0),stone=regions[region(s)].stone,box=new T.BoxGeometry()
 const me=hero(s.living);root.add(me);me.position.set(0,0,8);me.rotation.y=Math.PI
 const floor=garden?regions[region(s)].soil:stone
 for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++)
 part(root,floor,i*2,-.17,j*2,1.99,.32,1.99,box)
 for(const d of [-1,1]){
 part(root,stone,d*9,1,0,.48,2,22,box)
 for(let j=-4;j<=4;j++){
  const x=d*8,z=j*2
  part(root,stone,x,2,z,.74,4,.74,box)
  part(root,0xb48b47,x,3.8,z,.98,.24,.98,box,0,.51)
  if(garden){
   part(root,regions[region(s)].leaf,x,4.5,z,1.55,1.3,1.5)
   for(let k=0;k<4;k++)part(root,0xe8bb6a,x-d*.7,.38,z+k*.28,.12,.14,.1)
  }else{
   part(root,0xf8b74a,x-d*.52,2,z,.12,.37,.14,undefined,1.9)
   part(root,stone,x-d*.42,1.56,z,.57,.19,.59,box)
  }
 }
 }
 part(root,stone,0,2,-11,18,4,.65,box)
 for(let j=0;j<4;j++)part(root,stone,0,.19+j*.31,-9.8,9-j*1.5,.34,2.85-j*.38,box)
 const flame=new T.PointLight(garden?0xffdf9f:0x62abff,38,13,2)
 flame.position.set(0,3,-6);root.add(flame)
 const cap=quality<2?5:8
 const pets=garden?s.pets.slice(page*cap,page*cap+cap).map((p,i)=>{
  const m=animal(p.id,p.form,p.iridescent,p.aspect);root.add(m);m.scale.setScalar(.88)
  return {m,p,i}
 }):[]
 const traps:T.Mesh[]=[],tiles:T.Mesh[]=[]
 const order=[[0,2,1],[2,0,1],[1,2,0],[0,1,2],[1,0,2],[2,1,0]][(s.index*5+region(s))%6]
 const names=["Amber","Jade","Azure"],colors=[0xffae38,0x52ec98,0x5badff]
 let step=has(s,"vault")?3:0,clock=0,near=-1,nearPet=-1,stun=0,hop=0
 if(!garden){
  for(let i=0;i<3;i++){
   tiles.push(part(root,colors[i],(i-1)*5,.07,1,1.95,.14,1.95,box,.6))
   part(root,colors[order[i]],(i-1)*1.45,3,-10.6,.29,.48,.22,new T.OctahedronGeometry(),1.3)
  }
  for(let j=0;j<3;j++)traps.push(part(root,0xea532c,0,.28,4.8-j*4.3,4.9,.18,.38,box,1.25))
  part(root,0xa47234,0,.68,-8,1.6,1.25,1,box,0,.45)
  part(root,0xffc65a,0,1.25,-8,1.73,.15,1.12,box,1)
 }
 const p=me.position
 function use(){
  if(garden){
   if(nearPet<0){message("Approach a companion to feed it.");return}
   const pet=pets[nearPet].p
   if(!s.food){message("Gather rations at the fishing bank.");return}
   s.food--;train(pet,25);pet.hp=maxHP(pet);message(petName(pet)+" · +25 XP and full health");return
  }
  if(has(s,"vault")){message("The vault is empty. Try the next chapter.");return}
  if(near>=0&&step<3){
   step=near===order[step]?step+1:0
   tone(220+step*115,.28)
   message(step===3?"The altar is unlocked.":step?"Seal "+step+" awakened":"The seals reset.")
  }else if(step===3&&Math.hypot(p.x,p.z+8)<2.2){
   set(s,"vault");s.living.vaults++;s.living.pearls+=2;s.living.ore+=3;s.crystals+=4
   message("Vault opened · 2 pearls, 3 ore, 4 crystals")
  }else message("Stand on the next seal and press Use.")
 }
 function tick(dt:number,active:boolean,keys:Set<string>,stick:T.Vector2){
  const stepTime=active?dt:0
  clock+=stepTime;stun-=stepTime;hop=Math.max(0,hop-stepTime)
  const v=new T.Vector2()
  const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
  if(active){
   v.set(held("KeyD","ArrowRight")-held("KeyA","ArrowLeft"),held("KeyS","ArrowDown")-held("KeyW","ArrowUp"))
   if(stick.length()>.1)v.copy(stick)
   v.normalize()
  }
  p.x=T.MathUtils.clamp(p.x+v.x*dt*5,-7,7);p.z=T.MathUtils.clamp(p.z+v.y*dt*5,-8.5,9.5)
  p.y=Math.sin(hop/.66*Math.PI)*1.38
  if(v.length())me.rotation.y=Math.atan2(v.x,v.y)
  pose(me,clock,v.length(),true)
  nearPet=-1;let best=2.55
  for(const {p:pet,m,i} of pets){
   const t=clock*(.24+pet.id%5*.023)+i*1.68
   m.position.set((i%3-1)*4+Math.sin(t)*2,0,5-Math.floor(i/3)*5+Math.cos(t)*2)
   m.rotation.y=t+Math.PI/2;pose(m,clock+i,.55)
   const dist=m.position.distanceTo(p)
   if(dist<best){nearPet=i;best=dist}
  }
  near=-1
  tiles.forEach((m,i)=>{
   if(p.distanceTo(m.position)<1.42)near=i
   m.material=material(colors[i],order.slice(0,step).includes(i)?2:.46)
  })
  traps.forEach((m,i)=>{
   m.position.x=4.6*Math.sin(clock*(reduced?.68:1.24+s.index*.009)+i*2.5)
   if(active&&step<3&&stun<=0&&p.y<.52&&Math.abs(p.x-m.position.x)<2.56&&Math.abs(p.z-m.position.z)<.43){
    stun=1.3;p.set(0,0,8);message("Caught by a ward. Jump over the moving beams.")
   }
  })
  camera.position.set(p.x*.84,42,p.z+6.4)
  camera.lookAt(p.x,35.38,p.z-.6);render(dt,clock,region(s),9,reduced,garden?.95:.14,false)
 }
 function label(){
  if(garden)return nearPet<0?"Walk up to a companion · Use to feed":petName(pets[nearPet].p)+" · Use to feed"
  if(has(s,"vault"))return "Vault cleared"
  if(step===3)return "Use the gold altar"
  return order.map((n,i)=>(i<step?"✓ ":"")+names[n]).join(" → ")
 }
 return {root,tick,use,label,garden,page,pages:Math.ceil(s.pets.length/cap),jump(){if(hop===0)hop=.66}}
}
