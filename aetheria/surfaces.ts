import * as T from "three"

const tiles=new Map<string,T.CanvasTexture>()
export function surface(kind:"hide"|"fur"|"scales"|"feathers"|"weave"|"stripes"|"spots",seed:number){
 const key=kind+(seed%4)
 if(tiles.has(key))return tiles.get(key)!
 const canvas=document.createElement("canvas")
 canvas.width=canvas.height=256
 const ctx=canvas.getContext("2d")!
 let state=4919+87*(seed%4)
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 ctx.fillStyle="#dcdcdc";ctx.fillRect(0,0,256,256)
 if(kind==="scales"||kind==="feathers"){
  const step=kind==="scales"?16:32
  for(let j=-2;j<=256/step+1;j++)for(let i=-1;i<17;i++){
   const x=i*16+(j%2)*8,y=j*step
   const gradient=ctx.createLinearGradient(x,y-step,x,y+step)
   gradient.addColorStop(0,"#666");gradient.addColorStop(.88,"#eee");gradient.addColorStop(1,"#999")
   ctx.fillStyle=gradient;ctx.beginPath();ctx.ellipse(x,y,8.7,step,0,0,Math.PI*2);ctx.fill()
   ctx.fillStyle="#ffffff55";ctx.fillRect(x,y,1,step)
  }
 }else if(kind==="stripes"){
  for(let i=0;i<16;i++){
   const x=16*i,y=76+rand()*107
   ctx.fillStyle="#494949";ctx.beginPath();ctx.moveTo(x-6,0)
   ctx.bezierCurveTo(x+14,63,x-17,117,x,y)
   ctx.bezierCurveTo(x-6,111,x+21,76,x+5,0);ctx.fill()
  }
 }else if(kind==="spots"){
  for(let i=0;i<123;i++){
   ctx.strokeStyle="#535353";ctx.lineWidth=2+rand()*2
   ctx.beginPath();ctx.ellipse(rand()*256,rand()*256,4+rand()*6,4,rand()*6,0,4.8);ctx.stroke()
  }
 }
 if(kind==="weave"){
  for(let i=0;i<256;i+=3){
   ctx.fillStyle="#44444455";ctx.fillRect(0,i,256,1)
   ctx.fillStyle="#ffffff99";ctx.fillRect(i,0,1,256)
  }
 }else{
  for(let i=0;i<9400;i++){
   const x=rand()*256,y=rand()*256
   ctx.strokeStyle=i%2?"#ffffff50":"#15151532";ctx.lineWidth=.65
   ctx.beginPath();ctx.moveTo(x,y)
   if(kind==="hide")ctx.lineTo(x+5,y+Math.sin(x*.11+y))
   else ctx.lineTo(x+Math.sin(y*.071)*2,y+rand()*11)
   ctx.stroke()
  }
 }
 const tex=new T.CanvasTexture(canvas)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tiles.set(key,tex)
 return tex
}

// Closed elliptical sections give the jaw, clothing and boots independent profiles.
export function profile(rows:number[][],folds=0){
 const p:number[]=[],uv:number[]=[],indices:number[]=[],n=36
 rows.forEach(([y,w,d,z=0],j)=>{
  for(let i=0;i<=n;i++){
   const a=i*Math.PI*2/n,f=1+folds*Math.sin(9*a+j*.29)
   p.push(w*f*Math.sin(a),y,z+d*f*Math.cos(a));uv.push(i/n,j/(rows.length-1))
   const k=j*(n+1)+i
   if(i<n&&j>0)indices.push(k-n-1,k-n,k,k-n,k+1,k)
  }
 })
 const geometry=new T.BufferGeometry()
 geometry.setAttribute("position",new T.Float32BufferAttribute(p,3))
 geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 return geometry
}

// Batch fixed details on each joint without merging across animated pivots.
export function batchDetails(parent:T.Group){
 const buckets=new Map<string,T.Mesh[]>()
 for(const m of parent.children){
  if(m instanceof T.Group)batchDetails(m)
  if(!(m instanceof T.Mesh)||m.name||m.children.length||!m.geometry.userData.batchable)continue
  const key=m.geometry.uuid+m.material.uuid
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key)!.push(m)
 }
 for(const meshes of buckets.values()){
  if(meshes.length<3)continue
  const group=new T.InstancedMesh(meshes[0].geometry,meshes[0].material,meshes.length)
  meshes.forEach((m,i)=>{m.updateMatrix();group.setMatrixAt(i,m.matrix);m.removeFromParent()})
  group.castShadow=group.receiveShadow=true
  parent.add(group)
 }
}
