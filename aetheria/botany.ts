import * as T from "three"
import {random,noise} from "./models"

// Local coordinates keep the attachment point fixed in gusts.
export const steps={value:new T.Vector2(200,200)}
export const breeze={value:0}, strength={value:1}
export function windMaterial(mat:T.MeshStandardMaterial, horizontal:boolean){
 mat.side=T.DoubleSide
 mat.vertexColors=true
 mat.customProgramCacheKey=()=>horizontal?"fronds":"meadow"
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{breeze,strength,steps})
  shader.vertexShader="uniform vec2 steps;uniform float breeze,strength;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
    #include <begin_vertex>
    vec2 anchor=instanceMatrix[3].xz;
    vec2 repel=anchor-steps;
    float press=1.-smoothstep(.05,.77,length(repel));
    float gust=sin(dot(anchor,vec2(.41,.23))+breeze*1.8)
              +.38*sin(dot(anchor,vec2(.66,-.94))+breeze*3.7);
    float lever=${horizontal?"max(position.x,0.)":"max(position.y,0.)"};
    transformed.y-=press*lever*.48;
    transformed.x+=press*lever*.26;
    transformed+=${horizontal?"vec3(.012,.075,.045)":"vec3(.21,-.015,.071)"}*lever*lever*gust*strength;
  `)
 }
}

// Folded strips share a central vein. Split leaflets break up the canopy silhouette.
export function foliage(kind:"palm"|"grass"|"spray"|"flower"){
 const p:number[]=[],c:number[]=[],uv:number[]=[],idx:number[]=[],rng=random(381)
 function strip(n:number,coords:(u:number,v:number)=>number[]){
  const offset=p.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<3;j++){
   const u=i/n,light=.43+.58*u+(j===1?.11:0)
   p.push(...coords(u,j-1));c.push(light*.94,light,light*.86);uv.push(j/2,u)
   if(i<n&&j<2){
    const a=offset+i*3+j
    idx.push(a,a+3,a+1,a+1,a+3,a+4)
   }
  }
 }
 if(kind==="palm"){
  const arc=(u:number)=>u*(.72-u)
  strip(9,(u,v)=>[u,arc(u),v*.012*(1-u)])
  for(let j=0;j<18;j++)for(const d of [-1,1]){
   const t=.045+j*.05,span=.18*Math.sin(t*Math.PI)**.57*(.85+rng()*.3)
   strip(2,(u,v)=>[t+u*.106+v*.032*(1-u*u),arc(t)-span*u*u*.81-Math.abs(v)*.014,d*span*u])
  }
 }else if(kind==="flower"){
  strip(2,(u,v)=>[v*.013,u*.84,0])
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3
   strip(3,(u,v)=>{
    const w=v*.046*Math.sin(u*Math.PI)
    return [.095*u*Math.cos(a)-w*Math.sin(a),.84+.067*u*u-.01*Math.abs(v),.095*u*Math.sin(a)+w*Math.cos(a)]
   })
  }
 }else{
  const grass=kind==="grass"
  for(let j=0;j<(grass?6:13);j++){
   const a=j*2.4,h=.52+rng()*.52,bend=.16+rng()*.39
   strip(3,(u,v)=>{
    const w=v*(grass?.043*(1-u):.135*Math.sin(u*Math.PI))
    const radius=grass?.15+bend*u*u:u*h
    return [(grass?0:.55)+radius*Math.cos(a)-w*Math.sin(a),
      grass?u*h:.21*Math.sin(u*3)-bend*u*u-.06*Math.abs(v),radius*Math.sin(a)+w*Math.cos(a)]
   })
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute("position",new T.Float32BufferAttribute(p,3))
 g.setAttribute("color",new T.Float32BufferAttribute(c,3))
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

export function weathering(bark:boolean){
 const tex=noise(256),data=tex.image.data
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const x=i*Math.PI/128,y=j*Math.PI/128,k=(j*256+i)*4
  const warp=Math.sin(x*3+y*2)+Math.cos(y*3-x)
  const grain=bark?Math.cos(27*x+warp*2.3)+.44*Math.sin(71*x+y+warp*5):
    Math.cos(4*x+5*y+warp*2)+.52*Math.cos(17*y-11*x+warp*4)
  const v=T.MathUtils.clamp(data[k]+grain*29-(grain<-.91?41:0),40,255)
  data[k]=data[k+1]=data[k+2]=v
 }
 return tex
}
