import {ui,screen,message,panel,button as b,row} from "./ui"
import type {Field} from "./world"
import {team} from "./save"
import {nearby} from "./sundial"
import {species} from "./atlas"

export const touchDevice=navigator.maxTouchPoints>0||matchMedia("(any-pointer: coarse)").matches
const defaults={always:false,left:false,scale:55,opacity:91,lift:9,inset:4}
const prefs={...defaults}
try{
 const v=JSON.parse(localStorage.getItem("aetheria-pad4")||"{}")
 prefs.left=v.left===true;prefs.always=v.always===true
 for(const k of ["scale","opacity","lift","inset"] as const)if(Number.isFinite(v[k]))prefs[k]=v[k]
}catch{}
export async function fullscreen(){
 try{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 await document.documentElement.requestFullscreen()
 }catch{message("Open the installed app for more space.")}
}
export function touchSettings(back:()=>void){
 const commit=()=>{try{localStorage.setItem("aetheria-pad4",JSON.stringify(prefs))}catch{}}
 const ranges=[["scale","Button size",44,76],["opacity","Opacity",48,100],["lift","Height above edge",4,74],["inset","Side inset",1,14]] as const
 function draw(){
 panel("Touch controls",row(b(prefs.left?"Left-handed":"Right-handed",()=>{prefs.left=!prefs.left;commit();draw()}),
 b(prefs.always?"Always show":"Automatic",()=>{prefs.always=!prefs.always;commit();draw()}))+
 ranges.map(([k,label,min,max])=>'<label>'+label+' <output id="out-'+k+'">'+prefs[k]+'</output><input id="pad-'+k+'" type="range" min="'+min+'" max="'+max+'" value="'+prefs[k]+'"></label>').join("")+
 '<p>Drag the stick to move. Push to the rim to run. Swipe open ground to turn or pinch to zoom. Tap Lead for your team. The layout keeps space for the screen edges.</p>'+
 row(b("Reset",()=>{Object.assign(prefs,defaults);commit();draw()}),b("Done",back)),back)
 for(const [k] of ranges){
 const el=document.getElementById("pad-"+k) as HTMLInputElement
 el.oninput=()=>{prefs[k]=el.valueAsNumber;document.getElementById("out-"+k)!.textContent=el.value;commit()}
 }
 }
 draw()
}
let update=()=>{}
export function syncPad(){update()}
export function controls(field:Field,press:(code:string)=>void,keys:Set<string>){
 const controller=new AbortController(),opts={signal:controller.signal}
 const room=field.room,flight=room?.page===-1
 const widget=(key:string,label:string)=>'<button type="button" data-key="'+key+'">'+label+'</button>'
 const quick=(room?"":widget("KeyM","Map")+widget("Lead","Lead")+widget("KeyP","Party")+widget("KeyG","Atlas"))+widget("Escape","Menu")
 const moves=room?widget("Space",flight?"Boost":"Jump")+widget("KeyE",flight?"Shift":room.garden?"Feed":"Use"):
 widget("KeyQ","Ally")+widget("KeyV","Ride")+widget("Space","Jump")+widget("KeyX","Dodge")+widget("KeyC","Battle")+widget("KeyZ","Attack")
 let drive=-1,active=false
 const look=new Map<number,{x:number,y:number}>(),held=new Map<number,string>()
 const stop=()=>{
 field.stick.set(0,0);drive=-1;look.clear()
 for(const key of held.values())keys.delete(key)
 held.clear()
 const n=document.querySelector<HTMLElement>("#stick div");if(n)n.style.transform=""
 }
 ui.addEventListener("screenchange",()=>{stop();controller.abort();update=()=>{}},{once:true})
 function mount(){
 if(active||screen!=="play")return
 active=true
 ui.insertAdjacentHTML("beforeend",'<div id="pad" class="'+(prefs.left?"southpaw":"")+'"><div class="quick">'+quick+'</div><div id="stick" aria-label="Move"><div></div></div><div class="moves">'+moves+'</div>'+(room?"":'<button id="useNow" data-key="KeyE">Use</button>')+'</div>')
 const pad=document.getElementById("pad")!,stick=document.getElementById("stick")!,knob=stick.firstElementChild as HTMLElement
 pad.style.opacity=String(prefs.opacity/100)
 const box=pad.querySelector<HTMLElement>(".moves")!
 const use=pad.querySelector<HTMLButtonElement>("#useNow")
 function fit(){
 stop()
 const s=getComputedStyle(pad)
 const w=pad.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)
 const h=pad.clientHeight-parseFloat(s.paddingBottom)-parseFloat(s.paddingTop)
 const margin=Math.min(Math.max(1,w*prefs.inset/100),Math.max(3,(w-244)/2))
 const size=Math.max(44,Math.min(prefs.scale,Math.floor((w-2*margin-106)/3),Math.floor((h-112)/2)))
 const width=Math.min(138,Math.max(76,w-2*margin-3*size-22),Math.max(84,h*.34))
 pad.style.setProperty("--side",margin+"px")
 pad.style.setProperty("--lift",Math.min(prefs.lift,Math.max(4,h-2*size-135))+"px")
 pad.style.setProperty("--key",size+"px")
 pad.style.setProperty("--dial",width+"px")
 pad.classList.toggle("narrow",w<575&&h>350)
 pad.classList.toggle("short",w<575&&h<=350)
 pad.classList.toggle("raised",w>=575&&w*.46+margin+size*3+70>w)
 }
 fit();window.addEventListener("resize",fit,opts)
 window.addEventListener("blur",stop,opts)
 const setKey=(el:HTMLButtonElement,key:string,txt:string)=>{
 if(el.textContent!==txt)el.textContent=txt
 if(el.dataset.key!==key)el.dataset.key=key
 }
 const buttons=box.querySelectorAll("button")
 const leadButton=pad.querySelector<HTMLButtonElement>('button[data-key="Lead"]')
 update=()=>{
 if(!use)return
 const leader=field.s.pets[team(field.s)[0]]
 const name="Lead · "+species[leader.id].name+" · "+leader.hp+" health"
 if(leadButton&&leadButton.getAttribute("aria-label")!==name)leadButton.setAttribute("aria-label",name)
 setKey(buttons[0],"KeyQ",leader.hp<=0?"Rest":field.flash>0?Math.ceil(field.flash)+" s":"Ally")
 const depth=field.tide-field.floor(field.pos.x,field.pos.z)
 const water=field.diving||field.boat||depth>.35&&!field.riding
 setKey(buttons[1],water?"KeyN":"KeyV",water?field.boat?"Land":field.diving?"Rise":"Sail":field.riding?"Get off":"Ride")
 setKey(buttons[2],water?"KeyU":"Space",water?field.diving?"Surface":"Dive":"Jump")
 const i=field.target
 const rival=!field.s.sundial.plane&&i<12&&field.rival.position.distanceTo(field.pos)<2.15
 const near=field.diving?"Cargo":field.riding?"Dismount":nearby(field)>=0?"Inspect":rival?"Talk":i>=12?"Battle":i<0?field.s.sundial.plane?"Sundial":"Hint":["Rest","Market","Read","Read","Gate","Cave","Fish","Open","Lens","Trail","Atlas","Pass"][i]
 setKey(use,"KeyE",near)
 setKey(buttons[4],"KeyC",i>=12?"Battle":"Find")
 }
 update()
 const move=(e:PointerEvent)=>{
 const rect=stick.getBoundingClientRect(),radius=Math.max(1,rect.width/2)
 const x=(e.clientX-rect.left)/radius-1,y=(e.clientY-rect.top)/radius-1
 const len=Math.hypot(x,y),d=Math.max(1,len)
 if(len<.13)field.stick.set(0,0);else field.stick.set(x/d,y/d)
 knob.style.transform="translate("+x/d*radius*.56+"px,"+y/d*radius*.56+"px)"
 }
 const distance=()=>{
 const [a,b]=Array.from(look.values())
 return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0
 }
 function fire(code:string){
 if(code==="KeyQ"&&field.s.pets[team(field.s)[0]].hp<=0){message("Rest at a sanctuary or change your leader.");return}
 if(code==="Lead"){
 const ids=team(field.s)
 panel("Choose leader",row(...ids.map((n,i)=>b((i===0?"◆ ":"")+(i+1)+" · "+species[field.s.pets[n].id].name+" · "+field.s.pets[n].hp+" HP",()=>press("leader"+i)))),()=>press("resume"))
 }else if(code==="KeyC"&&field.target<12){
 const nearest=field.wild.filter(a=>a.model.visible).sort((a,b)=>a.model.position.distanceToSquared(field.pos)-b.model.position.distanceToSquared(field.pos))[0]
 if(nearest){
 const delta=nearest.model.position.clone().sub(field.pos)
 field.yaw=Math.atan2(-delta.x,-delta.z);message(species[nearest.id].name+" · "+Math.ceil(delta.length())+" m ahead")
 }else message("No creatures nearby")
 }else press(code)
 }
 ui.addEventListener("pointerdown",e=>{
 const target=e.target as HTMLElement,btn=target.closest<HTMLButtonElement>("button[data-key]")
 if(e.pointerType==="mouse"&&!pad.contains(target))return
 if(btn){
 e.preventDefault()
 const code=btn.dataset.key!
 btn.setPointerCapture(e.pointerId)
 held.set(e.pointerId,code)
 if(code==="Space"||code==="KeyZ"||code==="KeyX"||code==="KeyQ")fire(code)
 return
 }
 if(stick.contains(target)){
 if(drive!==-1)return
 drive=e.pointerId;move(e)
 }else if(!room&&look.size<2)look.set(e.pointerId,{x:e.clientX,y:e.clientY})
 else return
 ui.setPointerCapture(e.pointerId)
 },opts)
 ui.addEventListener("pointermove",e=>{
 if(e.pointerId===drive)move(e)
 const p=look.get(e.pointerId);if(!p)return
 const prev=distance(),dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY
 if(look.size===2)field.dist=Math.max(3,Math.min(10,field.dist+(prev-distance())*.024))
 else {field.yaw-=dx*.007;field.pitch=Math.max(-.07,Math.min(1.1,field.pitch+dy*.005))}
 },opts)
 const release=(e:PointerEvent)=>{
 const id=e.pointerId,code=held.get(id)
 if(id===drive){drive=-1;field.stick.set(0,0);knob.style.transform=""}
 look.delete(id);held.delete(id)
 if(!code)return
 if(!Array.from(held.values()).includes(code))keys.delete(code)
 if(e.type==="pointerup"&&!["Space","KeyZ","KeyX","KeyQ"].includes(code)){
 const btn=(e.target as HTMLElement).closest("button")
 if(btn&&btn.contains(document.elementFromPoint(e.clientX,e.clientY))){fire(code);keys.delete(code)}
 }
 }
 for(const type of ["pointerup","pointercancel","lostpointercapture"] as const)ui.addEventListener(type,release,opts)
 pad.addEventListener("click",e=>{
 const code=(e.target as HTMLElement).closest<HTMLButtonElement>("button")?.dataset.key
 if(code&&e.detail===0){fire(code);keys.delete(code)}
 },opts)
 }
 if(touchDevice||prefs.always||innerWidth<=820)mount()
 else{
 window.addEventListener("resize",()=>{if(innerWidth<=820)mount()},opts)
 ui.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")mount()},opts)
 }
}
