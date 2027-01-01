import * as T from "three"
import {Water} from "three/examples/jsm/objects/Water.js"
import {Sky} from "three/examples/jsm/objects/Sky.js"
import {regions} from "./atlas"
import {random} from "./models"
export const presets=["Low","Medium","High","Cinematic"]
export const renderer=new T.WebGLRenderer({canvas:document.querySelector("#world")!,antialias:false,powerPreference:"high-performance"})
export const camera=new T.PerspectiveCamera(54,1,.075,225)
export const scene=new T.Scene()
const hdr=!!renderer.extensions.get("EXT_color_buffer_float")
const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
const comp=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
const uniforms={
 frame:{value:target.texture},depthMap:{value:target.depthTexture},pixel:{value:new T.Vector2()},
 inv:{value:new T.Matrix4()},prev:{value:new T.Matrix4()},focus:{value:6},grade:{value:new T.Vector3(1,.99,.96)},
 sun:{value:new T.Vector2()},shafts:{value:0},tick:{value:0},quality:{value:1},motion:{value:1}}
const pass=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
vertexShader:"varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
fragmentShader:`
varying vec2 v;
uniform sampler2D frame,depthMap;
uniform vec2 pixel,sun;
uniform mat4 inv,prev;
uniform vec3 grade;
uniform float tick,focus,shafts,quality,motion;
float linearDepth(float d){return .075*225./(225.-d*224.925);}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
void main(){
 float raw=texture2D(depthMap,v).r;
 float z=linearDepth(raw);
 vec4 last=prev*inv*vec4(v*2.-1.,raw*2.-1.,1.);
 vec2 velocity=clamp(v-last.xy/max(.001,last.w)*.5-.5,-.024,.024)*motion;
 vec3 rgb=texture2D(frame,v).rgb;
 vec3 glow=vec3(0.);
 float total=1.;
 if(quality>=1.){
 float blur=quality>=2.?min(4.5,abs(1.-focus/max(.05,z))*1.65):0.;
 for(int i=0;i<8;i++){
 float k=float(i);vec2 axis=vec2(cos(k*2.4),sin(k*2.4));
 vec2 uv=v+axis*pixel*(.59+blur*sqrt((k+1.)*.125))-velocity*(k/8.);
 float other=linearDepth(texture2D(depthMap,uv).r);
 float valid=step(abs(z-other),.05+.065*z);
 rgb+=texture2D(frame,uv).rgb*valid;total+=valid;
 if(quality>=2.)glow+=max(texture2D(frame,v+axis*pixel*(3.+k)).rgb-vec3(1.25),vec3(0.));
 }
 }
 rgb/=total;
 // Estimate local occlusion with a depth-scaled neighbourhood.
 if(quality>=2. && z<55.){
 float occlusion=0.;
 for(int i=0;i<8;i++){
 float k=float(i);
 vec2 offset=vec2(cos(k*2.4),sin(k*2.4))*(6.+k)*pixel;
 float nearer=z-linearDepth(texture2D(depthMap,v+offset).r);
 occlusion+=smoothstep(.035,.25,nearer)*(1.-smoothstep(.3,1.5,nearer));
 }
 rgb*=1.-occlusion*.026;
 }
 if(quality>1. && shafts>0.){
 float scattering=0.;
 for(int j=0;j<12;j++){
 vec2 at=mix(v,sun,(float(j)+.5)*.057);
 scattering+=step(.99963,texture2D(depthMap,at).r);
 }
 rgb+=vec3(1.,.78,.42)*scattering*.012*shafts*(1.-exp(-.06*z));
 }
 rgb=(rgb+glow*vec3(.009,.004,.002))*grade;
 rgb*=1.045-.47*dot(v-.5,v-.5);
 rgb+=(hash(gl_FragCoord.xy+floor(tick*18.))-.5)*.011*min(rgb,vec3(1.));
 gl_FragColor=vec4(max(rgb,vec3(0.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})
comp.add(new T.Mesh(new T.PlaneGeometry(2,2),pass))
const ambient=new T.HemisphereLight(0xfff9e9,0x928472,1.18),sun=new T.DirectionalLight(0xffdfaf,3.3)
sun.castShadow=true;sun.shadow.bias=-.00034;sun.shadow.normalBias=.033
Object.assign(sun.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:.5,far:130})
sun.shadow.camera.updateProjectionMatrix()
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.add(ambient,sun,sun.target)
const sky=new Sky();sky.scale.setScalar(112);scene.add(sky)
const atmosphere=(sky.material as T.ShaderMaterial).uniforms
atmosphere.turbidity.value=5;atmosphere.rayleigh.value=1.48;atmosphere.mieCoefficient.value=.006
const size=128,bytes=new Uint8Array(size*size*4)
for(let i=0;i<size*size;i++){
 const x=i%size,y=i>>7
 bytes.set([128+26*Math.sin(x*.49+y*.21),128+31*Math.cos(y*.69-x*.1),250,255],4*i)
}
const normal=new T.DataTexture(bytes,size,size);normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.magFilter=T.LinearFilter;normal.needsUpdate=true
const sea=new Water(new T.PlaneGeometry(180,190),{textureWidth:512,textureHeight:512,waterNormals:normal,sunDirection:new T.Vector3(1,1,1).normalize(),sunColor:0xffdfae,waterColor:0x185b51,distortionScale:1.65,fog:false})
sea.rotation.x=-Math.PI/2;sea.position.y=-.42;scene.add(sea)
const calm=new T.Mesh(new T.PlaneGeometry(180,190),new T.MeshStandardMaterial({color:0x277481,roughness:.27,metalness:.24}))
calm.rotation.x=-Math.PI/2;calm.position.y=-.42;scene.add(calm)
const snow=new T.BufferGeometry(),pos=new Float32Array(1200*3),vel=new Float32Array(pos.length),rng=random(91)
for(let i=0;i<pos.length;i+=3){pos[i]=(rng()-.5)*40;pos[i+1]=rng()*24;pos[i+2]=(rng()-.5)*40}
snow.setAttribute("position",new T.BufferAttribute(pos,3))
const mist=new T.Points(snow,new T.PointsMaterial({size:.052,transparent:true,opacity:.56,depthWrite:false}));mist.frustumCulled=false;scene.add(mist)
export let quality=1
let first=true
export function resize(q=quality){
 quality=q
 const w=innerWidth,h=innerHeight,d=Math.min(1920/w,1080/h,devicePixelRatio)
 const scale=[.75,1,1.25,1.5][q],x=Math.max(1,Math.floor(w*d*scale)),y=Math.max(1,Math.floor(h*d*scale))
 renderer.setSize(Math.round(w*d),Math.round(h*d),false)
 target.setSize(x,y);uniforms.pixel.value.set(1/x,1/y);uniforms.quality.value=q
 camera.aspect=w/h;camera.updateProjectionMatrix()
 const m=[512,1024,2048,4096][q];sun.shadow.mapSize.set(m,m)
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 sea.visible=q>0;calm.visible=!sea.visible;first=true
}
window.addEventListener("resize",()=>resize())
const dir=new T.Vector3(),projected=new T.Vector3(),matrix=new T.Matrix4()
scene.fog=new T.FogExp2(0xabc4ca,.019)
export function render(dt:number,t:number,r:number,focus:number,reduced:boolean,day:number,wet:boolean){
 const light=Math.max(.03,Math.min(1,1.7*Math.sin(day)+.25))
 dir.set(-.55,Math.max(.055,Math.sin(day)), -Math.cos(day)).normalize()
 sun.position.copy(camera.position).addScaledVector(dir,65);sun.target.position.copy(camera.position)
 sun.intensity=light*(wet?1.75:3.45);ambient.intensity=.33+light*1.25
 sky.position.copy(camera.position);atmosphere.sunPosition.value.copy(dir);atmosphere.rayleigh.value=.3+light*1.25
 const fog=scene.fog as T.FogExp2
 fog.color.setHex(regions[r].sky).multiplyScalar(light*.72+.105)
 fog.density=wet?.027:r===2?.023:.016
 const water=(sea.material as T.ShaderMaterial).uniforms
 water.time.value=t*.36;water.sunDirection.value.copy(dir);water.waterColor.value.setHex(regions[r].water)
 water.sunColor.value.setHex(0xffdeab).multiplyScalar(light)
 calm.material.color.setHex(regions[r].water)
 const rain=wet&&r!==1
 const count=(quality+1)*(wet?280:42)
 snow.setDrawRange(0,count);mist.material.size=rain?.048:r===1?.085:.044
 mist.material.color.setHex(wet?0xdcf4ff:0xffdc83)
 mist.position.copy(camera.position)
 for(let i=0;i<count*3;i+=3){
 const wind=Math.sin(t*.9+pos[i+2]*.11)
 vel[i]+=(wind*.84+(r===3?2:.26)-vel[i])*dt
 vel[i+1]=Math.max(rain?-18:wet?-1.4:-.26,vel[i+1]-dt*(rain?22:1.5))
 pos[i]+=vel[i]*dt;pos[i+1]+=vel[i+1]*dt
 if(pos[i+1]+camera.position.y<-.45){pos[i+1]=17;vel[i+1]=0}
 if(pos[i]>20)pos[i]-=40;if(pos[i]<-20)pos[i]+=40
 }
 snow.attributes.position.needsUpdate=true
 camera.updateMatrixWorld()
 matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 uniforms.inv.value.copy(matrix).invert();if(first)uniforms.prev.value.copy(matrix)
 uniforms.motion.value=reduced||quality<2?0:.49;uniforms.focus.value=focus;uniforms.tick.value=reduced?0:t
 projected.copy(camera.position).addScaledVector(dir,110).project(camera)
 uniforms.sun.value.set(projected.x*.5+.5,projected.y*.5+.5)
 uniforms.shafts.value=projected.z<1?light:0
 uniforms.grade.value.set(r===1?.94:1.03,.995,r===1?1.065:.96).multiplyScalar(.56+.44*light)
 renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.14
 renderer.render(comp,ortho);uniforms.prev.value.copy(matrix);first=false
}



