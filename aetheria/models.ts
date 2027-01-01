import * as T from "three"
import {mantle,fibres} from "./weave"
import {profile,surface,batchDetails} from "./surfaces"
import {species,colors} from "./atlas"
const sphere=new T.SphereGeometry(1,18,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,12)
sphere.userData.batchable=true;cone.userData.batchable=true
const mats=new Map<string,T.MeshStandardMaterial>()
let detailLevel=1
export function modelDetail(q:number){detailLevel=q}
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
function patterned(color:number,kind:Parameters<typeof surface>[0],seed=0){
 const key=kind+":"+color+":"+seed%4
 if(!mats.has(key)){
 const map=surface(kind,seed)
 const scales=kind==="scales"
 mats.set(key,new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:scales?.021:.007,
 roughness:scales?.43:.86,metalness:scales?.12:0}))
 }
 return mats.get(key)!
}
const ink=0x161721,gold=0xd29a45,ivory=0xffedd1
export function hero(style={hair:0,coat:0,armour:0,accessory:0}){
 const root=new T.Group(),coat=[0x224a49,0x2e4078,0xb36821,0x741e39][style.coat],boot=0x39251f,skin=0xad6841,scarf=[0xbc4422,0x24528a,0x2a6843,0xe1d7ac][style.accessory]
 const torso=group(root,0,1,0);torso.name="torso"
 const hair=style.hair===3?0xa7a6a0:ink
 if(style.hair===1)part(torso,hair,0,.816,-.05,.072,.068,.076)
 const braids=group(torso,0,.74,0);braids.name="braids"
 if(style.hair===2)for(const d of [-1,1])curve(braids,hair,.038,[[.086*d,0,-.045],[.102*d,-.128,-.107],[.078*d,-.314,-.173],[.13*d,-.41,-.169]],.44)
 if(style.accessory===1||style.accessory===2)for(let j=-3;j<=3;j++)
 curve(torso,scarf,.043,[[j*.047,.41,-.083],[j*.056,.24,-.17],[j*.076,-.23,-.296]],1.1)
 for(let i=0;i<3;i++)curve(torso,0xdeb774,.004,[[-.128,.38-i*.026,.104],[0,.346-i*.023,.155],[.128,.38-i*.026,.104]],1)
 part(torso,0xc89557,0,.267,.153,.018,.026,.012,sphere,0,.64)
 const tunic=profile([[-.184,0,0],[-.18,.235,.171],[-.13,.232,.164],[-.039,.195,.131],[.088,.172,.129],[.28,.224,.145],[.375,.238,.13],[.429,.176,.101],[.458,.079,.08],[.46,0,0]],.037)
 part(torso,coat,0,0,0,1,1,1,tunic).material=patterned(coat,"weave")
 part(torso,boot,0,-.024,0,.209,.058,.153)
 part(torso,gold,0,-.03,.153,.078,.061,.016,cube,0,.7)
 for(const d of [-1,1]){
 curve(torso,0xb78b49,.006,[[d*.03,.405,.123],[d*.033,.21,.146],[d*.032,.017,.143]],1)
 for(let j=0;j<3;j++)part(torso,0x63412d,d*(.057+.038*j),-.019,-.138+j*.014,.013,.048,.021,cube)
 }
 part(torso,skin,0,.497,0,.069,.11,.068)
 const face=profile([[.516,0,0,.079],[.526,.047,.05,.062],[.568,.084,.083,.038],[.618,.108,.106,.023],[.665,.111,.114,.012],[.716,.105,.104],[.765,.07,.068],[.778,0,0]])
 part(torso,skin,0,0,0,1,1,1,face).material=patterned(skin,"hide")
 part(torso,hair,0,.725,-.017,.119,.082,.124)
 part(torso,hair,0,.661,-.074,.103,.105,.066)
 for(const side of [-1,1]){
 curve(torso,0x6a3827,.003,[[side*.027,.63,.124],[side*.049,.628,.118],[side*.069,.634,.107]],.4)
 part(torso,0x754130,side*.113,.629,.033,.009,.022,.009)
 curve(torso,0x422920,.008,[[side*.101,.632,.04],[side*.086,.578,.069],[side*.039,.537,.099],[0,.532,.11]],.59)
 }
 part(torso,skin,0,.622,.132,.016,.032,.021).rotation.x=-.22
 part(torso,0x603022,0,.57,.123,.034,.005,.006).name="mouth"
 for(let j=-6;j<=6;j++){
 const x=.017*j
 curve(torso,hair,.021,[[x,.704,.12-.045*(j/6)**2],[x+.015,.784,.06],[x*.81+.014,.785,-.05],[x*.71,.68,-.127]],.34)
 }
 for(const d of [-1,1]){
 curve(torso,0x34211d,.009,[[d*.012,.659,.129],[d*.046,.667,.119],[d*.078,.659,.096]],.46)
 const eye=group(torso,d*.045,.64,.119);eye.name="eye"+d
 part(eye,ivory,0,0,0,.021,.008,.006)
 part(eye,ink,0,0,.005,.008,.009,.004)
 part(eye,ivory,-.003*d,.004,.009,.002,.002,.002)
 curve(torso,0x3a241c,.008,[[0,.583,.129],[d*.022,.584,.127],[d*.042,.573,.117]],.34)
 part(torso,coat,d*.221,.364,0,.096,.096,.117)
 for(let j=0;j<3;j++){
 const plate=part(torso,j===0?0xb58442:[0x554038,0x8397ac,0x20212a,0x995137][style.armour],d*(.232+j*.014),.405-j*.032,0,.096,.053,.126,sphere,0,.44)
 plate.rotation.z=-d*.21
 }
 }
 part(torso,scarf,0,.445,0,.154,.056,.125).material=patterned(scarf,'weave')
 mantle(torso,style.accessory)
 for(const d of [-1,1]){
 for(const y of [.39,.354,.318])curve(torso,0xbb8441,.007,[[d*.14,y,-.083],[d*.236,y+.044,-.111],[d*.313,y-.012,-.044]],.9)
 for(let j=0;j<4;j++){
 const x=d*(.035+.047*j)
 curve(torso,0xd49a45,.004,[[x-.017,-.147,-.179+.92*x*x],[x,-.094,-.185+.92*x*x],[x+.017,-.147,-.179+.92*x*x]],1)
 }
 }
 curve(torso,boot,.033,[[-.18,.4,.114],[0,.22,.168],[.21,-.05,.117]],1)
 const bag=part(torso,0x8b5029,.219,-.114,-.016,.175,.255,.263,cube);bag.rotation.x=.17
 part(torso,gold,.31,-.08,0,.014,.04,.04,cube)
 for(const d of [-1,1]){
 part(torso,skin,d*.118,.63,.01,.027,.046,.028)
 part(torso,gold,d*.117,.595,.029,.008,.013,.007,sphere,0,.64)
 const leg=group(root,d*.108,.924,0);leg.name="leg"+d
 part(leg,0x333239,0,-.209,0,.102,.274,.11)
 const shin=group(leg,0,-.424,0);shin.name="knee"+d
 part(shin,0x453934,0,-.172,0,.079,.232,.09)
 part(shin,boot,0,-.313,0,.083,.152,.088)
 for(let j=0;j<3;j++)part(shin,0x71472b,0,-.212-j*.068,0,.087,.018,.097)
 part(shin,ink,0,-.477,.047,.094,.021,.151)
 part(shin,boot,0,-.435,.045,.094,.064,.15)
 const arm=group(torso,d*.239,.373,0);arm.name="arm"+d
 part(arm,coat,0,-.122,0,.084,.196,.095)
 part(arm,skin,0,-.378,.045,.065,.182,.064).rotation.x=-.25
 part(arm,boot,0,-.409,.056,.072,.112,.073)
 for(let j=0;j<3;j++)part(arm,gold,0,-.374-j*.047,.056,.074,.009,.075,sphere,0,.67)
 part(arm,skin,0,-.543,.084,.062,.072,.062)
 if(d===1){
 const weapon=group(arm,0,-.54,.09);weapon.name="weapon"
 curve(weapon,boot,.031,[[0,0,-.147],[0,0,-.03],[0,0,.121]],.91)
 part(weapon,gold,0,0,-.145,.046,.039,.042,sphere,0,.76)
 part(weapon,gold,0,0,.115,.22,.05,.04,cube,0,.75)
 const blade=profile([[.131,.042,.016],[.22,.039,.015],[.76,.028,.012],[.95,.021,.01],[1.063,0,0]])
 const sword=part(weapon,0xbccbd5,0,0,0,1,1,1,blade,0,.78)
 sword.name="blade";sword.rotation.x=Math.PI/2
 part(weapon,gold,0,.016,.34,.009,.004,.41,cube,0,.67)
 }else{
 const lamp=group(arm,0,-.716,.087);lamp.name="lamp"
 part(lamp,0xffac42,0,0,0,.065,.09,.065,sphere,3)
 for(const y of [-.088,.088])part(lamp,gold,0,y,0,.09,.028,.09)
 curve(lamp,boot,.009,[[-.064,.07,0],[0,.19,0],[.064,.07,0]],1)
 for(let j=0;j<6;j++)part(lamp,boot,.071*Math.sin(j*Math.PI/3),0,.071*Math.cos(j*Math.PI/3),.007,.167,.007,cube)
 const l=new T.PointLight(0xffa147,7,6,2);lamp.add(l)
 }
 }
 batchDetails(root)
 return root
}
export function animal(id:number,stage=0,iridescent=false,aspect=0){
 const s=species[id],k=s.shape,rng=random(110+id),root=new T.Group()
 const hue=aspect?[0,0xffb443,0x73d8cf,0xa790e9][aspect]:iridescent?[0x57ffe1,0xc2abff,0xffc468,0x82dfff,0xf8a4ce][s.region]:colors[s.element],fur=new T.Color(hue).offsetHSL((rng()-.5)*.18,-.09,-.12+rng()*.16).getHex()
 const pattern=k===0?"hide":k===1||k===8||k===9?"scales":k===2||k===6||k===10?"feathers":k===4?"stripes":k===3?"spots":"fur"
 const coat=patterned(fur,pattern,id)
 const avian=k===2||k===6||k===10,serpent=k===1,winged=avian||k===9
 const height=avian?1.27:serpent?.39:k===8?.36:k===0?.81:k===5||k===11?.85:.63
 const body=group(root,0,height,0);body.name="body"
 const breadth=k===0||k===8?.52:avian?.245:.31+rng()*.1
 part(body,fur,0,0,0,breadth,k===8?.23:breadth*.91,serpent?.38:avian?.38:k===0?.78:.65).material=coat
 part(body,ivory,0,-breadth*.46,.129,breadth*.83,breadth*.55,.42)
 if(detailLevel>0&&!serpent&&k!==0&&k!==8)fibres(body,breadth,fur,id,avian)
 if(id>=500){
 const origin=(id-500)%5
 for(const side of [-1,1]){
 if(origin===1||origin===2){
 for(let n=-3;n<=3;n++){
 const plate=part(body,n%2?hue:0xb39c6d,.085*side,breadth*.71,n*.136,.066,.22-.044*Math.abs(n),.095,cone)
 plate.rotation.z=-side*.24
 }
 }else for(let n=0;n<3;n++){
 const t=n*.13
 curve(body,hue,.023,[[side*breadth,.089,-t],[side*(breadth+.17),.13,-.13-t],[side*(breadth+.24),.38,-.37-t]],.05,origin===4?.85:.16)
 }
 }
 }
 if(id>=350){
 const crest=group(body,0,breadth*.83,-.07)
 for(let j=-2;j<=2;j++){
 const vane=part(crest,j===0?hue:fur,j*.046,.056,-Math.abs(j)*.032,.036,.08+.021*(id%7),.046,cone,.11)
 vane.rotation.set(-.28-id%5*.1,0,-j*.31)
 }
 }
 if(k===8){
 part(body,0x60543b,0,.12,0,.577,.315,.68).material=patterned(0x65512e,"scales",id)
 for(let j=0;j<9;j++){
 const a=j*2*Math.PI/9
 part(body,0xa78648,.435*Math.cos(a),.25,.493*Math.sin(a),.157,.092,.173).rotation.y=-a
 }
 }
 if(id>=500&&(id-500)%5===1&&!serpent&&!avian){
 // Additional rib cage, tail balance and scuted shoulders for fossil populations.
 curve(body,fur,.192,[[0,.03,-.31],[0,.18,-.88],[.1,.16,-1.32],[.23,.08,-1.89]],.04).material=coat
 for(const side of [-1,1]){
 part(body,fur,side*breadth*.72,-.09,-.25,.16,.25,.23).material=coat
 for(let j=0;j<6;j++)part(body,0xba9f68,side*breadth*.87,.13-.006*j,.38-.116*j,.032,.086,.071,cone).rotation.z=-side*.97
 }
 }
 const head=group(body,0,k===8?0:k===5||k===11?.62:.26,avian?.27:.59);head.name="head"
 if(!avian)curve(body,fur,.23,[[0,0,.21],[0,.12,.44],[0,head.position.y,.61]],.83)
 part(head,fur,0,0,0,k===0?.344:.25,.23,.245).material=coat
 if(avian){
 curve(head,k===10?ink:gold,.094,[[0,-.013,.16],[0,-.046,.324],[0,-.14,.36]])
 if(k===10)for(const d of [-1,1])curve(head,ink,.013,[[.07*d,.17,.11],[.18*d,.38,.14],[.28*d,.43,.21]],.47)
 }else if(k!==0){
 part(head,fur,0,-.054,.185,.15,.115,k===7?.265:.195)
 part(head,ink,0,-.041,k===7?.42:.353,.064,.042,.05)
 }else{
 curve(head,fur,.123,[[0,0,.21],[0,-.38,.35],[0,-.63,.55],[0,-.54,.75]],.42).material=coat
 for(let j=0;j<7;j++)part(head,fur,0,-.115-j*.046,.262+j*.019,.119-j*.005,.027,.109-j*.005)
 }
 const tail=group(body,0,0,-.38);tail.name="tail";tail.visible=!(id>=500&&(id-500)%5===1&&!serpent&&!avian)
 curve(tail,fur,serpent?.249:k===7?.21:.091,[[0,0,0],[.046,.059,-.38],[.22,serpent?-.18:.32,-.72],[.28,.1,serpent?-1.7:-1.04]])
 if(k===1)part(head,fur,0,0,-.07,.415,.35,.087)
 for(const d of [-1,1]){
 const ex=k===0?.208:.145,ez=k===0?.193:.195
 part(head,ink,ex*d,.045,ez,.047,.037,.033)
 part(head,hue,ex*d,.046,ez+.026,.026,.025,.014,sphere,.46)
 part(head,ink,ex*d,.046,ez+.037,.012,.02,.005)
 part(head,ivory,ex*d-.006,.056,ez+.042,.006,.006,.005,sphere,.48)
 if(k===6)part(head,ivory,.136*d,.041,.155,.123,.13,.051)
 if(detailLevel>0&&(k===3||k===4||k===7))for(let j=0;j<3;j++)curve(head,ivory,.003,[[d*.087,-.063,.31],[d*.19,-.05+j*.015,.32],[d*.31,-.084+j*.032,.28]])
 if(k===0)part(head,0x906755,.38*d,.026,-.044,.139,.212,.024)
 
 if(k===0){part(head,fur,.34*d,.033,-.09,.223,.31,.054);curve(head,ivory,.048,[[.15*d,-.12,.2],[.17*d,-.18,.41],[.18*d,-.09,.54]])}
 else if(!avian&&k!==8&&k!==1)part(head,fur,d*.175,.216,-.049,.103,.226,.084,cone).rotation.z=-d*.32
 if(k===11||k===5||k===9||s.rank>=4||stage>0){
 curve(head,gold,.067,[[d*.12,.15,0],[d*.228,.388,-.084],[d*.323,.545,-.27],[d*.28,.69,-.24]],.06,.11)
 if(k===11)curve(head,0x9e8361,.091,[[d*.13,.15,0],[d*.22,.48,-.18],[d*.27,.35,-.49],[d*.24,.16,-.41]],.21)
 if(k===5||stage===2)curve(head,gold,.041,[[d*.225,.388,-.084],[d*.35,.51,0],[d*.46,.632,.07]])
 }
 if(winged){
 const wing=group(body,d*.135,.073,0);wing.name="wing"+d
 for(let i=0;i<8;i++){
 const feather=part(wing,i%3?fur:hue,d*(.41+i*.058),0,.201-i*.084,.59-i*.019,.045,k===10?.22:.097)
 feather.material=i%3?coat:patterned(hue,"feathers",id)
 feather.rotation.y=-d*(.31-i*.099)
 }
 }
 if(!serpent)for(const z of avian?[0]:[-.357,.355]){
 const leg=group(body,d*breadth*.64,-.04,z);leg.name="paw"+d+z
 const h=avian?.31:height-.07
 if(!avian)part(leg,fur,0,-h*.23,0,k===0?.163:.119,h*.42,k===0?.166:.139).material=coat
 curve(leg,fur,k===0?.16:.091,[[0,0,0],[0,-h*.54,-z*.18],[0,-h,.016]],.65)
 part(leg,ink,0,-h,.061,.086,.066,.13)
 }
 for(let j=0;j<3+id%5;j++){
 const u=j*.094-.27
 const marking=part(body,k===4?ink:hue,d*breadth*Math.sqrt(1-(u/.65)**2),.015+rng()*.043,u,.015,.036+rng()*.05,.024,sphere,s.rank>=4?1.3:.18)
 marking.rotation.x=.16+.42*Math.sin(id)
 }
 if(s.rank>=4){
 // Region-specific crests: swept plumes, ice crown, vines, basalt spines or gilded fans.
 const count=[5,7,3,4,9][s.region]
 for(let j=0;j<count;j++){
 const u=j/count,a=.35+u*(.6+.12*(id%5))
 const crest=part(head,j%2?hue:gold,d*(.13+.16*u),.19+.13*Math.cos(a),-.06-.19*u,
 .037,.14+.13*Math.sin(a*2.3)+.02*(id%3),.044,s.region===0||s.region===4?sphere:cone,.46,.24)
 crest.rotation.set(-.29-.75*u,0,-d*a)
 }
 if(s.region===2)curve(head,hue,.022,[[d*.12,.2,0],[d*.38,.33,-.2],[d*.44,-.21,-.28],[d*.29,-.1,-.31]],.12,.55)
 }
 }
 for(let j=0;j<stage+(s.rank>=3?2:0);j++)part(body,hue,0,breadth*.87,-.098*j,.069,.19+.093*rng(),.077,cone,.8)
 if(s.rank===5||stage===2||iridescent){
 const ring=new T.Mesh(new T.TorusGeometry(.61,.012,8,48),material(hue,1.8));ring.position.y=.24;body.add(ring)
 }
 if(stage>0)for(const side of [-1,1]){
 const fin=group(body,side*breadth*.6,breadth*.52,-.19)
 for(let j=0;j<stage+2;j++){
 const plume=part(fin,j%2?gold:hue,side*.062*j,.12,-j*.115,.05,.14+.062*stage,.074,k%2?sphere:cone,.36)
 plume.rotation.set(-.45-.07*(id%7),0,-side*(.22+j*.19))
 }
 if(stage===2)curve(head,hue,.018,[[side*.05,.16,.164],[side*.154,.194,.112],[side*.266,.29,-.064]],.12,.94)
 }
 batchDetails(root)
 const details:T.Mesh[]=[]
 root.traverse(o=>{if(o instanceof T.Mesh&&!(o instanceof T.InstancedMesh)&&(o.name==="coatFibres"||Math.max(o.scale.x,o.scale.y,o.scale.z)<.105))details.push(o)})
 root.userData.details=details
 root.scale.setScalar(s.size*(1+stage*.21))
 return root
}
export function pose(g:T.Group,t:number,move:number,person=false,swing=0,gait=t*10,vy=0){
 if(person){
 const torso=g.getObjectByName("torso")!
 for(const d of [-1,1]){
 const eye=torso.getObjectByName("eye"+d)
 if(eye)eye.scale.y=1-.96*Math.pow(Math.max(0,Math.sin(t*1.53)),210)
 }
 const stride=Math.sin(gait)*move,lift=Math.min(1,Math.abs(vy)*.25)
 torso.position.y=1+Math.sin(t*3)*.005+Math.abs(Math.sin(gait))*.029*move
 torso.rotation.y=-swing*1.08+stride*.12
 torso.rotation.x=.069*move+.17*swing
 torso.rotation.z=.032*stride
 for(const d of [-1,1]){
 const knee=Math.max(0,-Math.cos(gait)*d)*move*.93+lift*(.53+d*.28)
 g.getObjectByName("leg"+d)!.rotation.x=stride*d*.58-knee*.54
 g.getObjectByName("knee"+d)!.rotation.x=knee
 const arm=g.getObjectByName("arm"+d)!
 arm.rotation.x=-stride*d*.43-.16-(d===1?swing*1.81:.11*move)
 arm.rotation.z=d*(.083+.19*lift+.23*swing)
 }

 }else{
 g.children[0].rotation.x=.047*Math.sin(t*3)
 for(const m of g.children[0].children){
 if(m.name.startsWith("paw"))m.rotation.x=move*.54*Math.sin(t*9)*Math.sign(m.position.x*(m.position.z||1))
 if(m.name==="tail")m.rotation.y=Math.sin(t*4)*.45
 if(m.name.startsWith("wing"))m.rotation.z=Math.sign(m.position.x)*(.27+.52*Math.sin(t*6))
 if(m.name==="head"){m.rotation.y=.17*Math.sin(t*1.8);m.rotation.x=.046*Math.sin(t*3.2)+.074*move*Math.cos(t*9)}
 }
 }
}
