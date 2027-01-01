import * as T from "three"
const segments=15,cols=9,length=.077
const fabric=[0xac3220,0x345078,0x186350,0xb87336]
// A fixed-step chain with length constraints drives the folds and the woven selvage.
export function mantle(parent:T.Group,style:number){
 const geometry=new T.BufferGeometry()
 const xyz=new Float32Array((segments+1)*cols*3),colors:number[]=[],faces:number[]=[]
 const clothColor=new T.Color(fabric[style]),thread=new T.Color(0xe6ab52)
 for(let i=0;i<=segments;i++)for(let j=0;j<cols;j++){
 const k=i*cols+j
 const edge=j===1||j===cols-2||i===segments-1
 const color=(edge?thread:clothColor).clone().multiplyScalar(.84+.15*Math.cos(j*3.1))
 colors.push(color.r,color.g,color.b)
 if(i&&j)faces.push(k-cols-1,k-cols,k,k-cols-1,k,k-1)
 }
 geometry.setAttribute("position",new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage))
 geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));geometry.setIndex(faces)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide})
 mat.userData.unique=true
 const mesh=new T.Mesh(geometry,mat);mesh.name="sash";mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;parent.add(mesh)
 const chain=Array.from({length:segments+1},(_,i)=>new T.Vector3(.132-i*.021,.451-i*.071,-.115-i*.021))
 const last=chain.map(p=>p.clone()),force=new T.Vector3()
 let accumulator=0,previous=0
 mesh.userData.solve=(dt:number,wind:number,velocity:T.Vector3,yaw:number,reduced:boolean)=>{
 const turn=T.MathUtils.clamp(Math.sin(yaw-previous)*4,-1,1);previous=yaw
 const speed=Math.min(9,velocity.length())
 accumulator=Math.min(.08,accumulator+dt)
 while(accumulator>=1/90){
 accumulator-=1/90
 for(let i=1;i<=segments;i++){
 const p=chain[i],q=last[i],u=i/segments
 force.copy(p).sub(q).multiplyScalar(.933)
 q.copy(p)
 force.x+=((reduced?0:wind*2.1+turn*17)-3.6)*u/8100
 force.y-=10.9/8100
 force.z-=((reduced?0:speed*1.21)+1.25)*u/8100
 p.add(force)
 }
 for(let n=0;n<5;n++)for(let i=1;i<=segments;i++){
 const p=chain[i],q=chain[i-1]
 force.copy(p).sub(q)
 force.multiplyScalar((1-length/Math.max(.0001,force.length()))*(i===1?1:.5))
 if(i>1)q.add(force)
 p.sub(force)
 p.z=Math.min(p.z,-.13-.014*Math.min(i,9))
 p.x=Math.min(p.x,.132-.019*Math.min(i,11))
 }
 }
 chain.forEach((p,i)=>{
 const u=i/segments
 for(let j=0;j<cols;j++){
 const v=j/(cols-1)-.5,fold=.017*Math.cos(14*v+u*2.7)
 const k=(i*cols+j)*3
 xyz[k]=p.x+v*(.158+.085*u)
 xyz[k+1]=p.y-.033*v+.021*fold
 xyz[k+2]=p.z+fold+v*u*(reduced?0:.048*wind)
 }
 })
 geometry.attributes.position.needsUpdate=true;geometry.computeVertexNormals()
 }
 mesh.userData.solve(0,0,new T.Vector3(),0,true)
}
export function cloth(torso:T.Object3D,dt:number,wind:number,v:T.Vector3,yaw:number,reduced:boolean){
 torso.getObjectByName("sash")?.userData.solve?.(dt,wind,v,yaw,reduced)
}

// Tapered, gravity-combed fibres on a curved flank, batched in a single mesh.
export function fibres(body:T.Group,breadth:number,color:number,seed:number,plumes:boolean){
 let state=seed+1
 const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 const xyz:number[]=[],rgb:number[]=[],tone=new T.Color(color)
 for(let i=0;i<(plumes?380:1050);i++){
 const a=rand()*Math.PI*2,u=rand()*1.63-.63,d=Math.sqrt(1-u*u)
 const x=d*Math.cos(a)*breadth,y=u*breadth*.91,z=d*Math.sin(a)*(plumes?.38:.65)
 const w=plumes?.026:.008,drop=(plumes?.125:.064)*(.63+rand())
 const tint=.62+.65*rand()
 xyz.push(x-w*Math.sin(a),y,z+w*Math.cos(a),x+w*Math.sin(a),y,z-w*Math.cos(a),x*1.08,y-drop+.02*u,z*1.04-drop*.55)
 for(const h of [.79,.87,1.38])rgb.push(tone.r*tint*h,tone.g*tint*h,tone.b*tint*h)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94})
 mat.userData.unique=true
 const fur=new T.Mesh(geo,mat)
 fur.name="coatFibres";fur.receiveShadow=true;body.add(fur)
}
