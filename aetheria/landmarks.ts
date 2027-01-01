import * as T from "three"
import {group,part,curve,material,random} from "./models"
import {regions} from "./atlas"
const slate=0x3c4246,wood=0x693923,brass=0xc6893c
export function monuments(parent:T.Group,index:number,y:(x:number,z:number)=>number){
 const r=Math.floor(index/10),k=index%10,reg=regions[r],rng=random(710+index)
 const block=new T.BoxGeometry(),column=new T.CylinderGeometry(.86,1,1,10),taper=new T.ConeGeometry(1,1,6)
 const set=group(parent)
 const stone=reg.stone
 // Pair of regional entrance landmarks framing the approach to the archive.
 for(const side of [-1,1]){
 const g=group(set,side*(r===2?13:19),y(19*side,-34),-34)
 g.rotation.y=-side*.35
 if(r===0){
  // Long timber galleries with projecting roofs and pierced screens.
  part(g,stone,0,.48,0,13,1,4,block)
  for(let j=-5;j<=5;j++){
   part(g,wood,j,2.62,1.43,.097,3.47,.097,column)
   part(g,brass,j,3.96,1.43,.17,.23,.17,column)
   part(g,wood,j,2.46,-1,.98,3,.12,block)
   part(g,0xff9134,j,2.51,-.93,.64,1.59,.07,block,.83)
   for(let u=-1;u<2;u++)part(g,wood,j+.17*u,2.5,-.84,.061,1.67,.08,block)
  }
  for(const d of [-1,1])part(g,0x94361d,0,5,d*1.5,14,.23,3.55,block).rotation.x=d*.54
  curve(g,wood,.11,[[-7.4,6.58,0],[-6,5.97,0],[6,5.97,0],[7.4,6.58,0]],1)
 }else if(r===1){
  for(let j=0;j<4;j++)part(g,slate,0,j*.48,0,7-j,.55,7-j,block)
  part(g,0xe1d8bd,0,4,0,3.04,4.53,3.04,column)
  for(let j=0;j<4;j++){
   part(g,0x443333,0,6+j*1.1,0,5.42-j,1.67,5.42-j,taper)
   part(g,0xe2ecf9,0,6.28+j*1.1,0,4.96-j,1.61,4.96-j,taper)
  }
  for(let j=0;j<7;j++)part(g,j%2?0xc44932:0x27657c,-6+j,6-j*.29,1.5,.76,.63,.026,block).rotation.z=.12
  curve(g,wood,.025,[[-7,6.63,1.5],[-3,5.38,1.5],[1,4.48,1.5]],1)
 }else if(r===2){
  for(let j=0;j<10;j++){
   const x=-5+j
   curve(g,j%2?0x43502f:wood,.46,[[x,-2,4],[x*.26,2,1],[x*.29,7,0],[x*1.62,12,1]],.48)
   part(g,reg.leaf,x*1.64,12,1,4,3,4)
   curve(g,0x244c33,.064,[[x,11,0],[x-.55,8,0],[x+.63,3+rng()*3,1]],.2)
  }
 }else if(r===3){
  part(g,stone,0,4,0,6.32,10,6.32,column)
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8
   part(g,stone,5*Math.sin(a),9,5*Math.cos(a),1.05,2,1.35,block).rotation.y=a
   part(g,0x291d1b,4.93*Math.sin(a),6,4.93*Math.cos(a),.32,1.38,.64,block).rotation.y=a
  }
  part(g,wood,0,11,0,.1,7,.1,column)
  part(g,0xb94d28,1.61,13,0,3.2,1.71,.035,block)
 }else{
  for(let j=0;j<8;j++)part(g,stone,0,.96+j*1.41,0,8-j*.8,1.58,6-j*.65,block)
  for(let j=-2;j<=2;j++){
   part(g,brass,j*.82,12,0,.31,.93,.31,taper,.25,.73)
   part(g,0x42251d,j*1.43,3,2.74,.51,2.58,.34,block)
  }
 }
 }
 const ring=group(set,0,3.44,-39)
 for(let i=0;i<3;i++){
 const rim=new T.Mesh(new T.TorusGeometry(1.53+i*.39,.042,8,64),material(brass,.34,.75))
 rim.rotation.y=i*.38;ring.add(rim)
 }
 for(let i=0;i<12;i++){
 const a=i*Math.PI/6
 part(ring,0xffc662,Math.sin(a)*2,Math.cos(a)*2,0,.094,.31,.094,taper,1.2).rotation.z=-a
 }
 // Each chapter has a different silhouette along the west ridge.
 const ridge=group(set,-31,1,0)
 if(k===2||k===5){
  for(let i=0;i<18;i++){
   const x=10+i*.13
   part(ridge,slate,x,1,-9+i*.64,1.7,1.7,1.7)
   part(ridge,0x6ba7a6,x+1,4,-9+i*.64,.28,11+rng()*4,.63,column,.14)
  }
 }else if(k===1||k===7){
  for(let j=-5;j<=5;j++){
   const h=8+rng()*18
   part(ridge,wood,0,h*.46,j*5,1.29,h,1.29,column)
   for(let l=0;l<5;l++)part(ridge,reg.leaf,4*Math.cos(l),h+rng()*3,j*5+3*Math.sin(l),6,4,5)
  }
 }else{
  for(let j=0;j<14;j++){
   const h=4+5*Math.sin(j*.57+k)+rng()*4
   part(ridge,stone,0,h*.5,4*j-25,3.2,Math.max(1,h),3.2,block).rotation.z=rng()*.21
   if(k>5)part(ridge,brass,0,h,4*j-25,1,2,1,taper,.24,.59)
  }
 }
 return ring
}
