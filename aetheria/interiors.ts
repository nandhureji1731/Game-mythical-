import * as T from "three"
import {group,part,hero,pose,random,animal} from "./models"
import {scene,camera,render} from "./render"
import {region,lead,type Save,has,set,train} from "./save"
import {regions} from "./atlas"
import {message,reduced} from "./ui"
import {tone} from "./audio"
import {cloth} from "./weave"

// Regional archives and the first harbour abroad share a walkable floor and camera.
export function interior(s:Save,page:number){
 const harbour=page===-3,r=region(s),reg=regions[r],seed=random(s.index+33)
 const root=group(scene,0,36,0),box=new T.BoxGeometry(),pill=new T.CylinderGeometry(.86,1,1,10)
 const timber=[0x623320,0x904632,0x665735,0x5b3825,0x914c27][r]
 const brass=0xc38937,red=0xa3321b
 const me=hero(s.living),p=me.position
 root.add(me);p.set(0,0,8);me.rotation.y=Math.PI
 const friend=lead(s),ally=animal(friend.id,friend.form,friend.iridescent,friend.aspect)
 root.add(ally);ally.scale.multiplyScalar(.69)
 const targets=harbour?[[4,5],[-4,-1],[0,-9]]:[[-4,4],[4,1],[-4,-4],[0,-9]]
 const names=harbour?["Tide bell","Red seal","Harbour master"]:[reg.towns[0],reg.towns[1],reg.towns[2],"Keeper’s desk"]
 const floor=harbour?0x79614b:timber
 for(let i=-21;i<=22;i++)part(root,i%4?floor:0x856343,0,-.1,i*.55,13.4,.2,.54,box)
 const water=part(root,0x255766,0,-1,0,70,.15,60,box)
 if(harbour){
 for(let i=0;i<6;i++){
 const z=-11+i*4
 for(const d of [-1,1]){
 part(root,0x33251a,d*6.35,.4,z,.14,2.3,.14,pill)
 part(root,red,d*6.35,.94,z,.13,.15,4,box)
 const tree=group(root,d*(8+seed()*1.2),0,z)
 part(tree,0x4a3430,0,1.9,0,.22,5,.22,pill).rotation.z=-d*.18
 for(let j=0;j<9;j++)part(tree,j%2?0xf7cbcc:0xeea9b8,seed()*3-1.5,4+seed()*1.5,seed()*3-1.5,1.4,1,1.2,new T.IcosahedronGeometry(1,1))
 }
 }
 for(const d of [-1,1])part(root,red,d*3,2.55,-10,.27,5.6,.27,pill)
 part(root,0x30241e,0,5.53,-10,9,.29,.78,box)
 part(root,red,0,4.67,-10,8,.21,.24,box)
 const host=hero({coat:3,armour:2,hair:3,accessory:1})
 host.position.set(0,0,-9.5);root.add(host)
 }else{
 part(root,reg.stone,0,2,-12,15,6,.62,box)
 for(const side of [-1,1]){
 part(root,timber,side*6.65,1.96,0,.38,4,24,box)
 for(let i=-3;i<=3;i++){
 const z=i*3.35
 part(root,reg.stone,side*6,2.3,z,.18,4.7,.18,pill)
 part(root,brass,side*6,4,z,.31,.23,.31,pill)
 for(let j=0;j<4;j++){
 part(root,timber,side*6,.55+j*.78,z,1.12,.082,3.25,box)
 for(let k=0;k<4;k++)part(root,[0x794130,0xb5905d,0x365043,0x715138][(r+j+k)%4],side*6,.82+j*.78,z-1+k*.56,.74,.42+seed()*.18,.5,box).rotation.x=.08*seed()
 }
 }
 }
 for(let i=0;i<7;i++)part(root,i%2?brass:0x824131,0,.012,-8+i*3,3.1,.02,2.9,box)
 for(let i=-5;i<=5;i++)part(root,0xf9c376,i*.56,2,-11.51,.39,2.87,.06,box,.55)
 }
 const geometry=new T.OctahedronGeometry()
 const markers=targets.map(([x,z],i)=>{
 const g=group(root,x,0,z)
 if(!harbour||i<2){
 part(g,timber,0,.48,0,1.19,.95,1,box)
 part(g,brass,0,1,0,1.26,.14,1.04,box,0,.53)
 part(g,0xefd28d,0,1.11,0,.76,.08,.5,box)
 }
 return part(g,0xffbc5d,0,2.15,0,.14,.32,.14,geometry,1.5)
 })
 const lamp=new T.PointLight(0xffcb83,54,17,2);lamp.position.set(0,4,-3);root.add(lamp)
 const key=harbour?"hanamori":"archive"
 const cleared=()=>harbour?s.flags.includes(key):has(s,key)
 let step=cleared()?targets.length:0,hop=0,clock=0
 const velocity=new T.Vector3()
 function use(){
 if(cleared()){message("Route complete · Menu returns to the valley");return}
 const [x,z]=targets[step]
 if(Math.hypot(p.x-x,p.z-z)>2.25){message("Follow the gold diamond to "+names[step]);return}
 step++;tone(275+step*92,.48)
 if(step===targets.length){
 if(harbour){s.flags.push(key);s.orbs[6]++;message("The harbour master marks a new continent on your chart. +1 Celestial orb")}
 else{set(s,key);s.food+=3;s.crystals+=2;message("Archive restored · +3 rations and 2 crystals")}
 train(friend,45)
 }else message((harbour?"The ferryman points to ":"The record names ")+names[step])
 }
 function tick(dt:number,active:boolean,keys:Set<string>,stick:T.Vector2){
 const d=active?dt:0
 clock+=d;hop=Math.max(0,hop-d)
 const axis=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
 const v=new T.Vector3(axis("KeyD","ArrowRight")-axis("KeyA","ArrowLeft"),0,axis("KeyS","ArrowDown")-axis("KeyW","ArrowUp"))
 if(stick.length()>.1)v.set(stick.x,0,stick.y)
 if(v.length())me.rotation.y=Math.atan2(v.x,v.z)
 velocity.lerp(v.normalize().multiplyScalar(5),1-Math.exp(-15*d))
 p.addScaledVector(velocity,d);p.x=T.MathUtils.clamp(p.x,-5.4,5.4);p.z=T.MathUtils.clamp(p.z,-10,10)
 p.y=Math.sin(hop*Math.PI/.6)
 pose(me,clock,velocity.length()*.2,true);cloth(me.getObjectByName("torso")!,d,.15,velocity,me.rotation.y,reduced)
 ally.position.set(p.x+1.1,0,p.z+.7);ally.rotation.y=me.rotation.y;pose(ally,clock,velocity.length()*.2)
 markers.forEach((m,i)=>{m.visible=i===step;m.rotation.y=clock;m.position.y=2.2+.11*Math.sin(clock*3)})
 water.position.y=-1+.09*Math.sin(2*clock)
 camera.position.set(p.x*.75,42.8,p.z+6);camera.lookAt(p.x,36.4,p.z-1.4)
 render(dt,clock,r,9,reduced,harbour?.46:.27,false)
 }
 function label(){
 if(cleared())return "Complete · Return via Menu"
 const [x,z]=targets[step]
 const dir=["↑","↗","→","↘","↓","↙","←","↖"][(Math.round(Math.atan2(x-p.x,p.z-z)*4/Math.PI)+8)%8]
 return names[step]+" · "+dir+" "+Math.round(Math.hypot(x-p.x,z-p.z))+" m"
 }
 return {root,tick,use,label,garden:false,page,pages:1,jump(){if(!hop)hop=.6}}
}
