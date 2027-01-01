import * as T from "three"
import {group,part,random,material} from "./models"
import {regions} from "./atlas"
import {region,type Save} from "./save"
import {ground} from "./terrain"
export const seasons=["Bloom","Heat","Monsoon","Winter"]
export function weatherAt(s:Save){
 const r=region(s),real=s.journey.clock,now=(Date.now()/1000+19800)
 const time=real?now:s.time+42
 const season=real?[3,3,0,0,1,1,2,2,2,0,3,3][new Date(now*1000).getUTCMonth()]:Math.floor(time/360)%4
 const phase=time%(real?86400:360)/(real?86400:360)*Math.PI*2-(real?Math.PI/2:0)
 const cycle=real?now%3600/3600:s.time%125/125
 const wet=cycle>(season===2?.48:season===1?.82:.696)||(!real&&s.index%10===5)
 const severe=wet&&cycle>.895
 return {phase,season,wet,severe,name:severe?["Flood","Blizzard","Flash flood","Gale","Squall"][r]:wet?regions[r].weather:Math.sin(phase)<0?"Night":season===1?"Heatwave":"Clear"}
}

export function coastal(root:T.Group,r:number){
 const rng=random(481+r),box=new T.BoxGeometry(),boat=group(root),oak=0x674330
 for(let k=-7;k<=7;k++){
 const width=1.34-.019*k*k
 part(boat,oak,0,.006+k*k*.005,k*.26,width,.23,.272,box)
 for(const d of [-1,1])part(boat,0x43281a,d*width*.48,.17+k*k*.005,k*.26,.09,.29,.27,box)
 }
 part(boat,oak,0,1.44,-.78,.064,3.1,.064,box)
 for(let j=0;j<12;j++)part(boat,0xf9d59a,.065*j,2.82-j*.169,-.78+.1*Math.sin(j*.28),.12+j*.13,.18,.047,box)
 boat.visible=false
 const chests=group(root)
 const school=Array.from({length:9},(_,i)=>{
 const body=group(chests)
 part(body,i%2?0x5ba5aa:0xdea54e,0,0,0,.094,.139,.31)
 part(body,0x769481,0,0,-.26,.06,.19,.102)
 return body
 })
 for(const x of [45,47,49])for(let i=0;i<8;i++){
 const z=8*i-32
 for(let j=0;j<3;j++)part(chests,0x466b53,x+rng(),ground(x,z,r)+.3,z+rng(),.054,.68,.08).rotation.z=rng()-.5
 }
 const shell=group(root,46,ground(46,5,r)+.5,5)
 part(shell,0x665537,0,0,0,1.2,.86,.86,box)
 for(const d of [-1,1])part(shell,0xe3ac48,d*.42,0,0,.11,.91,.91,box,.62)
 part(shell,0x82f6f3,0,1,0,.13,.35,.13,new T.OctahedronGeometry(),1.3)
 const obstacle=group(root,4,ground(4,28,r)+.33,28)
 for(let i=0;i<4;i++)part(obstacle,oak,0,.15*i,0,2.2,.14,.28,box).rotation.z=Math.sin(i)*.52
 const rock=part(root,regions[r].stone,-2,0,25,.55,.55,.55,new T.IcosahedronGeometry(1))
 const speed=new T.Vector3()
 const obstacles=[{x:4,z:28,r:1.03},{x:-2,z:25,r:.55}]
 const rings=Array.from({length:8},()=>{
 const m=new T.Mesh(new T.RingGeometry(.94,1,28),material(0xb5dace,.24))
 m.rotation.x=-Math.PI/2;m.visible=false;root.add(m);return m
 })
 let next=0,last=0
 function update(p:T.Vector3,dt:number,time:number,moving:boolean,tide:number,cut:boolean){
 school.forEach((fish,i)=>{
 const a=time*.57+i*.38
 fish.position.set(46+1.86*Math.sin(a),-2.84+.33*Math.sin(3*a),5+4.5*Math.cos(a)+i*.28)
 fish.rotation.y=Math.atan2(1.86*Math.cos(a),-4.5*Math.sin(a))
 })
 obstacle.visible=!cut;obstacles[0].r=cut?-1:1.03
 if(rock.position.distanceTo(p)<1.25&&moving)speed.addScaledVector(rock.position.clone().sub(p).setY(0).normalize(),dt*24)
 const a=rock.position
 speed.x+=(ground(a.x-.2,a.z,r)-ground(a.x+.2,a.z,r))*dt*8
 speed.z+=(ground(a.x,a.z-.2,r)-ground(a.x,a.z+.2,r))*dt*8
 speed.multiplyScalar(Math.exp(-3.6*dt));a.addScaledVector(speed,dt)
 a.y=ground(a.x,a.z,r)+.53;rock.rotation.x+=speed.z*dt*2;rock.rotation.z-=speed.x*dt*2
 obstacles[1].x=a.x;obstacles[1].z=a.z
 if(moving&&ground(p.x,p.z,r)<tide+.13&&Math.abs(p.y-tide)<1.3&&time-last>.14){
 const m=rings[next++%rings.length];last=time;m.visible=true;m.position.set(p.x,tide+.03,p.z);m.scale.setScalar(.19)
 }
 for(const m of rings)if(m.visible){m.scale.addScalar(dt);m.visible=m.scale.x<1.08}
 }
 return {boat,shell,obstacle,obstacles,update}
}
export function footwork(player:T.Group,floor:(x:number,z:number)=>number,landing:number){
 const p=player.position,yaw=player.rotation.y
 for(const d of [-1,1]){
 const thigh=player.getObjectByName("leg"+d)!,shin=player.getObjectByName("knee"+d)!
 const reach=-.424*Math.sin(thigh.rotation.x)-.43*Math.sin(thigh.rotation.x+shin.rotation.x)
 const x=p.x+.108*d*Math.cos(yaw)+reach*Math.sin(yaw),z=p.z-.108*d*Math.sin(yaw)+reach*Math.cos(yaw)
 const rise=T.MathUtils.clamp(floor(x,z)-p.y,-.09,.21)
 const bend=2*Math.acos(T.MathUtils.clamp(1-(rise+landing*.11)/.86,.5,1))
 const correction=Math.max(0,bend-shin.rotation.x)
 thigh.rotation.x-=correction*.5;shin.rotation.x+=correction
 thigh.position.y=.924+Math.min(0,rise)
 }
 player.getObjectByName("torso")!.position.y-=landing*.094
}
