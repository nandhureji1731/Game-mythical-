import * as T from "three"
import {animal,group,hero,material,part,pose,random} from "./models"
import {scene,camera,render} from "./render"
import {regions} from "./atlas"
import {type Save,region,has,set,lead,train} from "./save"
import {message,reduced} from "./ui"
import {tone} from "./audio"

// A closed flight course. Movement is relative to the camera, forward speed is automatic.
export function skytrail(s:Save){
 const r=region(s),reg=regions[r],rng=random(457+s.index),companion=lead(s)
 const root=group(scene,0,59,0),bird=animal(companion.id,companion.form,companion.iridescent)
 const rider=hero(s.living),craft=group(root)
 rider.getObjectByName("lamp")!.visible=false
 craft.add(bird,rider);bird.scale.setScalar(1.35)
 rider.position.set(0,1.09,0);craft.rotation.y=Math.PI
 const ring=new T.TorusGeometry(2.18,.095,8,64),crystal=new T.OctahedronGeometry(1)
 const stone=new T.DodecahedronGeometry(1,1),slab=new T.BoxGeometry()
 const colors=[0xffb553,0x6bf5c4,0x9a8aff],names=["Past","Present","Echo realm"]
 const layers=colors.map(()=>group(root))
 const gates=Array.from({length:6+r},(_,i)=>{
  const epoch=(i+s.index+Math.floor(i/3))%3
  const x=4.5*Math.sin(i*1.62+r),y=1.8*Math.cos(i*2+r),z=-18-i*19
  const gate=group(root,x,y,z)
  const hoop=new T.Mesh(ring,material(colors[epoch],1.55));gate.add(hoop)
  for(let j=0;j<=epoch;j++)part(gate,colors[epoch],(j-epoch/2)*.63,2.72,0,.18,.36,.19,crystal,1.6)
  for(const side of [-1,1]){
   const a=side*(13+rng()*6),b=-5+rng()*6
   part(root,reg.stone,a,b-3,z,4.8,5.3,4.5,stone).rotation.z=side*.15
   part(root,reg.leaf,a,b+1,z,4.1,1.6,3.8,stone)
   for(let j=-2;j<=2;j++){
    const h=2+rng()*5
    part(layers[0],reg.stone,a+j,b+2+h*.5,z,.69,h,.9,slab)
    part(layers[1],reg.stone,a+j,b+2+h*.18,z,.72,h*.36,.83,slab).rotation.z=j*.14
    part(layers[2],colors[2],a+j,b+3+h*.53,z,.32,h*.55,.44,crystal,.45)
   }
  }
  return {epoch,gate,x,y,z}
 })
 const p=craft.position,velocity=new T.Vector2()
 let time=0,epoch=1,index=0,boost=0,ended=false
 function reset(){
  index=0;epoch=1;boost=0;velocity.set(0,0);p.set(0,0,0)
  for(const g of gates)g.gate.visible=true
 }
 function use(){
  if(ended)return
  epoch=(epoch+1)%3;tone(260+epoch*105,.15)
 }
 function tick(dt:number,active:boolean,keys:Set<string>,stick:T.Vector2){
  const delta=active&&!ended?dt:0
  time+=delta;boost=Math.max(0,boost-delta)
  const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
  const steer=new T.Vector2(held("KeyD","ArrowRight")-held("KeyA","ArrowLeft"),held("KeyW","ArrowUp")-held("KeyS","ArrowDown"))
  if(stick.lengthSq()>.01)steer.set(stick.x,-stick.y)
  steer.clampLength(0,1).multiplyScalar(7.8)
  steer.x+=Math.sin(time*1.8+r)*(.3+r*.22)
  velocity.lerp(steer,1-Math.exp(-delta*7))
  p.x=T.MathUtils.clamp(p.x+velocity.x*delta,-9,9)
  p.y=T.MathUtils.clamp(p.y+velocity.y*delta,-5,5)
  p.z-=delta*((reduced?3.6:4.9)+r*.52+(boost>0?3:0))
  craft.rotation.z=velocity.x*.039;craft.rotation.x=velocity.y*.031
  pose(bird,time,1);pose(rider,time,0,true)
  for(const side of [-1,1]){
   rider.getObjectByName("leg"+side)!.rotation.set(-1,0,side*.56)
   rider.getObjectByName("knee"+side)!.rotation.x=1.41
  }
  const g=gates[index]
  if(g&&p.z<=g.z){
   if(epoch!==g.epoch||Math.hypot(p.x-g.x,p.y-g.y)>2.03){
    message(epoch!==g.epoch?"Change realms with Use before crossing.":"Aim for the centre of the ring.")
    reset()
   }else{
    g.gate.visible=false;index++;tone(340+index*40,.26)
    if(index===gates.length){
     ended=true
     if(!has(s,"skyCourse")){
      set(s,"skyCourse");s.orbs[6]++;train(companion,55)
      message("Sky route charted · Celestial orb and 55 XP")
     }
    }
   }
  }
  layers.forEach((layer,i)=>{layer.visible=i===epoch})
  layers[2].position.y=reduced?0:Math.sin(time)*.6
  camera.position.set(p.x*.83,root.position.y+p.y*.86+2.15,p.z+7)
  camera.lookAt(p.x*.83,root.position.y+p.y*.86+.55,p.z-5)
  const aspect=Math.max(.35,camera.aspect)
  camera.fov=aspect<1?80:63;camera.updateProjectionMatrix()
  render(dt,time,r,9,reduced,[.24,1.28,4.57][epoch],false)
 }
 function label(){
  if(ended)return "Sky route complete · Menu to return"
  const next=gates[index]
  return names[epoch]+" → "+names[next.epoch]+" · "+(index+1)+"/"+gates.length+" · "+Math.ceil(p.z-next.z)+" m"
 }
 return {root,tick,use,label,garden:false,page:-1,pages:1,jump(){if(!boost)boost=.65}}
}
