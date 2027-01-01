import * as T from "three"
import {random} from "./models"
import {ground} from "./terrain"
import {hiss} from "./audio"
import {breeze,strength} from "./botany"

export function weather(scene:T.Scene){
 const rng=random(703)
 const count=1600,xyz=new Float32Array(count*3),velocity=new Float32Array(count)
 const particles=new T.BufferGeometry(),lines=new T.BufferGeometry()
 const streaks=new Float32Array(count*6)
 for(let i=0;i<count;i++){
  xyz[i*3]=rng()*38-19;xyz[i*3+1]=rng()*22-4;xyz[i*3+2]=rng()*38-19
  velocity[i]=rng()*3
 }
 particles.setAttribute("position",new T.BufferAttribute(xyz,3))
 lines.setAttribute("position",new T.BufferAttribute(streaks,3))
 const rain=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xc4d7e2,transparent:true,opacity:.29,depthWrite:false}))
 const snow=new T.Points(particles,new T.PointsMaterial({size:.077,transparent:true,opacity:.73,depthWrite:false}))
 const motes=new T.Points(particles,new T.ShaderMaterial({
  uniforms:{night:{value:0},time:{value:0}},
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   uniform float time,night;
   varying float pulse;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    pulse=.55+.45*sin(time*2.+position.x*3.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((18.+night*105.)/max(1.,-p.z),1.,30.);
   }`,
  fragmentShader:`
   varying float pulse;
   uniform float night;
   void main(){
    float r=length(gl_PointCoord-.5);
    float a=max(0.,1.-2.*r);
    gl_FragColor=vec4(mix(vec3(.9,.68,.37),vec3(1.7,1.45,.36),night),pulse*(a*a*.52+pow(a,10.)*2.));
   }`
 }))
 const leaf=new T.SphereGeometry(1,6,3)
 const litter=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({color:0xb28234,roughness:.93}),92)
 const transform=new T.Object3D()
 for(const o of [rain,snow,motes,litter]){scene.add(o);o.frustumCulled=false}
 const bolt=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:new T.Color(5,6,8)}))
 const forks=[]
 for(let i=0;i<21;i++)forks.push(new T.Vector3(i*.33+rng()*1.8,38-i*1.8,rng()*2))
 bolt.geometry.setFromPoints(forks);scene.add(bolt)
 let thunderAt=Infinity,previous=-1
 const last=new T.Vector3()
 return (dt:number,t:number,r:number,q:number,camera:T.Camera,wet:boolean,light:number,reduced:boolean,underwater=false,tide=-.42)=>{
  const storm=wet&&r!==1,wind=(r===3?2:1)*(wet?1.7:1)
  strength.value=reduced?.15:wind;breeze.value=t
  const cycle=Math.floor(t/19),age=t%19
  const flash=storm&&!reduced&&age<.56?Math.sin(age*5.61)**2:0
  if(flash>0&&previous!==cycle){
   previous=cycle;thunderAt=t+1.35
   bolt.position.set((cycle%2?1:-1)*17,0,-47)
  }
  if(t>=thunderAt){
   if(storm)hiss(115,2.8,.32,"Ambient")
   thunderAt=Infinity
  }
  bolt.visible=!underwater&&flash>.48
  const n=wet?[200,450,880,1250,1600,1600][q]:32+q*44
  const delta=camera.position.clone().sub(last);last.copy(camera.position)
  for(const o of [rain,snow,motes,litter])o.position.copy(last)
  rain.visible=storm&&!underwater;snow.visible=wet&&!storm&&!underwater;motes.visible=!wet&&!underwater
  motes.material.uniforms.night.value=1-light;motes.material.uniforms.time.value=t
  particles.setDrawRange(0,n);lines.setDrawRange(0,n*2)
  litter.visible=!underwater&&q>0&&r!==1&&!reduced;litter.count=Math.min(90,q*22)
  for(let i=0;i<n;i++){
   const a=i*3,b=i*6
   let x=xyz[a]-delta.x,y=xyz[a+1]-delta.y,z=xyz[a+2]-delta.z
   const flutter=Math.sin(t*1.57+i*31)
   x+=dt*(wind*(storm?1.6:.29)+flutter*.41);z+=dt*Math.cos(i+t*.87)*.37
   x-=38*Math.floor((x+19)/38);z-=38*Math.floor((z+19)/38)
   velocity[i]=Math.min(storm?16+i%5:wet?1.26:.39,velocity[i]+dt*(storm?27:2))
   y+=dt*((wet?0:.48*flutter)-velocity[i])
   const floor=Math.max(tide,ground(x+last.x,z+last.z,r))-last.y
   const span=wet?21:7
   if(y<floor||y>floor+span){
    y=floor+((y-floor)%span+span)%span
    velocity[i]=storm?11:0
   }
   xyz[a]=x;xyz[a+1]=y;xyz[a+2]=z
   if(storm){
    streaks[b]=x;streaks[b+1]=y;streaks[b+2]=z
    streaks[b+3]=x-wind*.023;streaks[b+4]=y+velocity[i]*.015;streaks[b+5]=z
   }
   if(litter.visible&&i<litter.count){
    const fall=(i*7.13+t*(.68+.11*(i%5)))%10
    transform.position.set(x+.55*flutter,floor+10-fall,z)
    transform.rotation.set(i+t,flutter*2,i+t*2.4)
    transform.scale.set(.078,.005,.029);transform.updateMatrix()
    litter.setMatrixAt(i,transform.matrix)
   }
  }
  litter.instanceMatrix.needsUpdate=true
  particles.attributes.position.needsUpdate=true;lines.attributes.position.needsUpdate=true
  return flash
 }
}
