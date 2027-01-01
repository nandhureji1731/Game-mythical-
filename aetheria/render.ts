import * as T from "three"
import {Water} from "three/examples/jsm/objects/Water.js"
import {firmament} from "./sky"
import {weather} from "./weather"
import {regions} from "./atlas"

export const presets=["Low","Medium","High","Ultra","Cinematic"]
export const renderer=new T.WebGLRenderer({canvas:document.querySelector("#world")!,antialias:false,powerPreference:"high-performance"})
export const camera=new T.PerspectiveCamera(54,1,.075,225)
export const scene=new T.Scene()
const hdr=!!renderer.extensions.get("EXT_color_buffer_float")
// A small procedural radiance map supplies broad reflections on metal and wet soil.
const radiance=new Uint8Array(256*128*4)
for(let y=0;y<128;y++)for(let x=0;x<256;x++){
 const h=y/127,angle=x*Math.PI/128
 const skyline=.51+.035*Math.cos(angle*7)+.016*Math.sin(angle*19)
 const skyward=T.MathUtils.smoothstep(h,skyline,skyline+.045)
 const rim=Math.exp(-((h-.56)**2)*152)
 const v=.065+.56*skyward+.29*rim
 radiance.set([255*v*(1.1-.34*h),255*v,255*v*(.57+.68*h),255],4*(y*256+x))
}
const reflection=new T.DataTexture(radiance,256,128)
reflection.mapping=T.EquirectangularReflectionMapping
reflection.magFilter=reflection.minFilter=T.LinearFilter
reflection.needsUpdate=true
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
 vec2 offset=vec2(cos(k*2.4),sin(k*2.4))*(3.+k)*pixel*clamp(11./z,.65,2.2);
 float nearer=z-linearDepth(texture2D(depthMap,v+offset).r);
 occlusion+=smoothstep(.035,.25,nearer)*(1.-smoothstep(.3,1.5,nearer));
 }
 rgb*=1.-occlusion*.043;
 }
 if(quality>1. && shafts>0.){
 float scattering=0.;
 for(int j=0;j<12;j++){
 vec2 at=mix(v,sun,(float(j)+.5)*.057);
 scattering+=step(.99963,texture2D(depthMap,at).r);
 }
 rgb+=vec3(1.,.78,.42)*scattering*.012*shafts*(1.-exp(-.06*z));
 }
 if(quality>=3.){
 // Integrate ground mist along the visible segment, stopping at foreground surfaces.
 vec4 farPoint=inv*vec4(v*2.-1.,raw*2.-1.,1.);
 vec4 nearPoint=inv*vec4(v*2.-1.,-1.,1.);
 vec3 startPos=nearPoint.xyz/nearPoint.w;
 vec3 segment=farPoint.xyz/farPoint.w-startPos;
 float density=0.;
 for(int i=0;i<6;i++){
  vec3 p=startPos+segment*(float(i)+.5)/6.;
  density+=exp(-max(.0,p.y)*.74)*(.7+.3*sin(.34*p.x+.15*tick+sin(p.z*.37)));
 }
 rgb=mix(rgb,vec3(.32,.37,.39)*grade,density*.023*smoothstep(4.,48.,z));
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
const sky=firmament(scene),updateWeather=weather(scene)
const size=128,bytes=new Uint8Array(size*size*4)
for(let i=0;i<size*size;i++){
 const x=i%size,y=i>>7
 const u=x*Math.PI/64,v=y*Math.PI/64
 const a=Math.cos(4*u+2*v+Math.sin(v*3)),b=Math.cos(3*u-8*v+Math.cos(u*2)),c=Math.sin(17*u+11*v)
 bytes.set([128+15*a+7*b+5*c,128+8*a-17*b+4*c,252,255],4*i)
}
const normal=new T.DataTexture(bytes,size,size);normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.magFilter=T.LinearFilter;normal.generateMipmaps=true;normal.minFilter=T.LinearMipmapLinearFilter;normal.needsUpdate=true
const sea=new Water(new T.PlaneGeometry(180,190),{textureWidth:768,textureHeight:768,waterNormals:normal,sunDirection:new T.Vector3(1,1,1).normalize(),sunColor:0xffdfae,waterColor:0x185b51,distortionScale:1.18,fog:true})
// Evaluate the same analytic bed as terrain.ground at the water surface.
const lake=sea.material as T.ShaderMaterial
lake.uniforms.regionId={value:0};lake.uniforms.rainfall={value:0}
lake.fragmentShader="uniform float regionId,rainfall;\n"+lake.fragmentShader
 .replace("vec3 worldToEye =",`
   vec2 cell=worldPosition.xz*1.46;
   float phase=fract(time*3.1+fract(dot(floor(cell),vec2(.317,.731))));
   vec2 local=fract(cell)-.5;
   float wave=length(local)-phase*.46;
   float ripple=exp(-wave*wave*630.)*(1.-phase)*rainfall;
   surfaceNormal=normalize(surfaceNormal+vec3(local.x,.0,local.y)*ripple);
   vec3 worldToEye =`)
 .replace("vec3 outgoingLight = albedo;",`
   float x=worldPosition.x,z=worldPosition.z;
   float bed=.19*sin(.28*z)+min(1.,abs(x)/14.)*(.51*sin(z*.27+x*.19+regionId)+.28*sin(1.08*x+.19*z))
     -clamp((x-16.)*.51,0.,3.)+max(0.,-x-27.)*.31;
   float depthBelow=max(0.,-.42-bed);
   float shallow=exp(-depthBelow*1.85);
   vec3 sand=vec3(.32,.275,.142)*sunColor*(.85+.29*noise.x);
   vec3 outgoingLight=mix(albedo,sand,shallow*(1.-reflectance)*.77);
   outgoingLight+=sunColor*(ripple*.17+.22*(1.-smoothstep(.0,.088,depthBelow))*(.63+noise.y));
 `)
sea.rotation.x=-Math.PI/2;sea.position.y=-.42;scene.add(sea)
const calm=new T.Mesh(new T.PlaneGeometry(180,190),new T.MeshStandardMaterial({color:0x277481,roughness:.27,metalness:.24}))
calm.rotation.x=-Math.PI/2;calm.position.y=-.42;scene.add(calm)
export let quality=1
let first=true
let adaptive=1
export function scaleResolution(factor:number){
 adaptive=factor
 const scale=[.75,1,1.12,1.25,1.5][quality]*factor
 const x=Math.max(1,Math.floor(renderer.domElement.width*scale)),y=Math.max(1,Math.floor(renderer.domElement.height*scale))
 target.setSize(x,y);uniforms.pixel.value.set(1/x,1/y);uniforms.quality.value=quality
 first=true
}
export function resize(q=quality,factor=adaptive){
 quality=q
 const w=innerWidth,h=innerHeight,d=Math.min(1920/w,1080/h,devicePixelRatio)
 renderer.setSize(Math.round(w*d),Math.round(h*d),false)
 scaleResolution(factor)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 const m=Math.min(renderer.capabilities.maxTextureSize,[512,1024,2048,3072,4096][q]);sun.shadow.mapSize.set(m,m)
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 sea.visible=q>0;calm.visible=!sea.visible;first=true
 scene.environment=q>=1&&hdr?reflection:null
}
window.addEventListener("resize",()=>resize())
const dir=new T.Vector3(),projected=new T.Vector3(),matrix=new T.Matrix4()
scene.fog=new T.FogExp2(0xabc4ca,.019)
export function render(dt:number,t:number,r:number,focus:number,reduced:boolean,day:number,wet:boolean){
 const light=Math.max(.03,Math.min(1,1.7*Math.sin(day)+.25))
 dir.set(-.55,Math.max(.055,Math.sin(day)), -Math.cos(day)).normalize()
 sun.position.copy(camera.position).addScaledVector(dir,65);sun.target.position.copy(camera.position)
 const flash=updateWeather(dt,t,r,quality,camera,wet,light,reduced)
 const elevation=T.MathUtils.smoothstep(Math.sin(day),.02,.64)
 sun.color.setHex(0xff9653).lerp(new T.Color(0xffefd3),elevation)
 if(wet)sun.color.lerp(new T.Color(0xc0d4ef),.65)
 sun.intensity=light*(wet?1.38:3.86)+flash*2.9
 scene.environmentIntensity=.055+light*(wet?.31:.46)
 scene.environmentRotation.y=day
 ambient.color.setHex(0x94b5ed).lerp(new T.Color(0xfff7ed),light*.68)
 ambient.groundColor.setHex(regions[r].soil)
 ambient.intensity=.48+light*1.1+flash*2.1
 const fog=scene.fog as T.FogExp2
 fog.color.setHex(regions[r].sky).lerp(new T.Color(0xffb17e),(1-elevation)*light*.9)
 fog.color.multiplyScalar(light*.81+.083+flash*.46)
 fog.density=wet?.024:r===2?.021:r===1?.014:.0128
 sky(camera.position,dir,fog.color,sun.color,light,wet,t,flash,quality)
 const water=(sea.material as T.ShaderMaterial).uniforms
 water.time.value=t*.36;water.sunDirection.value.copy(dir);water.waterColor.value.setHex(regions[r].water)
 water.sunColor.value.copy(sun.color).multiplyScalar(light+flash)
 water.regionId.value=r;water.rainfall.value=wet&&r!==1?1:0
 water.distortionScale.value=wet?1.42:.94
 calm.material.color.setHex(regions[r].water)
 camera.updateMatrixWorld()
 matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 uniforms.inv.value.copy(matrix).invert();if(first)uniforms.prev.value.copy(matrix)
 uniforms.motion.value=reduced||quality<2?0:.49;uniforms.focus.value=focus;uniforms.tick.value=reduced?0:t
 projected.copy(camera.position).addScaledVector(dir,110).project(camera)
 uniforms.sun.value.set(projected.x*.5+.5,projected.y*.5+.5)
 uniforms.shafts.value=projected.z<1&&!wet?light*Math.max(0,1.5-Math.abs(projected.x)):0
 uniforms.grade.value.set(r===1?.94:1.03,.995,r===1?1.065:.96).multiplyScalar(.56+.44*light)
 renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.14
 renderer.render(comp,ortho);uniforms.prev.value.copy(matrix);first=false
}
