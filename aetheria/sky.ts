import * as T from "three"

export function firmament(scene:T.Scene){
 const uniforms={
  solar:{value:new T.Vector3()},haze:{value:new T.Color()},sunlight:{value:new T.Color()},
  day:{value:1},cloud:{value:0},clock:{value:0},flash:{value:0},detail:{value:1}
 }
 const dome=new T.Mesh(new T.SphereGeometry(160,40,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position.z=gl_Position.w;
   }`,
  fragmentShader:`
   varying vec3 ray;
   uniform vec3 solar,haze,sunlight;
   uniform float day,cloud,clock,flash,detail;
   float rand2(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float field(vec2 p){
    vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(rand2(a),rand2(a+vec2(1.,0.)),b.x),
               mix(rand2(a+vec2(0.,1.)),rand2(a+1.),b.x),b.y);
   }
   void main(){
    vec3 d=normalize(ray);
    float up=max(.0,d.y);
    float alignSun=max(0.,dot(d,solar));
    float dusk=1.-smoothstep(.04,.49,solar.y);
    vec3 zenith=mix(vec3(.005,.012,.036),vec3(.087,.29,.61),day);
    vec3 color=mix(haze,zenith,smoothstep(-.06,.84,up));
    color+=day*sunlight*(dusk*.57*pow(alignSun,5.)+.43*pow(alignSun,72.)+8.*smoothstep(.99987,.99998,alignSun));
    vec2 uv=d.xz/(up+.13)*2.7+vec2(clock*.009,0.);
    float f=.55*field(uv)+.27*field(uv*2.15)+.13*field(uv*4.63);
    if(detail>1.)f+=.055*field(uv*10.3)+.027*field(uv*23.1);
    float cover=smoothstep(.45-cloud*.22,.71-cloud*.14,f)*smoothstep(.0,.18,up);
    vec3 clouds=mix(haze*.78,vec3(1.14,1.08,1.)*day+.036,clamp(.9-f*.67+alignSun*.36,0.,1.));
    vec2 s=d.xz/(.35+up)*420.;
    float star=step(.997,rand2(floor(s)))*(1.-smoothstep(.05,.37,length(fract(s)-.5)));
    vec3 moonDir=normalize(vec3(.47,.52,-solar.z));
    float angular=length(d-moonDir);
    float moon=1.-smoothstep(.020,.022,angular);
    float maria=.64+.24*field(d.xy*254.)+.12*field(d.xz*573.);
    color+=(1.-day)*(star*smoothstep(.05,.31,up)+vec3(.74,.82,1.)*
      (moon*maria*1.9+.16*exp(-angular*16.)));
    color=mix(color,clouds*(1.-cloud*.48),cover);
    gl_FragColor=vec4(color+flash*vec3(.35,.43,.66),1.);
   }`
 }))
 dome.renderOrder=-100;scene.add(dome)
 return (eye:T.Vector3,dir:T.Vector3,haze:T.Color,sun:T.Color,day:number,wet:boolean,t:number,flash:number,q:number)=>{
  dome.position.copy(eye)
  uniforms.solar.value.copy(dir);uniforms.haze.value.copy(haze);uniforms.sunlight.value.copy(sun)
  uniforms.day.value=day;uniforms.cloud.value=Number(wet);uniforms.clock.value=t
  uniforms.flash.value=flash;uniforms.detail.value=q
 }
}
