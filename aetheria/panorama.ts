import * as T from "three"
import {group,part,random,material,curve} from "./models"
import {regions,portals,planeOf} from "./atlas"
import {region,type Save} from "./save"
import {message} from "./ui"

// Broad leaves with folded midribs, tapered tips and wind-torn edges.
function blade(){
 const verts:number[]=[],indices:number[]=[],colors:number[]=[]
 for(let i=0;i<=12;i++){
 const u=i/12,w=Math.pow(Math.sin(Math.PI*u),.67)*.22
 for(let j=-1;j<=1;j++){
 const k=i*3+j+1
 verts.push(w*j,.62*u-.45*u*u-(j?.038:0)*Math.sin(u*3.14),u)
 const c=j===0?1.17:.78+.07*Math.cos(i*2.4)
 colors.push(c,c,c)
 if(i&&j>-1)indices.push(k-4,k-1,k,k-4,k,k-3)
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute("position",new T.Float32BufferAttribute(verts,3))
 g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function panorama(root:T.Group,s:Save,q:number,y:(x:number,z:number)=>number){
 const rng=random(4927+s.index),r=region(s),plane=s.sundial.plane,reg=regions[r]
 const box=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(1),reed=new T.CylinderGeometry(.78,1,1,8)
 const leaf=blade(),bulb=new T.SphereGeometry(1,7,5),shard=new T.OctahedronGeometry()
 const queue=new Map<T.BufferGeometry,{m:T.Matrix4,c:T.Color}[]>(),tmp=new T.Object3D()
 function put(g:T.BufferGeometry,col:number,x:number,h:number,z:number,w:number,b:number,d:number,rx=0,ry=0,rz=0){
 tmp.position.set(x,h,z);tmp.rotation.set(rx,ry,rz,"YXZ");tmp.scale.set(w,b,d);tmp.updateMatrix()
 if(!queue.has(g))queue.set(g,[])
 queue.get(g)!.push({m:tmp.matrix.clone(),c:new T.Color(col).multiplyScalar(.8+rng()*.32)})
 }
 const wood=0x573020,gold=0xd59649,roof=[0x9b4933,0x4a5965,0x865a30,0x694c40,0xb95936][r]
 if(plane===0){
 // A walk-through timber gallery straddles the north road. Sloping tile courses
 // meet at the ridge and carved screens leave the central sightline open.
 for(const side of [-1,1]){
 for(let i=0;i<9;i++){
 const x=side*(3+i*1.32),z=-21
 for(const dz of [-2.7,2.7]){
 put(reed,wood,x,1.75,z+dz,.14,5.65,.14)
 for(const level of [.6,.81,3.95,4.12])put(box,gold,x,level,z+dz,.38,.125,.38)
 }
 put(box,wood,x,2,z,1.34,5.1,.29)
 if(i%3!==0){
 put(box,0xd88c3f,x,2.39,z+.17,1.19,1.86,.16)
 for(let k=-3;k<=3;k++)put(box,wood,x+k*.154,2.4,z+.28,.052,1.9,.096)
 }
 if(i%2===0){
 put(reed,wood,x,3.83,z+3,.026,.94,.026)
 put(bulb,0xfbb355,x,3.43,z+3,.176,.325,.176)
 }
 }
 for(let i=0;i<9;i++){
 const span=15-i*.28,z=-21+side*(3.8-i*.47)
 put(box,roof,0,4.4+i*.27,z,span*2,.156,.65,side*.52)
 if(q>0)for(let j=-Math.floor(span*3);j<=Math.floor(span*3);j++)
 put(reed,roof,j*.33,4.47+i*.27,z,.073,.62,.073,Math.PI/2+side*.51)
 }
 put(box,wood,0,4.31,-21+side*3.32,30.4,.25,.26)
 put(box,roof,side*1.93,6.6,-18.54,5.25,.24,4.48,0,0,-side*.68)
 for(let j=0;j<12;j++)put(box,wood,side*(.17+j*.29),5.77-j*.112,-16.56,.25,2.82-j*.23,.13)
 }
 put(reed,gold,0,8.38,-18.4,.09,1.33,.09)
 for(let j=0;j<16;j++)for(const d of [-1,1]){
 const z=-18.8+j*.38
 put(box,wood,d*8, .33,z,10.6,.23,.37)
 }
 }
 for(let i=0;i<54;i++){
 const x=-29+(i%2?1:-1)*(5+rng()*7),z=-42-rng()*27
 put(stone,reg.stone,x,y(x,z)+.14,z,1+rng()*2,1+rng()*4,1.8,rng()*.25,i)
 }
 for(const x of [-33,-25])put(reed,wood,x,y(x,-63)+2.4,-63,.21,5.9,.21)
 put(box,gold,-29,6.15,-63,9,.26,.36)
 const petals=[0xd53328,0xd9c4e8,0xf0987e,0xfeb537,0xffe6a0]
 for(let i=0;i<(q===0?42:85+q*40);i++){
 const z=rng()*78-43,x=(i%2?1:-1)*(3.1+rng()*10.7)+Math.sin(.27*z)
 const h=y(x,z)
 if(Math.abs(z-16)<1.65&&x<0||r===1&&i%3!==0)continue
 const scale=(.44+rng()*.86)*(plane===1?2:1)
 for(let j=0;j<7;j++){
 const k=scale*(.68+rng()*.7)
 put(leaf,plane===2?0x579289:plane===3?0x5d4d88:j%3?reg.leaf:0x719132,x,h,z,k,k,k,-.08-j*.136,i+j*2.4,.04)
 }
 if(i%5===0){
 put(reed,reg.leaf,x,h+.42,z,.012,.85,.012)
 for(let k=0;k<6;k++)put(bulb,petals[r],x+.083*Math.cos(k*1.047),h+.85,z+.083*Math.sin(k*1.047),.091,.044,.066,.4,k)
 put(bulb,gold,x,h+.89,z,.043,.044,.043)
 }
 }
 // Small stones, leaf litter and seed pods catch the light across the wheel tracks.
 for(let i=0;i<(q+1)*181;i++){
 const z=rng()*69-39,x=1.1*Math.sin(.27*z)+(rng()-.5)*6
 const h=y(x,z),w=.013+.083*rng()**3
 put(i%4?stone:leaf,i%4?reg.stone:0x955622,x,h+.012,z,w*(i%4?1:3),w*.46,w*1.52,0,i*.34)
 }
 const causeway=group(root)
 const boards=new T.InstancedMesh(box,material(0x855830).clone(),39)
 const post=new T.Object3D()
 for(let j=0;j<39;j++){
 const u=(j+.5)/39
 post.position.set(15.3+17.7*u,.339+.28*Math.sin(u*Math.PI),6)
 post.scale.set(.449,.182,2.75);post.rotation.z=.05*Math.cos(u*Math.PI);post.updateMatrix()
 boards.setMatrixAt(j,post.matrix)
 }
 boards.castShadow=boards.receiveShadow=true;causeway.add(boards)
 for(const side of [-1,1])curve(causeway,0x725130,.065,[[15.3,.45,6+1.37*side],[20,.96,6+1.37*side],[28,.96,6+1.37*side],[33,.46,6+1.37*side]],1)
 const monuments=portals.map(([x,z],i)=>{
 const g=group(root,x,y(x,z),z);g.visible=planeOf(500+i)===plane
 if(!g.visible)return g
 const tint=[0xffca70,0xf19045,0xc5eb88,0x80f4ed,0xd8b2ff][i]
 part(g,reg.stone,0,.33,0,1.16,.65,1.16,box)
 const wheel=new T.Mesh(new T.TorusGeometry(.89,.044,8,52),material(tint,.87))
 wheel.position.y=1.69;g.add(wheel)
 part(g,tint,0,1.69,0,.18,.58,.18,shard,1.6).name="needle"
 for(let j=0;j<12;j++){
 const a=Math.PI*j/6
 put(shard,tint,x+.91*Math.cos(a),g.position.y+1.69+.91*Math.sin(a),z,.064,.13,.064,0,0,a-Math.PI/2)
 }
 return g
 })
 if(plane===1){
 for(let j=0;j<15;j++){
 const z=-17+j*.92,h=y(-15,z)
 for(const side of [-1,1])curve(root,0xd8bd90,.15,[[-15+side*2,h,z],[-15+side*2.3,h+2,z],[-15+side*.23,h+3.54+Math.sin(.39*j),z]],.37)
 }
 }else if(plane===2){
 for(let j=0;j<31;j++){
 const a=j*2.4,x=34+Math.cos(a)*8,z=14+Math.sin(a)*8
 put(shard,0x74dad9,x,1.36,z,.79,2.3+rng()*4,.72,0,a,.29)
 }
 }else if(plane===3){
 for(let j=0;j<120;j++){
 const x=rng()*88-44,z=rng()*110-62,h=9+rng()*19
 put(stone,0x58415c,x,h,z,1.27,2.1,1.48,0,j)
 put(shard,0x8ba6da,x,h-1.84,z,.31,1.74,.31)
 }
 }
 for(const [geo,batch] of queue){
 const mat=new T.MeshStandardMaterial({roughness:geo===leaf?.49:.83,vertexColors:geo===leaf,side:geo===leaf?T.DoubleSide:T.FrontSide})
 const inst=new T.InstancedMesh(geo,mat,batch.length)
 batch.forEach(({m,c},i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c)})
 inst.castShadow=geo!==leaf||q>1;inst.receiveShadow=true;root.add(inst)
 }
 const flock=Array.from({length:q?6:2},(_,i)=>{
 const bird=group(root),size=.08+rng()*.06
 part(bird,i%2?0xe9dfc3:0x295371,0,0,0,size,size,.25)
 part(bird,0xfba93a,0,0,.29,.035,.031,.096)
 const wings=[-1,1].map(d=>part(bird,0x344638,d*.22,0,0,.29,.019,.124))
 return {bird,wings}
 })
 const boulder=part(root,reg.stone,-30,-8,-57,.82,.72,.82,new T.IcosahedronGeometry(1))
 const marker=new T.Mesh(new T.RingGeometry(.93,1,32),material(0xea6a25,.85));root.add(marker);marker.rotation.x=-Math.PI/2
 let phase=0,hit=false
 return (t:number,dt:number,play:boolean,p:T.Vector3,tide:number,reduced:boolean)=>{
 causeway.visible=s.sundial.cleared.includes(s.index*5+2)
 monuments.forEach((g,i)=>{
 if(!g.visible)return
 const m=g.getObjectByName("needle")!
 m.rotation.y=reduced?0:t*.8
 m.visible=!s.sundial.cleared.includes(s.index*5+i)
 })
 flock.forEach(({bird,wings},i)=>{
 const a=t*(.32+i*.01)+i
 bird.position.set(18+Math.cos(a)*6,Math.max(tide+1.6,3+i*.28+Math.sin(a*3)),3+Math.sin(a)*14)
 bird.rotation.y=Math.atan2(-6*Math.sin(a),14*Math.cos(a))
 wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.08+.48*Math.sin(t*8+i)))
 })
 if(play)phase=(phase+dt)%6
 const x=-29,z=-57,armed=phase<2.35
 marker.visible=armed;marker.position.set(x,y(x,z)+.17,z)
 if(armed)hit=false
 boulder.visible=phase>=1.7
 boulder.position.set(x,y(x,z)+.8+(phase>1.7?Math.max(0,7-14*(phase-1.7)**2):7),z+Math.max(0,phase-2.4)*2.8)
 boulder.rotation.x=phase*3
 if(play&&phase>2.31&&phase<4&&!hit&&p.distanceTo(boulder.position)<1.35){
 hit=true;s.health-=12;message("Rockfall · skirt the glowing circle")
 }
 }
}
