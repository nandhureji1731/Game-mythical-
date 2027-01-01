import * as T from "three"
import {type Save,region,lead} from "./save"
import {species} from "./atlas"
import {material} from "./models"
import {message,reduced} from "./ui"

export function hazard(root:T.Group,s:Save){
 const r=region(s),tint=[0x51c6e8,0xc2efff,0xffd077,0xc0edcd,0xff8656][r]
 const center=new T.Vector3(),circle=new T.Mesh(new T.RingGeometry(.94,1,48),material(tint,.92))
 circle.rotation.x=-Math.PI/2;root.add(circle)
 const debris=new T.InstancedMesh(new T.OctahedronGeometry(1),material(tint,.67).clone(),28)
 debris.frustumCulled=false;root.add(debris)
 const tr=new T.Object3D()
 let delay=0,age=0,struck=false
 return (dt:number,severe:boolean,safe:boolean,p:T.Vector3,wind:T.Vector3,inv:number)=>{
 if(!severe||safe){delay=0;age=0;circle.visible=debris.visible=false;return}
 delay-=dt
 if(delay<=0){
 center.copy(p);center.y+=.12;age=0;delay=6;struck=false
 message(["Surge","Falling ice","Lightning","Whirlwind","Meteor shower"][r]+" · leave the marked area")
 }
 age+=dt
 const radius=[3.6,2.5,2.15,3.1,2.7][r]
 circle.visible=age<2.65;circle.position.copy(center);circle.scale.setScalar(radius)
 debris.visible=age<2.65&&!reduced
 if(debris.visible)for(let i=0;i<28;i++){
 const a=i*2.4+age*(r===3?5:.6),b=radius*(.15+(i%7)*.12)
 const height=r===0?.15+Math.sin(age*7+i)*.08:r===3?i*.124:r===2?i*.21:Math.max(0,(1.95-age)*7+i*.1)
 const dist=r===2?.15:b
 tr.position.set(center.x+Math.sin(a)*dist,center.y+height,center.z+Math.cos(a)*dist)
 tr.scale.set(.074,r===2?.23:r===1?.32:.087,r===0?.44:.083)
 tr.rotation.set(.11,a,.07);tr.updateMatrix();debris.setMatrixAt(i,tr.matrix)
 }
 if(debris.visible)debris.instanceMatrix.needsUpdate=true
 if(age>2.15&&!struck){
 struck=true
 if(Math.hypot(p.x-center.x,p.z-center.z)>radius||inv>0)return
 const protect=species[lead(s).id].element===[1,6,3,2,4][r]
 const loss=protect?3:10+2*r
 s.health-=loss;wind.x+=r===3?18:5;wind.z+=r===0?18:3
 message((protect?"Your leader shields you · ":"Impact · ")+loss+" health lost")
 }
 }
}
