import * as T from "three"
import {weatherAt,coastal,footwork} from "./tides"
import {steps} from "./botany"
import {hazard} from "./hazards"
import {panorama} from "./panorama"
import {cloth} from "./weave"
import {portals,planeOf,gateOf,outposts} from "./atlas"
import {surfaceLevel} from "./render"
import {interior} from "./interiors"
import {skytrail} from "./skytrail"
import {grounds} from "./grounds"
import {record} from "./life"
import {mountMode,gifts} from "./atlas"
import {battleEffects,weaponsFor} from "./effects"
import RAPIER from "@dimforge/rapier3d-compat"
import {camera,scene,render,quality} from "./render"
import {decorate,ground,points,type Obstacle} from "./terrain"
import {hero,animal,part,group,pose,sharedGeometry,random,material} from "./models"
import {regions,wildIds,species,bossId,colors} from "./atlas"
import {type Save,region,lead,team,maxHP,hpLimit,level,has,set,train} from "./save"
import type {Duel} from "./battle"
import {tone,hiss} from "./audio"
import {message,reduced} from "./ui"
const V=T.Vector3,up=new V(0,1,0),origin=new V()
type Actor={kick:T.Vector3;model:T.Group;point:T.Vector3;id:number;hp:number;cool:number;wind:number}
const actor=(model:T.Group,id:number,point:T.Vector3,hp=1):Actor=>({kick:new V(),model,id,point,hp,cool:0,wind:0})
export const keys=new Set<string>()
export function habitatOpen(id:number,night:boolean,wet:boolean){
 if(id>=500)return true
 const a=species[id]
 if(a.rank>=4)return wet
 if(a.rank!==3)return true
 return id%2===0?night:wet||!night
}
export const sites=["Sanctuary","Village market","West stone","River stone","Guardian gate","Hidden cave","Fishing bank","Treasure chest","Lens tower","Old trail","Southern pass","Northern pass"]
export function release(root:T.Object3D){
 root.traverse(o=>{
 if(!(o instanceof T.Mesh))return
 if(o instanceof T.InstancedMesh)o.dispose()
 for(const mat of [o.material].flat())if(mat.userData.unique)mat.dispose()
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
 hazard!:ReturnType<typeof hazard>
 scenery!:ReturnType<typeof panorama>
 root=group(scene);land!:ReturnType<typeof decorate>
 phys=new RAPIER.World({x:0,y:-13,z:0})
 player!:T.Group;follower=new T.Group()
 wild:Actor[]=[];enemies:Actor[]=[];boss!:Actor
 markers:T.Group[]=[]
 room:ReturnType<typeof grounds>|null=null
 rival!:T.Group;sceneStart=-1;finisher=0;stormTimer=0
 coast!:ReturnType<typeof coastal>
 velocity=new V();impact=0;soak=0;tide=-.42;wind=0;air=100
 boat=false;diving=false
 get climate(){return weatherAt(this.s)}
 voyage(){
  if(this.room)return
  if(this.diving){this.diving=false;this.vy=0;return}
  if(this.boat){this.boat=false;return}
  this.unmount()
  if(this.floor(this.pos.x,this.pos.z)>this.tide-.35){message("Enter the water east of the bridge or off the pier at map 18.");return}
  this.boat=true;this.vy=0
 }
 dive(){
  if(this.diving){this.diving=false;this.vy=0;return}
  if(this.floor(this.pos.x,this.pos.z)>this.tide-2.9){message("Find the deep strait by the island, map 19.");return}
  this.unmount();this.boat=false;this.diving=true;this.cameraCut=true
 }
 riding=false
 tracks:T.Mesh[]=[];trackIndex=0
 enterRoom(garden:boolean,page=0){
 this.exitRoom();this.unmount()
 this.room=page<=-2?interior(this.s,page):page===-1?skytrail(this.s):grounds(this.s,garden,page);this.root.visible=false
 }
 exitRoom(){
 if(this.room)release(this.room.root)
 this.room=null;camera.fov=54;camera.updateProjectionMatrix();this.root.visible=true;this.cameraCut=true
 }
 dress(){
 release(this.player)
 const next=hero(this.s.living)
 next.position.copy(this.pos);next.rotation.copy(this.player.rotation)
 this.player=next;this.root.add(next);this.arm=weaponsFor(next)
 }
 unmount(){
 this.boat=false;this.diving=false
 if(!this.riding)return
 this.riding=false;this.refresh();this.vy=0
 this.pos.y=Math.max(-1.42,this.floor(this.pos.x,this.pos.z))
 }
 ride(){
 this.boat=false;this.diving=false
 if(this.riding){this.unmount();return}
 const pet=lead(this.s)
 if(!pet.hp){message("Rest your companion first.");return}
 this.riding=true;this.follower.scale.setScalar(1.65);message(mountMode(pet.id)+" · V or Ride to dismount")
 }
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
 floor(x:number,z:number){
 const base=ground(x,z,this.r)
 if(this.s.sundial.cleared.includes(this.s.index*5+2)&&x>15.3&&x<33&&Math.abs(z-6)<1.37)return Math.max(base,.43+.28*Math.sin((x-15.3)*Math.PI/17.7))
 if(Math.abs(z-4)<1.54&&x>=38&&x<=42)return Math.max(base,.64)
 if(Math.abs(z+16)<1.46&&x>=12&&x<=35){
 const deck=.54+.38*Math.sin((x-12)*.137)
 return Math.max(base,deck)
 }
 return base
 }
 point(i:number){const [x,z]=points[i];return new V(x,this.floor(x,z),z)}
 get phase(){return this.climate.phase}
 available(id:number){
 if(id>=500&&gateOf(id)===4&&!this.s.sundial.cleared.includes(id-500))return false
 return habitatOpen(id,this.day<0,this.wet)
 }
 build(){
 const s=this.s,r=this.r,rng=random(43+s.index)
 this.exitRoom();this.riding=false
 const first=!this.land
 if(!first){this.land.dispose();release(this.root);this.phys.free();this.phys=new RAPIER.World({x:0,y:-13,z:0});this.root=group(scene);this.orb=group(this.root);this.projectile=group(this.root)}
 this.land=decorate(this.root,s.index,quality,s.sundial.plane)
 this.hazard=hazard(this.root,s)
 this.scenery=panorama(this.root,s,quality,(x,z)=>this.floor(x,z))
 this.coast=coastal(this.root,r)
 this.player=hero(s.living)
 this.rival=hero({hair:2,coat:1,accessory:2,armour:1})
 this.rival.getObjectByName("lamp")!.visible=false
 this.root.add(this.rival)
 this.root.add(this.player)
 const sole=new T.CircleGeometry(1,9)
 this.tracks=Array.from({length:18},()=>{
 const mark=new T.Mesh(sole,material(r===1?0x8195ac:0x583f29))
 mark.rotation.order="YXZ";mark.rotation.x=-Math.PI/2;mark.scale.set(.074,.143,1)
 mark.visible=false;this.root.add(mark);return mark
 })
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
 this.wild=[...wildIds(s.index),r*60+52+s.index%5].filter(id=>planeOf(id)===s.sundial.plane).map((id,i)=>{
 const x=id>=500?portals[gateOf(id)][0]+1:species[id].rank>=4?34:id>=350?outposts[(id-350)%3][0]:id>=300?2:[-5,7,-14,10,-19,5][i]+rng()*2
 const z=id>=500?portals[gateOf(id)][1]:species[id].rank>=4?-23:id>=350?outposts[(id-350)%3][1]:id>=300?46:[11,4,-7,-21,23,32][i]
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
 this.velocity.set(0,0,0);this.air=100;this.unmount();this.s.sundial.exposure=0
 this.cameraCut=true;this.player.rotation.y=Math.PI;this.shotTime=0;this.attack=0;this.dodge=0;this.flash=0;this.moving=0;this.pos.copy(this.point(0));this.pos.z+=1;this.vy=0;this.inv=2;this.cool=0;this.stamina=100;this.yaw=0;this.pitch=.28;this.target=-1
 camera.position.copy(this.pos).add(new V(0,3,6))
 }
 refresh(){
 this.riding=false
 release(this.follower)
 const p=lead(this.s);this.follower=animal(p.id,p.form,p.iridescent,p.aspect);this.follower.scale.multiplyScalar(.79);this.follower.position.copy(this.pos).add(new V(1,0,1));this.root.add(this.follower)
 }
 inspect(id=-1,stage=0,variant=false,aspect=0){
 if(this.preview)release(this.preview)
 this.preview=null
 if(id<0)return
 this.preview=animal(id,stage,variant,aspect)
 this.preview.position.set(0,this.floor(0,8),8)
 this.root.add(this.preview)
 }
 change(d:Duel|null){
 this.cameraCut=true;this.duel=d;this.orb.visible=false;this.allyId=-1;this.lastThrow=-10
 if(d){this.enemy=animal(d.enemy.id,d.boss?2:0,d.enemy.iridescent,d.enemy.aspect);this.root.add(this.enemy)}
 else{release(this.enemy);release(this.ally);this.inv=2;this.player.visible=true}
 }
 hit(enemy:Actor,power:number){
 if(enemy.hp<=0)return
 enemy.kick.copy(enemy.model.position).sub(this.pos).setY(0).normalize().multiplyScalar(Math.min(11,power*.32)/species[enemy.id].size)
 enemy.hp-=power;enemy.cool=.35;tone(127,.18,.18,"Effects",46)
 if(enemy.hp<=0){
 if(!reduced)this.finisher=.23
 record(this.s,2);enemy.model.visible=false;this.s.coins+=9;this.s.xp+=16;train(lead(this.s),8);this.s.crystals++
 set(this.s,"hunt");message("Trail cleared · +16 XP · +1 crystal"+(this.s.living.hunts%2===0?" · +1 ore":""))
 }
 }
 action(k:string){
 const s=this.s,w=s.equipped
 if(k==="KeyF")this.lantern=!this.lantern
 if(k==="Space"&&!this.riding&&this.pos.y<=Math.max(-1.42,this.floor(this.pos.x,this.pos.z))+.04)this.vy=species[lead(s).id].element===2?8:6.2
 if(k==="KeyX"&&this.stamina>18&&this.dodge<=0){this.stamina-=18;this.dodge=.29;this.inv=s.skills.includes(1)?.78:.41}
 if(k==="KeyQ"&&this.flash<=0&&lead(s).hp>0){
 const p=lead(s);this.flash=5-p.form*.6;this.inv=1+p.form*.45
 const power=species[p.id].element
 message(gifts[power]+" · Form "+(p.form+1))
 if([5,9].includes(power))this.inv=4+p.form*.55
 if(power===2)this.vy=8
 if(power===11)this.inv=3+p.form*.62
 if(power===1||power===2||power===9)this.stamina=100
 if(power===7&&p.form>0){
 const down=team(this.s).map(i=>s.pets[i]).find(m=>m.hp===0)
 if(down)down.hp=Math.ceil(maxHP(down)*.22)
 }
 this.enemies.forEach(e=>{if(e.model.position.distanceTo(this.pos)<(power===10?12:8+p.form)){this.hit(e,22+p.level+p.form*6+(power===4?30:0));e.cool=[3,6,8].includes(power)?5+p.form:3;e.wind=0}})
 if([0,1,7].includes(species[p.id].element))s.health=Math.min(hpLimit(s),s.health+14+p.form*6)
 tone(280,.6,.18,"Effects",1040);this.lantern=true
 }
 if(k==="KeyZ"&&this.pos.distanceTo(this.coast.obstacle.position)<3&&!has(s,"thorns")){
 set(s,"thorns");s.living.ore++;message("Barrier broken · +1 ore")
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
 const mode=this.riding?mountMode(lead(s).id):""
 const flying=mode==="Flight",water=mode==="Swim"&&this.floor(p.x,p.z)<this.tide-.24
 const dist=dt*(flying?12:water?12:this.riding?9:this.dodge>0?14:run?(s.skills.includes(0)?9:7):4.4)*(!this.riding&&p.x>17&&p.x<31&&species[lead(s).id].element!==1?.58:1)
 this.stormTimer-=dt
 if(this.climate.severe&&this.stormTimer<=0&&!flying){
 this.stormTimer=9
 if(p.x>10&&!this.diving){this.velocity.x+=this.wind*5;message("Storm surge · take shelter inland")}
 }
 const base=this.floor(p.x,p.z),depth=this.tide-base
 const swimming=depth>.77&&!flying
 const slope=new V(this.floor(p.x+.3,p.z)-this.floor(p.x-.3,p.z),0,this.floor(p.x,p.z+.3)-this.floor(p.x,p.z-.3)).multiplyScalar(1/.6)
 const climb=!flying&&!swimming&&slope.dot(v)>.24
 const traction=flying?6:this.r===1&&this.wet?3.4:swimming?5:13
 const pace=this.boat?9:this.diving?3.2:swimming&&!water?2.9:dist/Math.max(.001,dt)
 const nearShelter=this.point(0).distanceTo(p)<5||this.point(1).distanceTo(p)<6||this.point(5).distanceTo(p)<5
 this.hazard(dt,this.climate.severe,nearShelter||this.diving||flying,p,this.velocity,this.inv)
 const exposure=this.climate.severe?6:this.climate.name==="Heatwave"&&run?2:0
 const resist=[1,6,1,2,3][this.r]===species[lead(s).id].element
 const prior=s.sundial.exposure
 s.sundial.exposure=T.MathUtils.clamp(prior+(nearShelter?-20:exposure?exposure*(resist?.28:1):-3)*dt,0,100)
 if(prior<60&&s.sundial.exposure>=60)message("Exposed · seek the market, cave or sanctuary")
 if(s.sundial.exposure>=100){
 s.health-=12;s.sundial.exposure=78;message("Storm injury · shelter or use rations in Menu")
 }
 if(this.climate.name==="Heatwave"&&run)this.stamina=Math.max(0,this.stamina-5*dt)
 if(climb)this.stamina=Math.max(0,this.stamina-15*dt)
 const target=v.clone().multiplyScalar(pace*(climb?.66:1)*(this.soak>.5&&!swimming&&!this.riding?.89:1))
 if(climb&&this.stamina<3)target.copy(slope).multiplyScalar(-3)
 if(swimming){target.z+=this.wet?1.62:.48;target.x+=.53*Math.sin(.21*p.z+this.clock*.61)}
 if(flying||this.boat)target.x+=this.wind*.63
 this.velocity.lerp(target,1-Math.exp(-dt*traction))
 const proposed=p.clone().addScaledVector(this.velocity,dt);proposed.x=T.MathUtils.clamp(proposed.x,-43,62);proposed.z=T.MathUtils.clamp(proposed.z,-68,53)
 if(!flying)for(const o of this.land.solids.concat(this.coast.obstacles)){
 const x=proposed.x-o.x,z=proposed.z-o.z,l=Math.hypot(x,z)
 if(l>0&&l<o.r+.29){proposed.x=o.x+x/l*(o.r+.29);proposed.z=o.z+z/l*(o.r+.29)}
 }
 const walked=Math.hypot(p.x-proposed.x,p.z-proposed.z)
 if(s.journey.eggs.length)s.journey.distance+=walked
 p.x=proposed.x;p.z=proposed.z
 this.vy-=dt*(species[lead(s).id].element===2&&keys.has("Space")&&this.vy<0?5:15);const bed=this.floor(p.x,p.z)
 const y=Math.max(this.tide-.96,bed)
 this.impact=T.MathUtils.damp(this.impact,0,9,dt)
 if(bed>this.tide-.28)this.boat=false
 if(bed>this.tide-2.75)this.diving=false
 this.air=T.MathUtils.clamp(this.air+(this.diving?-5:14)*dt,0,100)
 if(this.diving&&this.air<=0){this.diving=false;message("Out of breath · surfacing")}
 if((swimming||this.boat||this.diving)&&!this.riding){
 const equilibrium=this.diving?bed+.34:this.tide+(this.boat?.19:-.92)+.064*Math.sin(this.clock*3.4)
 this.vy+=15*dt
 this.vy+=dt*(32*(equilibrium-p.y)-8*this.vy)
 p.y=Math.max(bed,p.y+this.vy*dt)
 }else{
 p.y=Math.max(y,p.y+this.vy*dt)
 if(p.y===y){
 this.impact=Math.max(this.impact,Math.min(1,-this.vy*.1))
 if(this.vy< -11&&!this.riding&&!swimming)s.health-=Math.floor((-this.vy-11)*3)
 this.vy=0
 }
 }
 this.coast.update(p,dt,this.clock,!!this.moving,this.tide,has(s,"thorns"))
 const shape=species[lead(s).id].shape
 const seat=[1.07,.19,1.46,.58,.63,1.02,1.45,.53,.23,.75,1.46,1.02][shape]
 if(this.riding){
 this.vy=0;p.y=Math.max(y,water?-.25:-.56)+seat+(flying?4.8+.13*Math.sin(this.clock*2):0)
 for(const d of [-1,1]){
 this.player.getObjectByName("leg"+d)!.rotation.z=d*.53
 }
 }else for(const d of [-1,1])this.player.getObjectByName("leg"+d)!.rotation.z=0
 if(this.moving){
 const turn=Math.atan2(v.x,v.z)-this.player.rotation.y
 this.player.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*19))
 if(this.stepTime<=0&&p.y===y){
 if((this.wet||this.r===1)&&p.y>-.39){
 const foot=this.tracks[this.trackIndex++%this.tracks.length]
 foot.visible=true;foot.rotation.y=this.player.rotation.y
 foot.position.set(p.x+.1*v.z*(this.trackIndex%2?1:-1),p.y+.043,p.z)
 }
 hiss(p.x>16?1800:370,.115,.1,"Effects");this.stepTime=run?.26:.41}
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
 if(this.riding){fp.copy(p);fp.y-=seat}
 if(this.attack>0&&s.equipped!==1&&s.equipped!==3){
 const sweep=Math.sin(this.attack/.36*Math.PI)
 this.player.getObjectByName("arm1")!.rotation.z+=sweep*.63
 this.player.getObjectByName("weapon")!.rotation.y=-.86+1.8*this.attack/.36
 }else this.player.getObjectByName("weapon")!.rotation.y=0
 
 this.rival.position.set(3.5+Math.sin(this.clock*.18)*1.6,0,13+Math.cos(this.clock*.18)*2)
 this.rival.position.y=this.floor(this.rival.position.x,this.rival.position.z)
 this.rival.rotation.y=this.rival.position.distanceTo(p)<3?Math.atan2(p.x-this.rival.position.x,p.z-this.rival.position.z):this.clock*.18+Math.PI/2
 this.target=-1;let near=3.2
 if(!s.sundial.plane)for(let i=0;i<points.length;i++){
 const distance=this.point(i).distanceTo(p)
 if(distance<near){near=distance;this.target=i}
 }
 if(!s.sundial.plane&&this.boss.model.position.distanceTo(p)<4.45&&this.target!==11)this.target=4
 this.wild.forEach((e,i)=>{
 const distance=e.model.position.distanceTo(p)
 if(this.available(e.id)&&distance<3.35&&(this.target<0||this.target>=12&&distance<near)){this.target=i+12;near=distance}
 })
 for(const e of this.enemies){
 if(e.hp<=0||flying)continue
 e.cool-=dt;const m=e.model
 m.position.addScaledVector(e.kick,dt);e.kick.multiplyScalar(Math.exp(-6*dt))
 m.rotation.z=Math.min(.42,e.kick.length()*.053)
 const dist=m.position.distanceTo(p)
 const tracking=dist<9&&p.distanceTo(e.point)<14
 const goal=tracking?p.clone():e.point
 if(tracking&&dist>3){
 if(e.id%3===0)goal.addScaledVector(this.velocity,.33)
 if(e.id%3===1){goal.x+=Math.cos(this.clock*1.6)*1.6;goal.z+=Math.sin(this.clock*1.6)*1.6}
 }
 const dir=goal.clone().sub(m.position);dir.y=0
 if(e.wind>0){
 e.wind-=dt
 if(e.wind<=0){
 if(dist<2.75&&this.inv<=0){s.health-=Math.max(5,16+Math.floor(s.index*.45)-s.armor*2-(s.skills.includes(4)?4:0));this.inv=.92;this.velocity.addScaledVector(dir.normalize(),9);tone(170,.38,.19,"Effects",45)}
 e.cool=1.3
 }
 }else if(dist<2.3&&e.cool<=0)e.wind=.68
 else if(dir.length()>.7&&e.cool<1.4)m.position.addScaledVector(dir.normalize(),dt*(tracking&&dist>4&&e.id%3===2?4.05:2.7))
 m.position.y=this.floor(m.position.x,m.position.z)
 m.rotation.y=Math.atan2(dir.x,dir.z)
 m.children[m.children.length-1].scale.y=e.wind>0?.64:.19
 pose(m,this.clock,e.wind>0||dir.length()<.7?0:.85)
 }
 }
 tick(dt:number,play:boolean,home:boolean){
 if(this.finisher>0&&play){this.finisher-=dt;dt*=.42}
 const t=this.clock+=dt,s=this.s,r=this.r
 if(this.room){surfaceLevel(-.42,false);this.room.tick(dt,play,keys,this.stick);return}
 this.rival.visible=s.sundial.plane===0&&!home&&!this.preview&&!this.duel
 if(this.rival.visible){pose(this.rival,t,.29,true);cloth(this.rival.getObjectByName("torso")!,dt,this.wind,origin,this.rival.rotation.y,reduced)}
 this.scenery(t,dt,play,this.pos,this.tide,reduced);this.land.reveal();if(quality>0||camera.position.x>6)this.land.current(t,this.tide)
 const climate=this.climate
 this.wet=!home&&climate.wet
 this.wind=Math.sin(t*1.45+r)*(climate.severe?3:1)
 this.soak=T.MathUtils.damp(this.soak,this.wet?1:r===0?.34:.03,this.wet?.21:.061,dt)
 this.tide=T.MathUtils.damp(this.tide,-.42+this.soak*.26+(climate.severe?.32:0),1.25,dt)
 this.land.moisture.value=r===1?0:Math.max(this.soak,r===0?.46:0)
 this.land.snowpack.value=r===1?this.soak:0
 if(play)this.walk(dt)
 steps.value.set(this.pos.x,this.pos.z)
 this.land.ring.rotation.z=reduced?0:t*.12
 this.land.ring.rotation.y=reduced?0:Math.sin(t*.4)*.35

 const d=this.duel
 const soil=this.land.groundMaterial
 soil.roughness=T.MathUtils.damp(soil.roughness,this.wet&&r!==1?.43:.98,1.3,dt)
 soil.color.setScalar(.67+.33*soil.roughness)
 const lamp=this.player.getObjectByName("lamp")!
 const bulb=lamp.children.find(o=>o instanceof T.PointLight) as T.PointLight
 bulb.intensity=(this.day>0?2.7:9)*(1+.045*Math.sin(t*19)+.031*Math.sin(t*33))
  this.showcase.visible=home&&!this.preview;if(this.showcase.visible){this.showcase.rotation.y=-.9+Math.sin(t*.3)*.13;pose(this.showcase,t,0)}
 this.fx(d,play&&this.flash>0,this.pos,5-lead(s).form*.6-this.flash,lead(s).id)
 this.player.visible=!home&&!d&&!this.preview;this.follower.visible=!home&&!d&&!this.preview&&lead(s).hp>0
 pose(this.player,t,this.stride,true,this.attack>0?Math.sin(this.attack/.36*Math.PI):0,this.gait,this.vy)
 if(this.riding)for(const d of [-1,1]){
 this.player.getObjectByName("leg"+d)!.rotation.x=-1.11
 this.player.getObjectByName("knee"+d)!.rotation.x=1.35
 }
 if(!this.riding&&!this.diving&&!this.boat&&this.vy===0)footwork(this.player,(x,z)=>this.floor(x,z),this.impact)
 const torso=this.player.getObjectByName("torso")!
 cloth(torso,dt,this.wind,this.velocity,this.player.rotation.y,reduced)
 const mouth=torso.getObjectByName("mouth")
 if(mouth)mouth.scale.y=.005+(this.stamina<20?.006:.001)*Math.abs(Math.sin(t*5))
 const braids=torso.getObjectByName("braids")
 if(braids)braids.rotation.z=.06*this.wind
 if(this.riding)torso.rotation.x=.23+.04*Math.sin(t*7)
 if((this.tide-this.floor(this.pos.x,this.pos.z)>.77)&&!this.riding&&!this.boat){
 torso.rotation.x=1.03
 for(const side of [-1,1])this.player.getObjectByName("arm"+side)!.rotation.z=side*(1.14+.76*Math.sin(t*4))
 }
 this.coast.boat.visible=this.boat&&!d&&!home
 this.coast.boat.position.copy(this.pos).y-=.19
 this.coast.boat.rotation.set(.025*Math.sin(3*t),this.player.rotation.y,.04*this.wind)
 this.coast.shell.visible=!has(s,"pearlCache")
 pose(this.follower,t,this.moving)
 this.boss.model.visible=s.sundial.plane===0&&!home&&!d&&(!has(s,"boss")||!has(s,"tamed"+this.boss.id));if(this.boss.model.visible)pose(this.boss.model,t,0)
 this.wild.forEach((e,i)=>{
 const m=e.model;m.visible=!d&&!home&&!this.preview&&this.available(e.id)
 const dawn=Math.sin(this.phase),sleep=dawn<-.35&&e.id%3===1,hide=this.wet&&species[e.id].element!==1
 const leader=this.wild[0].model.position
 const seek=e.id<500&&i===1&&dawn>.15&&leader.distanceTo(m.position)<15
 const destination=e.point.clone()
 if(!sleep){
 destination.x+=Math.sin(t*.41+i)*1.44+(climate.season-1)*.8
 destination.z+=Math.sin(t*.18+i)*1.07+(hide?2.35:0)
 if(seek)destination.lerp(leader,.48)
 if(e.id<500&&i===2&&t%70>50){destination.x=15;destination.z=e.point.z}
 if(e.id<500&&hide&&i<3)destination.lerp(new V(-9,0,13),.45)
 if(i===3&&this.wild[4]&&dawn>.45)destination.lerp(this.wild[4].model.position,.24)
 if(i===4&&this.wild[3]&&dawn>.45)destination.lerp(this.wild[3].model.position,.24)
 const flee=m.position.clone().sub(this.pos).setY(0)
 if(flee.length()<1.25)destination.addScaledVector(flee.normalize(),1.6)
 }
 const dir=destination.sub(m.position).setY(0),speed=Math.min(1.35,dir.length())
 m.position.addScaledVector(dir.normalize(),dt*speed)
 if(m.visible)for(const other of this.wild.slice(0,i)){
 if(!other.model.visible)continue
 const gap=m.position.clone().sub(other.model.position).setY(0),length=gap.length()
 const spacing=(species[e.id].size+species[other.id].size)*.52
 if(length>0&&length<spacing)m.position.addScaledVector(gap,Math.min(.15,dt*3)*(spacing-length)/length)
 }
 m.position.y=this.floor(m.position.x,m.position.z)
 if(speed>.08)m.rotation.y=Math.atan2(dir.x,dir.z)
 m.rotation.z=sleep?.85:0
 if(i===2&&t%70>58)m.rotation.x=.34;else m.rotation.x=0
 if(m.visible&&(quality>1||m.position.distanceToSquared(camera.position)<625))pose(m,t+i,speed*.64)
 })
 this.markers.forEach((m,i)=>{m.visible=s.sundial.plane===0&&!home&&!d&&!this.preview;m.children[1].position.y=2.9+Math.sin(t*2+i)*.17;m.children[1].rotation.y=t})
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
 release(this.ally);this.allyId=s.pets.indexOf(d.ally);this.ally=animal(d.ally.id,d.ally.form,d.ally.iridescent,d.ally.aspect);this.root.add(this.ally)
 }
 const lung=(time:number)=>reduced?0:Math.max(0,1-Math.abs(d.clock-time-.21)*4.7)
 const throwTime=d.clock-d.throwAt
 const bx=0,bz=8
 this.ally.position.set(bx-2.7+lung(d.strike)*1.72,this.floor(-2.7,bz),bz);this.enemy.position.set(bx+2.7-lung(d.hit)*1.72,this.floor(2.7,bz),bz)
 this.ally.rotation.y=Math.PI/2;this.enemy.rotation.y=-Math.PI/2
 this.enemy.scale.setScalar((d.boss?1.65:1.21)*(d.phase===2?1.16:d.phase===3?1.27:1)*(throwTime<1.5&&throwTime>.67?Math.max(.02,1-(throwTime-.67)*3):1))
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
 const intro=reduced?0:1-T.MathUtils.smoothstep(d.clock,d.boss?.8:.14,d.boss?2.7:1.34)
 const push=lung(d.strike)-lung(d.hit),capture=lung(d.throwAt+.42)
 const impact= Math.abs(push)
 eye.set(reduced?0:Math.sin(t*.34)*.85+intro*(d.boss?4.2*Math.cos(d.clock*1.32):3.45)-push*.91,3.2-intro*1.45-impact*.38,18-intro*4.9-impact*.71-capture*.81)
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
 if(this.sceneStart>=0&&!home&&!d&&!this.preview&&!reduced){
 const u=T.MathUtils.smootherstep(t-this.sceneStart,0,5)
 eye.set(7.3-u*5.6,6.8-4.6*u,13+3.9*u)
 look.set(1.3-u,1.06,17+2.8*u)
 focus=eye.distanceTo(look)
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
 if(dist>[23,33,45,62,75,86][quality])model.visible=false
 const fine=dist<8+quality*5
 if(model.userData.fine!==fine){
 model.userData.fine=fine
 for(const part of model.userData.details as T.Mesh[])part.visible=fine
 }
 }
 if(this.diving&&!home&&!d&&!this.preview){
 camera.position.set(this.pos.x+Math.sin(this.yaw)*1.65,this.pos.y+1.54,this.pos.z+Math.cos(this.yaw)*1.65)
 camera.lookAt(this.pos.x,this.pos.y+.9,this.pos.z);focus=2
 }
 surfaceLevel(this.tide,this.diving&&!home&&!d&&!this.preview)
 render(dt,t,r,focus,cut,home?.78:this.phase,this.wet,home?0:s.sundial.plane)
 }
}
