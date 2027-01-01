import * as T from "three"
import {battleEffects,weaponsFor} from "./effects"
import RAPIER from "@dimforge/rapier3d-compat"
import {camera,scene,render,quality} from "./render"
import {decorate,ground,points,type Obstacle} from "./terrain"
import {hero,animal,part,group,pose,sharedGeometry,random,material} from "./models"
import {regions,wildIds,species,bossId,colors} from "./atlas"
import {type Save,region,lead,hpLimit,level,has,set,train} from "./save"
import type {Duel} from "./battle"
import {tone,hiss} from "./audio"
import {message,reduced} from "./ui"
const V=T.Vector3,up=new V(0,1,0),origin=new V()
type Actor={model:T.Group;point:T.Vector3;id:number;hp:number;cool:number;wind:number}
const actor=(model:T.Group,id:number,point:T.Vector3,hp=1):Actor=>({model,id,point,hp,cool:0,wind:0})
export const keys=new Set<string>()
export function habitatOpen(id:number,night:boolean,wet:boolean){
 const a=species[id]
 if(a.rank!==3)return true
 return id%2===0?night:wet||!night
}
export const sites=["Sanctuary","Village market","West stone","River stone","Guardian gate","Hidden cave","Fishing bank","Treasure chest","Lens tower","Old trail","Southern pass","Northern pass"]
export function release(root:T.Object3D){
 root.traverse(o=>{
 if(!(o instanceof T.Mesh))return
 if(o instanceof T.InstancedMesh)o.dispose()
 if(sharedGeometry(o.geometry))return
 if(!o.geometry.userData.once){o.geometry.dispose();o.geometry.userData.once=true}
 if(o instanceof T.InstancedMesh||o.geometry instanceof T.PlaneGeometry){
 for(const mat of [o.material].flat()){
 if(!mat.userData.released){mat.dispose();mat.userData.released=true}
 }
 }
 });root.removeFromParent()
}
export class Field{
 root=group(scene);land!:ReturnType<typeof decorate>
 phys=new RAPIER.World({x:0,y:-13,z:0})
 player=hero();follower=new T.Group()
 wild:Actor[]=[];enemies:Actor[]=[];boss!:Actor
 markers:T.Group[]=[]
 stick=new T.Vector2();stamina=100;vy=0;yaw=0;pitch=.31;dist=6;clock=0;cool=0;dodge=0;inv=0;attack=0;flash=0;stepTime=0
 lantern=true;wet=false;moving=0;target=-1;day=1
 ally=new T.Group();enemy=new T.Group();duel:Duel|null=null;orb=group(this.root);projectile=group(this.root)
 preview:T.Group|null=null
 allyId=-1;shotTime=0;shotDir=new V()
 fx!:ReturnType<typeof battleEffects>
 arm!:ReturnType<typeof weaponsFor>
 showcase!:T.Group
 cast!:RAPIER.RigidBody
 lastThrow=-10
 gait=0;stride=0;aim=new V();cameraCut=true
 flightSteps=0
 s:Save
 constructor(s:Save){this.s=s;this.build()}
 get r(){return region(this.s)}
 get pos(){return this.player.position}
 floor(x:number,z:number){return ground(x,z,this.r)}
 point(i:number){const [x,z]=points[i];return new V(x,this.floor(x,z),z)}
 get phase(){return (this.s.time+42)%360/360*Math.PI*2}
 build(){
 const s=this.s,r=this.r,rng=random(43+s.index)
 const first=!this.land
 if(!first){this.land.dispose();release(this.root);this.phys.free();this.phys=new RAPIER.World({x:0,y:-13,z:0});this.root=group(scene);this.player=hero();this.orb=group(this.root);this.projectile=group(this.root)}
 this.land=decorate(this.root,s.index,quality)
 this.root.add(this.player)
 this.fx=battleEffects(this.root)
 this.arm=weaponsFor(this.player)
 this.showcase=animal(r*60+[52,55,54,53,59][r],2)
 this.root.add(this.showcase)
 this.showcase.position.set(9.9,this.floor(9.9,18),18)
 this.showcase.scale.setScalar(2.03);this.showcase.rotation.y=-.9
 this.cast=this.phys.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,-80,0))
 this.phys.createCollider(RAPIER.ColliderDesc.ball(.23).setRestitution(.36).setFriction(.7),this.cast)
 this.phys.createCollider(RAPIER.ColliderDesc.cuboid(4,.05,1).setTranslation(0,.04,8))
 this.phys.timestep=1/120
 for(const obj of this.land.solids){
 this.phys.createCollider(RAPIER.ColliderDesc.cylinder(3,obj.r).setTranslation(obj.x,this.floor(obj.x,obj.z)+2,obj.z))
 }
 this.phys.step()
 this.wild=wildIds(s.index).map((id,i)=>{
 const x=[-5,7,-14,10,-19,5][i]+rng()*2,z=[11,4,-7,-21,23,32][i]
 const m=animal(id);this.root.add(m);m.position.set(x,this.floor(x,z),z)
 return actor(m,id,m.position.clone())
 })
 this.enemies=Array.from({length:3+s.index%3},(_,i)=>{
 const id=r*60+(s.index+13*i)%50
 const m=animal(id);m.scale.multiplyScalar(.91)
 part(m,0xff481c,0,1.94,0,.11,.29,.11,new T.ConeGeometry(1,1,5),2)
 this.root.add(m);const x=[-5,4,-3,8,-16][i],z=[-4,-14,-28,-2,6][i]
 m.position.set(x,this.floor(x,z),z)
 return actor(m,id,m.position.clone(),32+2*s.index)
 })
 const id=bossId(s.index),m=animal(id,2);m.scale.multiplyScalar(1.6)
 this.root.add(m);m.position.copy(this.point(4));this.boss=actor(m,id,m.position.clone())
 this.markers=points.map((_,i)=>{
 const g=group(this.root);g.position.copy(this.point(i))
 const ring=new T.Mesh(new T.TorusGeometry(.84,.034,7,48),material(i===0?0x66ffdf:0xffb751,1.6))
 ring.rotation.x=Math.PI/2;ring.position.y=.18;g.add(ring)
 part(g,0xffdb78,0,2.9,0,.147,.316,.147,new T.OctahedronGeometry(1),1.75)
 return g
 })
 part(this.orb,0x30a8b2,0,0,0,.23,.23,.23,undefined,1)
 for(let i=0;i<3;i++){const band=new T.Mesh(new T.TorusGeometry(.266,.027,8,25),material(0xffcf65,1,1));band.rotation.set(i*.91,.3,i);this.orb.add(band)}
 part(this.projectile,0xffbd46,0,0,0,.111,.111,.33,undefined,2)
 this.orb.visible=this.projectile.visible=false
 this.reset();this.refresh()
 }
 reset(){
 this.cameraCut=true;this.player.rotation.y=Math.PI;this.shotTime=0;this.attack=0;this.dodge=0;this.flash=0;this.moving=0;this.pos.copy(this.point(0));this.pos.z+=1;this.vy=0;this.inv=2;this.cool=0;this.stamina=100;this.yaw=0;this.pitch=.28;this.target=-1
 camera.position.copy(this.pos).add(new V(0,3,6))
 }
 refresh(){
 release(this.follower)
 const p=lead(this.s);this.follower=animal(p.id,p.form,p.iridescent);this.follower.scale.multiplyScalar(.79);this.follower.position.copy(this.pos).add(new V(1,0,1));this.root.add(this.follower)
 }
 inspect(id=-1,stage=0,variant=false){
 if(this.preview)release(this.preview)
 this.preview=null
 if(id<0)return
 this.preview=animal(id,stage,variant)
 this.preview.position.set(0,this.floor(0,8),8)
 this.root.add(this.preview)
 }
 change(d:Duel|null){
 this.cameraCut=true;this.duel=d;this.orb.visible=false;this.allyId=-1;this.lastThrow=-10
 if(d){this.enemy=animal(d.enemy.id,d.boss?2:0,d.enemy.iridescent);this.root.add(this.enemy)}
 else{release(this.enemy);release(this.ally);this.inv=2;this.player.visible=true}
 }
 hit(enemy:Actor,power:number){
 if(enemy.hp<=0)return
 enemy.hp-=power;enemy.cool=.35;tone(127,.18,.18,"Effects",46)
 if(enemy.hp<=0){
 enemy.model.visible=false;this.s.coins+=9;this.s.xp+=16;train(lead(this.s),8);this.s.crystals++
 set(this.s,"hunt");message("Trail cleared · +16 XP · +1 crystal")
 }
 }
 action(k:string){
 const s=this.s,w=s.equipped
 if(k==="KeyF")this.lantern=!this.lantern
 if(k==="Space"&&this.pos.y<=Math.max(-1.42,this.floor(this.pos.x,this.pos.z))+.04)this.vy=species[lead(s).id].element===2?8:6.2
 if(k==="KeyX"&&this.stamina>18&&this.dodge<=0){this.stamina-=18;this.dodge=.29;this.inv=s.skills.includes(1)?.78:.41}
 if(k==="KeyQ"&&this.flash<=0&&lead(s).hp>0){
 this.flash=5;this.inv=1;const p=lead(s)
 const power=species[p.id].element
 if([5,9].includes(power))this.inv=4
 if(power===2)this.vy=8
 if(power===11)this.inv=3
 this.enemies.forEach(e=>{if(e.model.position.distanceTo(this.pos)<8){this.hit(e,22+p.level+p.form*6+(power===4?30:0));e.cool=[3,6].includes(power)?5:3;e.wind=0}})
 if([0,1,7].includes(species[p.id].element))s.health=Math.min(hpLimit(s),s.health+14)
 tone(280,.6,.18,"Effects",1040);this.lantern=true
 }
 if(k!=="KeyZ"||this.cool>0||this.stamina<10)return
 this.stamina-=10;this.cool=[.52,.69,.25,.86,.6][w];this.attack=.36
 const range=[3,23,2.3,15,4][w]
 const dir=new V(-Math.sin(this.yaw),0,-Math.cos(this.yaw))
 const targets=this.enemies.filter(e=>e.hp>0&&e.model.position.distanceTo(this.pos)<range&&
 (range<=4||e.model.position.clone().sub(this.pos).normalize().dot(dir)>.57)).sort((a,b)=>a.model.position.distanceTo(this.pos)-b.model.position.distanceTo(this.pos))
 if(range>4){
 this.shotTime=.6;this.projectile.position.copy(this.pos).add(up)
 this.shotDir.copy(targets.length?targets[0].model.position.clone().sub(this.pos).normalize():dir);this.projectile.lookAt(this.projectile.position.clone().add(this.shotDir))
 }
 for(const enemy of targets.slice(0,w===3?3:1))this.hit(enemy,[18,20,13,28,39][w]+level(s)*1.4+s.forge*5+(s.skills.includes(2)?7:0))
 hiss(690,.23,.21,"Effects")
 }
 walk(dt:number){
 const s=this.s,p=this.pos
 s.time+=dt;this.inv-=dt;this.cool-=dt;this.flash-=dt;this.attack-=dt;this.dodge-=dt;this.stepTime-=dt
 const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
 const v=new V(held("KeyD","ArrowRight")-held("KeyA","ArrowLeft"),0,held("KeyS","ArrowDown")-held("KeyW","ArrowUp"))
 if(this.stick.lengthSq()>.01)v.set(this.stick.x,0,this.stick.y)
 if(this.dodge>0&&!v.length())v.z=-1
 this.moving=v.length()?1:0
 const run=(keys.has("ShiftLeft")||this.stick.length()>.93)&&this.stamina>2&&this.moving
 this.stamina=T.MathUtils.clamp(this.stamina+(run?-8:16)*dt,0,100)
 v.normalize().applyAxisAngle(up,this.yaw)
 const dist=dt*(this.dodge>0?14:run?(s.skills.includes(0)?9:7):4.4)*(p.x>17&&species[lead(s).id].element!==1?.58:1)
 const proposed=p.clone().addScaledVector(v,dist);proposed.x=T.MathUtils.clamp(proposed.x,-28,21);proposed.z=T.MathUtils.clamp(proposed.z,-45,40)
 for(const o of this.land.solids){
 const x=proposed.x-o.x,z=proposed.z-o.z,l=Math.hypot(x,z)
 if(l>0&&l<o.r+.29){proposed.x=o.x+x/l*(o.r+.29);proposed.z=o.z+z/l*(o.r+.29)}
 }
 p.x=proposed.x;p.z=proposed.z
 this.vy-=dt*(species[lead(s).id].element===2&&keys.has("Space")&&this.vy<0?5:15);const y=Math.max(-1.42,this.floor(p.x,p.z))
 p.y=Math.max(y,p.y+this.vy*dt);if(p.y===y)this.vy=0
 if(this.moving){
 const turn=Math.atan2(v.x,v.z)-this.player.rotation.y
 this.player.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*19))
 if(this.stepTime<=0&&p.y===y){hiss(p.x>16?1800:370,.115,.1,"Effects");this.stepTime=run?.26:.41}
 }
 this.stride=T.MathUtils.damp(this.stride,this.moving*(run?1.33:1),15,dt)
 this.gait+=dt*(run?16:11)
 this.player.rotation.z=this.dodge>0?-.32:0
 this.player.getObjectByName("lamp")!.visible=this.lantern
 this.arm(s.equipped)
 if(this.shotTime>0){this.shotTime-=dt;this.projectile.position.addScaledVector(this.shotDir,dt*39)}
 this.projectile.visible=this.shotTime>0
 const follow=p.clone().add(new V(1.42,0,.69).applyAxisAngle(up,this.yaw))
 this.follower.position.lerp(follow,1-Math.exp(-dt*5));this.follower.rotation.y=this.player.rotation.y
 const fp=this.follower.position
 fp.y=Math.max(-.48,this.floor(fp.x,fp.z))
 this.target=-1;let near=3.2
 for(let i=0;i<points.length;i++){
 const distance=this.point(i).distanceTo(p)
 if(distance<near){near=distance;this.target=i}
 }
 if(this.boss.model.position.distanceTo(p)<4.45&&this.target!==11)this.target=4
 this.wild.forEach((e,i)=>{
 const distance=e.model.position.distanceTo(p)
 if(habitatOpen(e.id,this.day<0,this.wet)&&distance<3.35&&(this.target<0||this.target>=12&&distance<near)){this.target=i+12;near=distance}
 })
 for(const e of this.enemies){
 if(e.hp<=0)continue
 e.cool-=dt;const m=e.model
 const dist=m.position.distanceTo(p)
 const goal=dist<8&&p.distanceTo(e.point)<12?p:e.point
 const dir=goal.clone().sub(m.position);dir.y=0
 if(e.wind>0){
 e.wind-=dt
 if(e.wind<=0){
 if(dist<2.75&&this.inv<=0){s.health-=Math.max(5,16+Math.floor(s.index*.45)-s.armor*2-(s.skills.includes(4)?4:0));this.inv=.92;tone(170,.38,.19,"Effects",45)}
 e.cool=1.3
 }
 }else if(dist<2.3&&e.cool<=0)e.wind=.68
 else if(dir.length()>.7&&e.cool<1.4)m.position.addScaledVector(dir.normalize(),dt*2.7)
 m.position.y=this.floor(m.position.x,m.position.z)
 m.rotation.y=Math.atan2(dir.x,dir.z)
 m.children[m.children.length-1].scale.y=e.wind>0?.64:.19
 pose(m,this.clock,e.wind>0||dir.length()<.7?0:.85)
 }
 }
 tick(dt:number,play:boolean,home:boolean){
 const t=this.clock+=dt,s=this.s,r=this.r
 this.land.reveal()
 if(play)this.walk(dt)
 this.land.ring.rotation.z=reduced?0:t*.12
 this.land.ring.rotation.y=reduced?0:Math.sin(t*.4)*.35
 this.wet=!home&&(s.time%125>87||s.index%10===5)
 const d=this.duel
 const soil=this.land.groundMaterial
 soil.roughness=T.MathUtils.damp(soil.roughness,this.wet&&r!==1?.43:.98,1.3,dt)
 soil.color.setScalar(.67+.33*soil.roughness)
 const lamp=this.player.getObjectByName("lamp")!
 const bulb=lamp.children.find(o=>o instanceof T.PointLight) as T.PointLight
 bulb.intensity=(this.day>0?2.7:9)*(1+.045*Math.sin(t*19)+.031*Math.sin(t*33))
  this.showcase.visible=home&&!this.preview;this.showcase.rotation.y=-.9+Math.sin(t*.3)*.13;pose(this.showcase,t,0)
 this.fx(d,play&&this.flash>4.35,this.pos,5-this.flash,lead(s).id)
 this.player.visible=!home&&!d&&!this.preview;this.follower.visible=!home&&!d&&!this.preview&&lead(s).hp>0
 pose(this.player,t,this.stride,true,this.attack>0?Math.sin(this.attack/.36*Math.PI):0,this.gait,this.vy)
 pose(this.follower,t,this.moving)
 this.boss.model.visible=!home&&!d&&(!has(s,"boss")||!has(s,"tamed"+this.boss.id));pose(this.boss.model,t,0)
 this.wild.forEach((e,i)=>{
 const m=e.model;m.visible=!d&&!home&&!this.preview&&habitatOpen(e.id,this.day<0,this.wet)
 m.position.x=e.point.x+Math.sin(t*.41+i)*1.44;m.position.z=e.point.z+Math.sin(t*.18+i)*1.07+(this.wet?1.55:0);m.position.y=this.floor(m.position.x,m.position.z)
 m.rotation.y=Math.sin(t*.45+i)*1.45;pose(m,t+i,.37)
 })
 this.markers.forEach((m,i)=>{m.visible=!home&&!d&&!this.preview;m.children[1].position.y=2.9+Math.sin(t*2+i)*.17;m.children[1].rotation.y=t})
 for(const e of this.enemies)e.model.visible=!home&&!d&&!this.preview&&e.hp>0
 let look=this.pos.clone().addScaledVector(up,1.24),eye=new V(),focus=6
 if(home&&!this.preview){
 const theta=reduced?0:Math.sin(t*.09)
 eye.set(10+theta*1.3,3.25,26);look.set(camera.aspect<1?8:3,1.5,9);focus=8
 }else if(this.preview){
 const g=this.preview
 g.rotation.y=reduced?.65:t*.44;pose(g,t,0)
 const narrow=camera.aspect<1
 focus=(narrow?5.8:4.85)*g.scale.x
 eye.set(0,1.73*g.scale.x,8+focus);look.set((narrow?0:1.36)*g.scale.x,(narrow?-.32:.74)*g.scale.x,8)
 }else if(d){
 d.clock+=dt
 if(this.allyId!==s.pets.indexOf(d.ally)){
 release(this.ally);this.allyId=s.pets.indexOf(d.ally);this.ally=animal(d.ally.id,d.ally.form,d.ally.iridescent);this.root.add(this.ally)
 }
 const lung=(time:number)=>reduced?0:Math.max(0,1-Math.abs(d.clock-time-.21)*4.7)
 const throwTime=d.clock-d.throwAt
 const bx=0,bz=8
 this.ally.position.set(bx-2.7+lung(d.strike)*1.72,this.floor(-2.7,bz),bz);this.enemy.position.set(bx+2.7-lung(d.hit)*1.72,this.floor(2.7,bz),bz)
 this.ally.rotation.y=Math.PI/2;this.enemy.rotation.y=-Math.PI/2
 this.enemy.scale.setScalar((d.boss?1.65:1.21)*(d.phase===2?1.16:1)*(throwTime<1.5&&throwTime>.67?Math.max(.02,1-(throwTime-.67)*3):1))
 pose(this.ally,t,lung(d.strike));pose(this.enemy,t,lung(d.hit))
 this.orb.visible=throwTime<1.7
 if(this.orb.visible){
 if(this.lastThrow!==d.throwAt){
 this.lastThrow=d.throwAt;this.flightSteps=0
 this.cast.setTranslation({x:-2.7,y:1,z:bz+.22},true)
 this.cast.setLinvel({x:5.4/.84,y:5.46,z:0},true)
 }
 while(this.flightSteps<Math.floor(throwTime*120)){
 if(this.flightSteps===101)this.cast.setLinvel({x:0,y:-3,z:0},true)
 this.phys.step();this.flightSteps++
 }
 const ball=this.cast.translation()
 this.orb.position.set(ball.x,ball.y,ball.z);this.orb.rotation.y=t*8
 const core=this.orb.children[0] as T.Mesh;core.material=material(colors[d.orb],1.2)
 }
 // Establish the incoming opponent, then follow the attack or capture arc.
 const intro=reduced?0:1-T.MathUtils.smoothstep(d.clock,.14,1.34)
 const push=lung(d.strike)-lung(d.hit),capture=lung(d.throwAt+.42)
 const impact= Math.abs(push)
 eye.set(reduced?0:Math.sin(t*.34)*.85+intro*3.45-push*.91,3.2-intro*1.45-impact*.38,18-intro*4.9-impact*.71-capture*.81)
 look.set(intro*2.61+push*.55+capture*.77,.34+.61*intro+.26*capture,bz)
 if(camera.aspect<1)eye.z+=8*(1/camera.aspect-1)
 focus=eye.distanceTo(look)
 }else{
 eye.set(Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.yaw)*Math.cos(this.pitch))
 const ray=new RAPIER.Ray(look,eye),hit=this.phys.castRay(ray,this.dist,true)
 let distance=hit?Math.max(.76,hit.timeOfImpact-.38):this.dist
 // Sweep the sightline over terrain, including the bank when looking uphill.
 for(let step=.75;step<distance;step+=.25){
 const x=look.x+eye.x*step,z=look.z+eye.z*step
 if(look.y+eye.y*step<Math.max(-.42,this.floor(x,z))+.31){distance=step;break}
 }
 eye.multiplyScalar(distance).add(look)
 eye.y=Math.max(eye.y,this.floor(eye.x,eye.z)+.52,.08)
 focus=distance
 }
 const cut=reduced||this.cameraCut
 this.cameraCut=false
 camera.position.lerp(eye,cut?1:1-Math.exp(-dt*(d?8:13)))
 this.aim.lerp(look,cut?1:1-Math.exp(-dt*(d?10:24)))
 if(!d&&!home&&!this.preview){
 const line=camera.position.clone().sub(this.aim),length=line.length()
 if(length>.01){
 line.normalize()
 const block=this.phys.castRay(new RAPIER.Ray(this.aim,line),length,false)
 if(block)camera.position.copy(this.aim).addScaledVector(line,Math.max(.54,block.timeOfImpact-.34))
 }
 focus=camera.position.distanceTo(this.aim)
 }
 camera.lookAt(this.aim)
 const fov=reduced?54:d?53-3*Math.exp(-d.clock*2):54+Math.max(0,this.stride-1)*10+Math.max(0,this.dodge)*11
 camera.fov=T.MathUtils.damp(camera.fov,fov,7,dt);camera.updateProjectionMatrix()
 for(const actor of this.wild.concat(this.enemies,this.boss)){
 const model=actor.model,dist=model.position.distanceTo(camera.position)
 if(dist>48+quality*8)model.visible=false
 const fine=dist<14+quality*5
 if(model.userData.fine!==fine){
 model.userData.fine=fine
 for(const part of model.userData.details as T.Mesh[])part.visible=fine
 }
 }
 render(dt,t,r,focus,cut,home?.78:this.phase,this.wet)
 }
}
