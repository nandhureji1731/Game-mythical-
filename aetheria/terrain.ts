import * as T from "three"
import {monuments} from "./landmarks"
import {regions,chapter} from "./atlas"
import {material,random,noise,group,part,curve} from "./models"
export const waterY=-.42
export function ground(x:number,z:number,r:number){
 const d=Math.min(1,Math.abs(x)/14)
 return .19*Math.sin(.28*z)+d*(.51*Math.sin(z*.27+x*.19+r)+.28*Math.sin(1.08*x+.19*z))-
 Math.max(0,Math.min(3,(x-16)*.51))+Math.max(0,-x-27)*.31
}
const basePoints=[
 [0,19],[-9,16],[-10,1],[11,-10],[0,-36],[-22,-22],[15,7],[-17,30],[10,-28],[-25,-4],[6,27],[-7,-42]
]
export const points=basePoints.map(p=>p.slice())
export function layout(index:number){
 const rng=random(5167+index*127)
 for(const i of [2,3,7,8,9]){
   const [x,z]=basePoints[i]
   points[i]=[x+Math.round((rng()-.5)*6),z+Math.round((rng()-.5)*9)]
 }
}
export type Obstacle={x:number,z:number,r:number}
export function decorate(scene:T.Object3D,index:number,quality:number){
 layout(index)
 const r=Math.floor(index/10),reg=regions[r],rng=random(971+index*417),root=group(scene),solids:Obstacle[]=[]
 const y=(x:number,z:number)=>ground(x,z,r)
 const mesh=new T.PlaneGeometry(172,176,172,176);mesh.rotateX(-Math.PI/2)
 const pts=mesh.attributes.position,cols=[]
 for(let i=0;i<pts.count;i++){
 const x=pts.getX(i),z=pts.getZ(i),h=y(x,z)
 pts.setY(i,h)
 const path=Math.abs(x-1.1*Math.sin(z*.27))<2+rng()*.62 || Math.abs(z-16)<1.6&&x<9 || Math.abs(z+.9*x+17)<1.3&&x<14
 const base=new T.Color(path? (r===1?0x8899a7:0xbe9061):x>15?0x998a6e:reg.soil)
 base.multiplyScalar(.72+rng()*.36+.1*Math.sin(.6*x+z*.21))
 cols.push(base.r,base.g,base.b)
 }
 mesh.computeVertexNormals();mesh.setAttribute("color",new T.Float32BufferAttribute(cols,3))
 const tex=noise(256);tex.repeat.set(43,44)
 const land=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,map:tex,bumpMap:tex,bumpScale:.16,roughness:.92}))
 land.receiveShadow=true;root.add(land)
 // Batch repeated architecture, foliage, and stones by surface and geometry.
 const box=new T.BoxGeometry(),trunk=new T.CylinderGeometry(.7,1,1,9),rock=new T.DodecahedronGeometry(1,1)
 const crown=new T.ConeGeometry(1,1,10),leaf=new T.SphereGeometry(1,8,5)
 const blade=new T.BufferGeometry()
 blade.setAttribute("position",new T.Float32BufferAttribute([-.04,0,0,.04,0,0,.03,.71,.14, .04,0,0,.12,.88,.19,.03,.71,.14],3));blade.computeVertexNormals()
 const batches=new Map<T.BufferGeometry,Map<number,T.Matrix4[]>>(),tmp=new T.Object3D()
 function add(g:T.BufferGeometry,color:number,x:number,h:number,z:number,w:number,b:number,d:number,rx=0,ry=0,rz=0){
 if(!batches.has(g))batches.set(g,new Map())
 const batch=batches.get(g)!
 if(!batch.has(color))batch.set(color,[])
 tmp.position.set(x,h,z);tmp.scale.set(w,b,d);tmp.rotation.set(rx,ry,rz,"YXZ");tmp.updateMatrix()
 batch.get(color)!.push(tmp.matrix.clone())
 }
 function free(x:number,z:number,radius:number){
 return !(x>6&&x<14&&z>12&&z<29)&&!(Math.abs(x)<6&&z>5&&z<21)&&Math.abs(x)>3.4+radius&&points.every(([a,b])=>Math.hypot(x-a,z-b)>radius+2.5)
 }
 const stone=reg.stone,wood=0x453121,shade=0x153528
 for(let i=0;i<86;i++){
 const a=i*2.4,dist=72+rng()*44,h=13+25*rng()+(r===1?24:0)
 add(rock,r===1?0xbccbd1:0x405854,dist*Math.cos(a),-4,dist*Math.sin(a),10+rng()*14,h,14,.12,a,.14)
 if(r===1)add(crown,0xf3f6ff,dist*Math.cos(a),h*.72,dist*Math.sin(a),11,h*.68,13,0,a)
 }
 for(let j=0;j<250;j++){
 const x=rng()*109-58,z=rng()*125-63,h=y(x,z)
 if(!free(x,z,.65)||x>17&&x<37)continue
 const size=.56+rng()*.82,H=(5+rng()*7)*size
 if(Math.abs(x)<30&&Math.abs(z)<46)solids.push({x,z,r:.31*size})
 const palm=(r===0||r===3)&&j%3!==0
 if(r===2&&j%2===0){
 for(let b=0;b<4;b++)add(trunk,0x677735,x+b*.22,h+H*.5,z,.094,H,.094,0,0,(b-2)*.08)
 }else add(trunk,wood,x,h+H*.5-.3,z,.28*size,H+.7,.28*size,0,0,.035)
 if(palm){
 for(let k=0;k<13;k++){
 const a=k*2.4,l=1.5*size
 for(let v=0;v<2;v++){
 const off=l*(.74+v*1.1)
 add(leaf,k%2?reg.leaf:shade,x+Math.cos(a)*off-.19,h+H+.35-v*.5,z-Math.sin(a)*off,l*.84,.096,.46*size,0,a,v?-.65:.26)
 }
 }
 }else if(r===1){
 for(let k=0;k<4;k++){
 add(crown,reg.leaf,x,h+H*(.48+.146*k),z,(2.4-.34*k)*size,H*.54,(2.4-.34*k)*size)
 add(crown,0xc7dae0,x,h+H*(.54+.146*k),z,(1.91-.27*k)*size,H*.41,(1.91-.27*k)*size)
 }
 }else{
 for(let k=0;k<9;k++){
 const a=k*2.4,b=rng()*2.4*size,u=x+b*Math.cos(a),v=z+b*Math.sin(a)
 add(rock,k%3?reg.leaf:shade,u,h+H+rng()*2,v,2*size,1.55*size,2.3*size,.2,a)
 add(trunk,wood,(x+u)/2,h+H-1,v*.5+z*.5,.12,3,.12,0,a,-Math.atan2(b,2))
 }
 }
 }
 for(let i=0;i<850;i++){
 const x=52*rng()-33,z=99*rng()-51
 if(!free(x,z,.35))continue
 const s=(x< -26&&r===4?4:.36)*rng()+.07
 add(rock,stone,x,y(x,z),z,s,s*.79,s*.85,rng(),rng(),rng())
 }
 for(let i=0;i<(quality+1)*4900;i++){
 const x=rng()*49-32,z=rng()*98-51
 if(Math.abs(x-1.1*Math.sin(z*.27))<2.3||x>16)continue
 const h=y(x,z)-.09,b=.28+rng()*.63
 add(blade,i%2?reg.leaf:r===1?0x92a9a3:0x89944b,x,h,z,1,b,1,0,i)
 if(i%19===0)add(leaf,i%3?0xf2b653:0xe48493,x,h+b*.65,z,.096,.063,.096)
 }
 function house(x:number,z:number,scale:number,shrine=false){
 const h=y(x,z),roof=[0x973f26,0x345062,0x785e37,0x463734,0xa4542c][r]
 const brick=(color:number,u:number,v:number,w:number,a:number,b:number,d:number)=>add(box,color,x+u*scale,h+v*scale,z+w*scale,a*scale,b*scale,d*scale)
 if(!shrine)solids.push({x,z,r:3.7*scale})
 brick(stone,0,.06,0,8,.96,6)
 brick(r===1?0xe0d6bf:wood,0,2,0,6,3.4,4.4)
 for(const side of [-1,1]){
 for(let k=-3;k<4;k++){
 brick(wood,k*1.12,1.93,side*2.72,.18,3.35,.18)
 brick(0xffbf54,k*.8,2,side*2.23,.54,1.55,.1)
 brick(wood,k*.8,2,side*2.32,.052,1.65,.09)
 }
 for(let k=0;k<23;k++)add(box,roof,x+side*2.11*scale,h+4.35*scale,z+(k-11)*.32*scale,5*scale,.19*scale,.34*scale,0,0,-side*.49)
 brick(wood,side*4.21,3.22,0,.25,.3,7.6)
 }
 for(let i=0;i<5;i++)brick(stone,0,.43-i*.1,3+i*.37,3+i*.43,.19,.45)
 if(shrine||r===4||r===3)for(let j=0;j<6;j++)brick(stone,0,5.55+j*.52,0,4.6-.6*j,.54,4.5-.6*j)
 }
 house(-16,19,.97);house(-22,11,1.15);house(-14,26,.78);house(0,-51,1.54,true)
 if(r===2||r===0){
 for(let j=0;j<41;j++)add(box,wood,12+j*.57,.45+.38*Math.sin(j*.078),-16,.55,.18,3)
 for(const d of [-1,1])curve(root,wood,.12,[[12,1.45,-16+d*1.41],[22,1.04,-16+d*1.41],[34,1.45,-16+d*1.41]],1)
 }
 for(let i=0;i<11;i++){
 const x=-22+(i-5)*.78,z=-22,b=4.9-.18*(i-5)**2
 add(rock,stone,x,y(x,z)+b,z,1.37,1.46,2.57,.2,i)
 }
 for(const [geometry,byColor] of batches)for(const [color,matrices] of byColor){
 const mat=material(color,color===0xffbf54?1.35:0)
 if(geometry===blade)mat.side=T.DoubleSide
 const inst=new T.InstancedMesh(geometry,mat,matrices.length)
 matrices.forEach((v,i)=>inst.setMatrixAt(i,v))
 inst.castShadow=geometry!==blade;inst.receiveShadow=true;root.add(inst)
 }
 // Three carved waystones, the field chest and the great gate.
 for(const i of [2,3,8]){
 const [x,z]=points[i],h=y(x,z)
 for(let j=0;j<4;j++)part(root,stone,x,h+.12+j*.17,z,1.62-j*.19,.2,1.62-j*.19,box)
 part(root,stone,x,h+1.19,z,.73,1.43,.71,box)
 part(root,0xfcd068,x,h+2.04,z,.23,.4,.23,crown,2)
 }
 for(const d of [-1,1]){
 for(let j=0;j<8;j++)addPost(d,j)
 function addPost(d:number,j:number){part(root,stone,d*3,y(0,-38)+j*.83,-38,1.41-(j%3)*.14,.82,1.48,box)}
 }
 part(root,stone,0,6.5,-38,8.55,.72,2,box)
 const [cx,cz]=points[7]
 part(root,wood,cx,y(cx,cz)+.43,cz,1.48,.87,.82,box)
 for(const d of [-1,1])part(root,0xc39851,cx+d*.46,y(cx,cz)+.43,cz,.09,.92,.87,box,0,.65)
 const npc=group(root,-9,y(-9,16),16)
 part(npc,0xd0773a,0,.77,0,.41,1.48,.4,crown)
 part(npc,0x814226,0,1.48,0,.163,.23,.18)
 part(npc,0xefe0bb,0,1.65,0,.21,.097,.21)
 for(const d of [-1,1])curve(npc,wood,.068,[[d*.16,1.27,0],[d*.31,1,.08],[d*.18,.9,.22]],.85)
 const ring=monuments(root,index,y)
 return {root,solids,tex,ring}
}





