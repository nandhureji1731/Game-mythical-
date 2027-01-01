import * as T from "three"
import {species,colors} from "./atlas"
const sphere=new T.SphereGeometry(1,18,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,12)
const mats=new Map<string,T.MeshStandardMaterial>()
const shapes=new Map<string,T.BufferGeometry>()
export const sharedGeometry=(g:T.BufferGeometry)=>g===sphere||g===cube||g===cone||g.userData.shared
export function random(seed:number){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
export function noise(size:number){
 const rng=random(3729),arr=new Uint8Array(size*size*4)
 for(let i=0;i<size*size;i++){
  const x=i%size,y=Math.floor(i/size)
  const v=158+rng()*65+14*Math.sin(x*.31+2*Math.cos(y*.2))+15*Math.cos(x*.055+y*.19)+7*Math.sin(y*2.3)
  arr.set([v,v,v,255],i*4)
 }
 const tex=new T.DataTexture(arr,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
const grain=noise(128)
export function material(color:number,shine=0,metal=0){
 const key=color+"."+shine+"."+metal
 if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,map:grain,bumpMap:grain,bumpScale:.015,roughness:.88-.42*metal,metalness:metal,emissive:color,emissiveIntensity:shine}))
 return mats.get(key)!
}
export function group(parent:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function part(parent:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,d:number,shape:T.BufferGeometry=sphere,glow=0,metal=0){
 const obj=new T.Mesh(shape,material(color,glow,metal));obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj
}
type XYZ=[number,number,number]
export function curve(parent:T.Object3D,color:number,r:number,points:XYZ[],taper=.15,glow=0){
 const key=[r,taper,...points.flat()].join(",")
 let geo=shapes.get(key)
 if(!geo){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const tube=new T.TubeGeometry(path,16,r,8,false),v=tube.attributes.position
 for(let i=0;i<=16;i++){
 const center=path.getPointAt(i/16)
 for(let j=0;j<=8;j++){
 const k=i*9+j,p=new T.Vector3().fromBufferAttribute(v,k).lerp(center,(1-taper)*i/16)
 v.setXYZ(k,p.x,p.y,p.z)
 }}
 tube.computeVertexNormals();geo=tube;geo.userData.shared=true;shapes.set(key,geo)
 }
 return part(parent,color,0,0,0,1,1,1,geo,glow)
}
const ink=0x161721,gold=0xd29a45,ivory=0xffedd1
export function hero(){
 const root=new T.Group(),coat=0x224a49,boot=0x39251f,skin=0xad6841,scarf=0xbc4422
 const torso=group(root,0,1,0);torso.name="torso"
 part(torso,coat,0,.18,0,.236,.34,.142)
 part(torso,boot,0,-.04,0,.232,.068,.155)
 part(torso,gold,0,-.045,.153,.084,.069,.022,cube,0,.7)
 part(torso,skin,0,.515,0,.08,.13,.084)
 part(torso,skin,0,.643,.017,.119,.153,.127)
 part(torso,ink,0,.723,-.01,.139,.111,.139)
 part(torso,ink,0,.659,-.073,.128,.122,.081)
 part(torso,skin,0,.626,.14,.02,.039,.027)
 part(torso,ink,0,.554,.07,.085,.063,.065)
 for(let j=0;j<8;j++)part(torso,ink,.095*Math.sin(j*1.7),.76+.032*Math.cos(j*2),.08*Math.cos(j*1.7),.063,.068,.076)
 part(torso,scarf,0,.455,0,.183,.076,.171)
 curve(torso,scarf,.053,[[0,.46,-.15],[.11,.29,-.24],[.16,.06,-.31],[.11,-.22,-.35]],.6).name="sash"
 curve(torso,boot,.033,[[-.18,.4,.114],[0,.22,.168],[.21,-.05,.117]],1)
 const bag=part(torso,0x8b5029,.219,-.114,-.016,.175,.255,.263,cube);bag.rotation.x=.17
 part(torso,gold,.31,-.08,0,.014,.04,.04,cube)
 for(const d of [-1,1]){
 part(torso,skin,d*.118,.63,.01,.027,.046,.028)
 part(torso,ink,d*.052,.657,.129,.019,.009,.008)
 const leg=group(root,d*.108,.924,0);leg.name="leg"+d
 part(leg,0x333239,0,-.209,0,.102,.274,.11)
 const shin=group(leg,0,-.424,0);shin.name="knee"+d
 part(shin,0x453934,0,-.172,0,.079,.232,.09)
 part(shin,boot,0,-.313,0,.088,.152,.088)
 part(shin,boot,0,-.435,.045,.094,.064,.15)
 const arm=group(torso,d*.239,.373,0);arm.name="arm"+d
 part(arm,coat,0,-.122,0,.084,.196,.095)
 part(arm,skin,0,-.378,.045,.065,.182,.064).rotation.x=-.25
 part(arm,boot,0,-.443,.061,.072,.08,.073)
 part(arm,skin,0,-.543,.084,.062,.072,.062)
 if(d===1){
 const weapon=group(arm,0,-.54,.09);weapon.name="weapon"
 part(weapon,gold,0,0,.115,.22,.05,.04,cube,0,.75)
 part(weapon,0xbccbd5,0,.025,.505,.072,.039,.81,cube,0,.88)
 part(weapon,ivory,0,.025,.98,.046,.16,.028,cone,0,.62).rotation.x=Math.PI/2
 }else{
 const lamp=group(arm,0,-.716,.087);lamp.name="lamp"
 part(lamp,0xffac42,0,0,0,.065,.09,.065,sphere,3)
 for(const y of [-.088,.088])part(lamp,gold,0,y,0,.09,.028,.09)
 curve(lamp,boot,.009,[[-.064,.07,0],[0,.19,0],[.064,.07,0]],1)
 const l=new T.PointLight(0xffa147,7,6,2);lamp.add(l)
 }
 }
 return root
}
export function animal(id:number,stage=0,iridescent=false){
 const s=species[id],k=s.shape,rng=random(110+id),root=new T.Group()
 const hue=iridescent?0x57ffe1:colors[s.element],fur=new T.Color(hue).offsetHSL((rng()-.5)*.18,-.09,-.12+rng()*.16).getHex()
 const avian=k===2||k===6||k===10,serpent=k===1,winged=avian||k===9
 const height=avian?1.1:serpent?.39:k===8?.36:.61
 const body=group(root,0,height,0);body.name="body"
 const breadth=k===0||k===8?.52:avian?.245:.31+rng()*.1
 part(body,fur,0,0,0,breadth,k===8?.23:breadth,serpent?.38:avian?.38:.65)
 part(body,ivory,0,-breadth*.46,.129,breadth*.83,breadth*.55,.42)
 if(k===8)part(body,0x494136,0,.12,0,.577,.315,.68)
 const head=group(body,0,k===8?0:k===5||k===11?.62:.26,avian?.27:.59);head.name="head"
 if(!avian)curve(body,fur,.23,[[0,0,.21],[0,.12,.44],[0,head.position.y,.61]],.83)
 part(head,fur,0,0,0,k===0?.344:.25,.23,.245)
 part(head,avian?gold:fur,0,-.054,.185,.15,.115,k===7?.265:.195)
 part(head,ink,0,-.041,k===7?.42:.353,.078,.051,.061)
 if(k===0)curve(head,fur,.123,[[0,0,.21],[0,-.38,.35],[0,-.49,.61],[0,-.31,.72]],.5)
 const tail=group(body,0,0,-.38);tail.name="tail"
 curve(tail,fur,serpent?.249:k===7?.21:.091,[[0,0,0],[.046,.059,-.38],[.22,serpent?-.18:.32,-.72],[.28,.1,serpent?-1.7:-1.04]])
 if(k===1)part(head,fur,0,0,-.07,.415,.35,.087)
 for(const d of [-1,1]){
 part(head,ink,.145*d,.045,.195,.059,.046,.04)
 part(head,hue,.146*d,.051,.223,.029,.025,.019,sphere,1.8)
 if(k===0){part(head,fur,.34*d,.033,-.09,.223,.31,.054);curve(head,ivory,.048,[[.15*d,-.12,.2],[.17*d,-.18,.41],[.18*d,-.09,.54]])}
 else if(!avian&&k!==8&&k!==1)part(head,fur,d*.175,.216,-.049,.103,.226,.084,cone).rotation.z=-d*.32
 if(k===11||k===5||k===9||s.rank>=4||stage>0){
 curve(head,gold,.067,[[d*.12,.15,0],[d*.228,.388,-.084],[d*.323,.545,-.27],[d*.28,.69,-.24]],.06,.11)
 if(k===5||stage===2)curve(head,gold,.041,[[d*.225,.388,-.084],[d*.35,.51,0],[d*.46,.632,.07]])
 }
 if(winged){
 const wing=group(body,d*.135,.073,0);wing.name="wing"+d
 for(let i=0;i<8;i++){
 const feather=part(wing,i%3?fur:hue,d*(.41+i*.058),0,.201-i*.084,.59-i*.019,.045,k===10?.22:.097)
 feather.rotation.y=-d*(.31-i*.099)
 }
 }
 if(!serpent)for(const z of avian?[0]:[-.357,.355]){
 const leg=group(body,d*breadth*.64,-.04,z);leg.name="paw"+d+z
 const h=avian?.31:height-.07
 curve(leg,fur,k===0?.16:.091,[[0,0,0],[0,-h*.54,-z*.18],[0,-h,.016]],.65)
 part(leg,ink,0,-h,.061,.086,.066,.13)
 }
 for(let j=0;j<3+id%5;j++)part(body,k===4?ink:hue,d*breadth*.91,-.03+rng()*.12,j*.097-.27,.036,.044+rng()*.078,.046,sphere,.28)
 }
 for(let j=0;j<1+stage+s.rank%3;j++)part(body,hue,0,breadth+.043,-.098*j,.069,.19+.093*rng(),.077,cone,.8)
 if(s.rank===5||stage===2||iridescent){
 const ring=new T.Mesh(new T.TorusGeometry(.61,.012,8,48),material(hue,1.8));ring.position.y=.24;body.add(ring)
 }
 root.scale.setScalar(s.size*(1+stage*.21))
 return root
}
export function pose(g:T.Group,t:number,move:number,person=false,swing=0){
 if(person){
 const torso=g.getObjectByName("torso")!;torso.position.y=1+Math.sin(t*3)*.007+Math.abs(Math.sin(t*10))*.04*move
 torso.rotation.y=-swing*.93
 for(const d of [-1,1]){
 const stride=Math.sin(t*10)*move*d
 g.getObjectByName("leg"+d)!.rotation.x=stride*.59
 g.getObjectByName("knee"+d)!.rotation.x=Math.max(0,-Math.cos(t*10)*move*d)*.76
 g.getObjectByName("arm"+d)!.rotation.x=-stride*.42-.15+(d===1?swing*1.46:0)
 }
 g.getObjectByName("sash")!.rotation.x=.18*move*Math.sin(t*7)
 }else{
 g.children[0].rotation.x=.047*Math.sin(t*3)
 for(const m of g.children[0].children){
 if(m.name.startsWith("paw"))m.rotation.x=move*.54*Math.sin(t*9)*Math.sign(m.position.x*(m.position.z||1))
 if(m.name==="tail")m.rotation.y=Math.sin(t*4)*.45
 if(m.name.startsWith("wing"))m.rotation.z=Math.sign(m.position.x)*(.27+.52*Math.sin(t*6))
 if(m.name==="head")m.rotation.y=.17*Math.sin(t*1.8)
 }
 }
}


