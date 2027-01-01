import * as T from "three"
import {profile} from "./surfaces"
import {foliage,windMaterial,weathering} from "./botany"
import {monuments} from "./landmarks"
import {regions,chapter} from "./atlas"
import {material,random,group,part,curve} from "./models"
export const waterY=-.42
export function ground(x:number,z:number,r:number){
 const d=Math.min(1,Math.abs(x)/14)
 return .19*Math.sin(.28*z)+d*(.51*Math.sin(z*.27+x*.19+r)+.28*Math.sin(1.08*x+.19*z))-
 Math.max(0,Math.min(3,(x-16)*.51,(32-x)*.63))+Math.max(0,-x-27)*.31-Math.max(0,Math.min(5.8,(x-41)*1.6,(51-x)*1.6))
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
export function decorate(scene:T.Object3D,index:number,quality:number,plane=0){
 layout(index)
 const r=Math.floor(index/10),reg=regions[r],rng=random(971+index*417),root=group(scene),solids:Obstacle[]=[]
 const y=(x:number,z:number)=>ground(x,z,r)
 const detail=quality>=3?2:1
 const mesh=new T.PlaneGeometry(172,176,172*detail,176*detail);mesh.rotateX(-Math.PI/2)
 const dirt=random(93+index),scatter=random(477+index)
 const pathDistance=(x:number,z:number)=>Math.min(Math.abs(x-1.1*Math.sin(z*.27))-1.87,x<9?Math.abs(z-16)-1.35:99,x<14?Math.abs(z+.9*x+17)-1.1:99)
 const pts=mesh.attributes.position,cols=[]
 for(let i=0;i<pts.count;i++){
 const x=pts.getX(i),z=pts.getZ(i),h=y(x,z)
 pts.setY(i,h)
 const path=Math.min(pathDistance(x,z),z< -39?Math.abs(x+29)-2.6:99)+dirt()*.46-.23
 const base=new T.Color(reg.soil).lerp(new T.Color(0x91846b),T.MathUtils.smoothstep(x,14,17))
 base.lerp(new T.Color(r===1?0x8899a7:0xb5906d),1-T.MathUtils.smoothstep(path,-.46,.63))
 const rut=Math.exp(-((path+.82)**2)*11)
 base.multiplyScalar(.68+dirt()*.29+.12*Math.sin(.6*x+z*.21)-.17*rut)
 cols.push(base.r,base.g,base.b)
 }
 mesh.computeVertexNormals();mesh.setAttribute("color",new T.Float32BufferAttribute(cols,3))
 const tex=weathering(false),bark=weathering(true),masonry=weathering(false)
 tex.repeat.set(58,59);tex.anisotropy=quality>1?8:2
 bark.repeat.set(1,3)
 const land=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,map:tex,bumpMap:tex,bumpScale:.066,roughness:.92,roughnessMap:tex}))
 const moisture={value:0},snowpack={value:0}
 land.material.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{moisture,snowpack})
 shader.vertexShader="varying vec3 terrainPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nterrainPoint=position;")
 shader.fragmentShader="varying vec3 terrainPoint; uniform float moisture,snowpack;\n"+shader.fragmentShader
 .replace("#include <color_fragment>",`#include <color_fragment>
 vec2 q=terrainPoint.xz;
 float patchNoise=sin(q.x*2.2+sin(q.y*1.4))+cos(q.y*3.1+cos(q.x*1.21))+.53*sin(q.x*5.7+q.y*4.);
 float track=abs(q.x-1.1*sin(q.y*.27));
 float rut=exp(-pow(abs(track-.86)*3.,2.));
 float grit=sin(q.x*21.+sin(q.y*11.))*cos(q.y*35.+q.x*3.);
 float pools=clamp(moisture*1.67,0.,1.)*smoothstep(.05,1.17,patchNoise-terrainPoint.y+.65*rut+.23*grit);
 diffuseColor.rgb*=1.+.085*grit-.15*rut;
 diffuseColor.rgb*=1.-.38*pools;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.87,.93),snowpack*smoothstep(-1.8,.85,patchNoise));`)
 .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.063,pools);")
 }
 if(plane)land.material.emissive.setHex([0,0x1a1708,0x03171e,0x110d25][plane])
 land.receiveShadow=true;root.add(land)
 // Batch repeated architecture, foliage, and stones by surface and geometry.
 const box=new T.BoxGeometry(),trunk=new T.CylinderGeometry(.7,1,1,9),rock=new T.DodecahedronGeometry(1,1)
 const crown=new T.ConeGeometry(1,1,10),leaf=new T.SphereGeometry(1,8,5)
 const blade=foliage("grass"),spray=foliage("spray"),frond=foliage("palm"),flower=foliage("flower")
 const pebble=new T.IcosahedronGeometry(1,0)
 const pending:T.InstancedMesh[]=[]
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
 if(plane===3&&j%3!==0||!free(x,z,.65)||x>17&&x<37||x>41&&x<51||x>37&&Math.abs(z-4)<2)continue
 const size=.56+rng()*.82,H=(5+rng()*7)*size
 if(Math.abs(x)<42&&Math.abs(z)<53)solids.push({x,z,r:.31*size})
 const palm=plane===1||(r===0||r===3)&&j%3!==0
 if(r===2&&j%2===0){
 for(let b=0;b<4;b++)add(trunk,0x677735,x+b*.22,h+H*.5,z,.094,H,.094,0,0,(b-2)*.08)
 }else add(trunk,wood,x,h+H*.5-.3,z,.28*size,H+.7,.28*size,0,0,.035)
 if(Math.abs(x)<32&&Math.abs(z)<49){
 for(let k=0;k<6;k++){
 const a=k*2.4+j,length=(.58+scatter()*.55)*size
 add(trunk,wood,x+Math.cos(a)*length*.39,h+.13,z-Math.sin(a)*length*.39,.116*size,length,.13*size,0,a,-2.05)
 }
 }
 if(palm){
 for(let k=0;k<13;k++){
 const a=k*2.4+j,l=(2.95+.54*Math.sin(k*17))*size
 add(frond,k%3?reg.leaf:0x75853e,x-H*.0175,h+H,z,l,l,l,0,a,.35-.063*k)
 if(k<4)add(leaf,0x887344,x-H*.0175+.18*Math.cos(a),h+H-.15,z+.18*Math.sin(a),.14,.21,.14)
 }
 }else if(r===1){
 for(let k=0;k<4;k++){
 if(quality>0)for(let n=0;n<7;n++){
 const a=n*2.4+k,L=(1.8-.25*k)*size
 add(spray,reg.leaf,x+L*.64*Math.cos(a),h+H*(.27+.146*k),z-L*.64*Math.sin(a),L*.82,.7,L*.59,0,a,-.18)
 }
 add(crown,reg.leaf,x,h+H*(.48+.146*k),z,(2.4-.34*k)*size,H*.54,(2.4-.34*k)*size)
 add(crown,0xc7dae0,x,h+H*(.54+.146*k),z,(1.91-.27*k)*size,H*.41,(1.91-.27*k)*size)
 }
 }else{
 for(let k=0;k<9;k++){
 const a=k*2.4,b=rng()*2.4*size,u=x+b*Math.cos(a),v=z+b*Math.sin(a)
 const top=h+H+rng()*2
 add(rock,k%3?reg.leaf:shade,u,top,v,1.62*size,1.31*size,1.72*size,.2,a)
 for(let n=0;n<(quality===0?2:quality>2?7:4);n++){
 const theta=a+n*2.4
 add(spray,n%3?reg.leaf:shade,u+size*Math.cos(theta),top+Math.sin(n*8)*size,v-size*Math.sin(theta),size,size,size,0,theta,.13)
 }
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
 const blooms=[0xeaa845,0xcd4253,0xc581b2,0xa08bd4,0xf0bc65]
 for(let i=0;i<[3200,7600,11500,15800,19900,24200][quality];i++){
 const x=scatter()*49-32,z=scatter()*98-51,path=pathDistance(x,z)
 const h=y(x,z),patch=Math.sin(x*1.2+Math.sin(z))+Math.cos(.87*z+.13*x)
 if(path<.12||x>15.9){
 if(i%4===0){
 const s=.018+scatter()**3*.09
 add(pebble,i%3?stone:0x938577,x,h+.008,z,s,.47*s,s*.75,.22,i)
 }
 continue
 }
 const b=(.17+scatter()*.38)*(.9+.23*patch)*(r===1?.54:1)*Math.min(1,path+.27)
 add(blade,i%3?reg.leaf:r===1?0x92a9a3:0x89944b,x,h-.045,z,.57,b,.57,0,i)
 if(patch>1&&i%4===0)add(flower,i%3?blooms[r]:0xffefc6,x,h,z,.74,b*1.22,.74,0,i)
 if(i%43===0&&r!==1)add(spray,reg.leaf,x,h+.15,z,.53,.64,.56,0,i,.52)
 }
 function house(x:number,z:number,scale:number,shrine=false){
 const h=y(x,z),roof=[0x973f26,0x345062,0x785e37,0x463734,0xa4542c][r]
 const brick=(color:number,u:number,v:number,w:number,a:number,b:number,d:number)=>add(box,color,x+u*scale,h+v*scale,z+w*scale,a*scale,b*scale,d*scale)
 if(!shrine)solids.push({x,z,r:3.7*scale})
 brick(stone,0,.06,0,8,.96,6)
 brick(r===1?0xe0d6bf:wood,0,2,0,6,3.4,4.4)
 for(const side of [-1,1]){
 for(let k=-3;k<4;k++){
 for(const ht of [.68,2.95,3.32]){
 brick(r===1?0x953620:wood,k*1.12,ht,side*2.72,.32,.115,.32)
 }
 brick(wood,k*1.12,1.93,side*2.72,.18,3.35,.18)
 brick(0xffbf54,k*.8,2,side*2.23,.54,1.55,.1)
 brick(wood,k*.8,2,side*2.32,.052,1.65,.09)
 }
 for(let row=0;row<3;row++)brick(wood,0,1.38+.61*row,side*2.35,5.64,.052,.07)
 brick(wood,0,3.47,side*2.72,7.9,.23,.27)
 for(let k=-13;k<=13;k++)brick(k%2?roof:wood,k*.28,3.19,side*2.72,.13,.36,.16)
 for(let k=0;k<23;k++)add(box,roof,x+side*2.11*scale,h+4.35*scale,z+(k-11)*.32*scale,5*scale,.19*scale,.34*scale,0,0,-side*.49)
 for(let k=0;k<9;k++)add(box,roof,x+side*(.23+.5*k)*scale,h+(5.5-.267*k)*scale,z,.11*scale,.15*scale,7.43*scale,0,0,-side*.49)
 brick(wood,side*4.21,3.22,0,.25,.3,7.6)
 }
 for(let i=0;i<5;i++)brick(stone,0,.43-i*.1,3+i*.37,3+i*.43,.19,.45)
 if(shrine||r===4||r===3)for(let j=0;j<6;j++)brick(stone,0,5.55+j*.52,0,4.6-.6*j,.54,4.5-.6*j)
 }
 if(!plane){house(-16,19,.97);house(-22,11,1.15);house(-14,26,.78);house(0,-51,1.54,true)}
 {
 for(let j=0;j<41;j++)add(box,wood,12+j*.57,.45+.38*Math.sin(j*.078),-16,.55,.18,3)
 for(const d of [-1,1])curve(root,wood,.12,[[12,1.45,-16+d*1.41],[22,1.04,-16+d*1.41],[34,1.45,-16+d*1.41]],1)
 }
 for(let i=0;i<11;i++){
 const x=-22+(i-5)*.78,z=-22,b=4.9-.18*(i-5)**2
 add(rock,stone,x,y(x,z)+b,z,1.37,1.46,2.57,.2,i)
 }
 const artisan=random(1873+index)
 // Open-air bazaar, with fabric awnings, hanging lamps and baskets.
 if(!plane)for(let n=0;n<3;n++){
 const x=-11.3,z=10.4+n*3.34,h=y(x,z)
 for(const d of [-1,1]){
 add(trunk,wood,x,h+1.28,z+d*1.38,.068,2.84,.068)
 add(leaf,0xffbf54,x+.17,h+1.93,z+d*1.34,.118,.189,.12)
 }
 for(let k=-4;k<=4;k++)add(box,k%2?0xe9cd97:[0xa63c21,0x36628a,0x40867a,0xab6425,0x803047][r],x,h+2.5,z+k*.34,2.7,.095,.34,0,0,-.16)
 add(box,wood,x,h+.59,z,1.25,.88,2.53)
 for(let k=0;k<18;k++)add(leaf,[0xd57b29,0x8eac41,0xbe4c34][n],x+.22*Math.cos(k*2.4),h+1.13,z+.12*k-1,.118,.129,.124)
 solids.push({x,z,r:.72})
 }
 for(let j=0;j<150;j++){
 const x=14.4+artisan()*2,z=artisan()*75-37
 for(let k=0;k<4;k++)add(blade,reg.leaf,x+.18*Math.cos(k),y(x,z),z+.16*Math.sin(k),.48,.52+artisan()*.44,.52,0,j+k)
 }
 // Small regional landmarks near the trail, beyond the playable line of travel.

 if(r===0){
  // Moored timber vallam and woven canopy, with water lilies along the bank.
  for(const side of [-1,1]){
   curve(root,wood,.105,[[21,.55,-2],[21+side*.93,.014,1],[21+side*.94,.014,5],[21,.61,9]],.82)
   for(let j=0;j<5;j++)add(trunk,wood,21+side*.8,.67,1+j,.047,1.6,.047)
  }
  for(let j=0;j<35;j++){
   const t=j/34,w=Math.sin(t*Math.PI)
   add(box,wood,21,-.29+.75*(1-w)**4,-2+11*t,2.03*w+.06,.48,.34)
  }
  for(let j=-8;j<=8;j++){
   const a=j*.17
   add(box,0xb49154,21+1.06*Math.sin(a),1.11+.8*Math.cos(a),3,.19,.12,5,0,0,-a)
  }
  for(let i=0;i<106;i++){
   const x=17+artisan()*3,z=artisan()*38-17
   if(y(x,z)>-.51)continue
   add(leaf,0x467140,x,-.4,z,.19,.019,.174,0,i)
   if(i%6===0)for(let j=0;j<7;j++)add(leaf,0xffb7bc,x+.054*Math.cos(j),-.345,z+.054*Math.sin(j),.037,.068,.032,0,-j,-.85)
  }
 }else if(r===1){
  const flags=[0x375598,0xeee9db,0xaa4036,0x407850,0xe5ae3b]
  for(const z of [13,-6,-26]){
   for(const d of [-1,1])add(trunk,wood,d*5,2,z,.073,6,.073)
   curve(root,wood,.016,[[-5,4.88,z],[0,3.98,z],[5,4.88,z]],1)
   for(let j=-10;j<=10;j++)add(box,flags[(j+10)%5],j*.46,3.73+.0077*j*j,z,.37,.53,.017,.16,j*.04,j*.038)
  }
 }else if(r===2){
  for(const d of [-1,1])for(let j=0;j<7;j++){
   const z=-16+d*(1.27+.093*j)
   curve(root,j%2?wood:0x62512a,.066,[[11,0,z],[15,1+j*.13,z+.25],[20,.94,z],[27,1+j*.07,z-.4],[35,-.62,z]],.54)
  }
  for(let j=0;j<92;j++)add(trunk,0x637a36,12+j*.25,.83,-16+(j%2?1.3:-1.3),.038,1.06,.038,.17,j,.27)
 }else if(r===3){
  // Stepped basalt bastion beyond the eastern shore.
  for(let j=0;j<18;j++){
   const a=j*Math.PI/9
   for(let k=0;k<9;k++)add(box,k%2?stone:0x433d38,31+6*Math.sin(a),k-.74,-9+6*Math.cos(a),2.14,.96,1.13,0,a)
   add(box,stone,31+6*Math.sin(a),8.19,-9+6*Math.cos(a),1.12,1.04,1.12,0,a)
  }
 }else{
  // Carved granite pavilion and stepped river landing.
  for(let j=0;j<11;j++)add(box,stone,14+j*.58,1-j*.14,3,.74,.24,9+j*.28)
  for(let i=-2;i<=2;i++)for(const x of [11,14]){
   for(let j=0;j<8;j++){
    const w=j===0||j>5?.68:.42
    add(box,stone,x,.78+j*.54,3+i*1.89,w,.54,w,0,j===3?.78:0)
   }
  }
  for(let j=0;j<4;j++)add(box,stone,12.5,5.04+j*.25,3,5.57-j*.54,.28,10.77-j*.44)
 }
 // The far bank and southern meadow are reachable on foot or mounted.
 for(let j=0;j<1000;j++){
 const x=j%2?32+artisan()*9:artisan()*28-14,z=j%2?artisan()*80-39:41+artisan()*12
 add(blade,reg.leaf,x,y(x,z),z,.63,.17+.29*artisan(),.64,0,j)
 }
 for(const [x,z,color] of [[-36,6,0xb9ffab],[13,39,0xd190fe],[53,4,0xffc578],[2,46,0xffa651],[34,-23,0x5dbfff]]){
 for(const side of [-1,1]){
 add(trunk,wood,x+side*2,y(x,z)+1.8,z,.13,4.1,.13)
 add(leaf,color,x+side*2,y(x,z)+3.89,z,.2,.39,.2)
 }
 add(box,wood,x,y(x,z)+3.55,z,5,.17,.25)
 }
 // Eastern archipelago and ridge observatory.
 for(let i=0;i<175;i++){
 const x=51+artisan()*13,z=artisan()*69-35,h=y(x,z)
 add(blade,reg.leaf,x,h,z,1,.67,1,0,i)
 if(i%8===0){
 add(trunk,wood,x,h+2.25,z,.2,4.7,.22)
 for(let j=0;j<7;j++)add(frond,reg.leaf,x,h+4.6,z,2,2,2,0,j*2.4,.28-j*.07)
 }
 }
 for(let i=0;i<18;i++){
 const a=i*Math.PI/9,x=-36+4*Math.sin(a),z=6+4*Math.cos(a)
 add(trunk,stone,x,y(x,z)+1.33,z,.32,3+1.2*Math.sin(i),.35)
 }
 for(let i=-3;i<=3;i++)add(box,wood,40,.57,4+i*.44,4,.14,.41)
 const falls:T.Mesh[]=[]
 for(let j=0;j<28;j++){
 const x=23+(j%7)*.48
 add(rock,stone,x,1.6,-44,2.5,6+Math.sin(j),1.8)
 const drop=part(root,0xb1d9d5,x,0,-42,.29,1.94,.22,leaf,.29)
 falls.push(drop)
 }
 const stream=group(root)
 for(let i=0;i<28;i++)part(stream,0xc3ddce,20+artisan()*9,-.397,-40+artisan()*80,.045,.016,.67,leaf,.25)
 function current(t:number,tide=waterY){
 stream.position.y=tide-waterY
 falls.forEach((m,j)=>{m.position.y=7.44-((t*5.7+Math.floor(j/7)*2.23+j*.14)%8.92)})
 stream.position.z=t*1.7%6
 }
 current(0)
 for(const [geometry,byColor] of batches)for(const [color,matrices] of byColor){
 const mat=material(color,color===0xffbf54?1.35:0)
 const surface=mat.clone()
 const plant=geometry===blade||geometry===spray||geometry===frond||geometry===flower
 if(plant)windMaterial(surface,geometry===frond||geometry===spray)
 else if(!surface.emissiveIntensity){
 surface.map=surface.bumpMap=geometry===trunk||color===wood?bark:masonry
 surface.bumpScale=geometry===trunk?.039:.021
 }
 // Cull foliage in patches so grass behind the camera skips the vertex shader.
 const patches=new Map<number,T.Matrix4[]>()
 for(const matrix of matrices){
 const e=matrix.elements
 const key=plant?Math.floor(e[12]/24)*100+Math.floor(e[14]/24):0
 if(!patches.has(key))patches.set(key,[])
 patches.get(key)!.push(matrix)
 }
 for(const patch of patches.values()){
 const inst=new T.InstancedMesh(geometry,surface,patch.length)
 patch.forEach((v,i)=>inst.setMatrixAt(i,v))
 inst.castShadow=!plant||geometry===frond||quality>=3&&geometry===spray
 inst.receiveShadow=true;root.add(inst)
 if(plant){inst.visible=false;pending.push(inst)}
 }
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
 npc.visible=!plane;npc.rotation.y=1.12
 const robe=[0xab512c,0x76313b,0x30525a,0xd07e2f,0x9a3447][r]
 part(npc,robe,0,0,0,1,1,1,profile([[0,0,0],[.06,.29,.24],[.47,.25,.21],[.89,.196,.132],[1.27,.235,.148],[1.36,.183,.119],[1.4,0,0]],.057))
 part(npc,0x9f5d38,0,1.49,0,.113,.162,.132)
 part(npc,0x503224,0,1.412,.047,.101,.102,.099)
 for(let i=0;i<4;i++)part(npc,0xefe0bb,0,1.604+.024*i,0,.151-.012*i,.043,.155).rotation.z=.16*Math.cos(i)
 for(const d of [-1,1]){
 part(npc,0x211d18,d*.047,1.51,.118,.016,.009,.012)
 curve(npc,robe,.085,[[d*.17,1.27,0],[d*.29,1.05,.08],[d*.18,.95,.22]],.72)
 part(npc,0x9f5d38,d*.166,.933,.25,.054,.069,.066)
 curve(npc,0xd7a34a,.014,[[d*.139,1.36,.082],[d*.124,1.22,.141],[0,1.07,.161]],1)
 }
 const ring=monuments(root,index,y)
 const spawn=new T.Vector3(0,1,20)
 for(const patch of pending)patch.computeBoundingSphere()
 pending.sort((a,b)=>b.boundingSphere!.center.distanceToSquared(spawn)-a.boundingSphere!.center.distanceToSquared(spawn))
 function reveal(){
  for(let i=0;i<8&&pending.length;i++)pending.pop()!.visible=true
 }
 reveal()
 return {root,solids,ring,moisture,snowpack,current,reveal,groundMaterial:land.material,dispose(){tex.dispose();bark.dispose();masonry.dispose()}}
}
