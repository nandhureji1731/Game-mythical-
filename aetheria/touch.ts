import {ui,screen,message} from "./ui"
import type {Field} from "./world"
export const touchDevice=navigator.maxTouchPoints>0||matchMedia("(pointer: coarse)").matches
export async function fullscreen(){
 try{
  if(document.fullscreenElement){await document.exitFullscreen();return}
  await document.documentElement.requestFullscreen()
  const orientation=window.screen.orientation as ScreenOrientation & {lock?:(s:string)=>Promise<void>}
  if(touchDevice)await orientation?.lock?.("landscape").catch(()=>{})
 }catch{message("Rotate the device or launch from the installed icon for more space.")}
}
export function controls(field:Field,press:(code:string)=>void,keys:Set<string>){
 if(!touchDevice)return
 const button=(code:string,label:string)=>'<button data-key="'+code+'">'+label+'</button>'
 ui.insertAdjacentHTML("beforeend",'<div id="pad"><div class="quick">'+button("KeyM","Map")+button("KeyP","Party")+button("Escape","Menu")+
 '</div><div id="stick" aria-label="Move"><div></div></div><div class="moves">'+button("KeyQ","Ally")+button("Space","Jump")+button("KeyX","Dodge")+button("KeyC","Battle")+button("KeyE","Use")+button("KeyZ","Attack")+'</div></div>')
 const stick=document.getElementById("stick")!,knob=stick.firstElementChild as HTMLElement
 let drive=-1,look=-1,x=0,y=0
 const reset=()=>{field.stick.set(0,0);knob.style.transform="";drive=-1}
 const update=(e:PointerEvent)=>{
  const box=stick.getBoundingClientRect(),radius=box.width*.5
  const dx=(e.clientX-box.left)/radius-1,dy=(e.clientY-box.top)/radius-1
  const length=Math.hypot(dx,dy),scale=Math.max(1,length)
  if(length<.14)field.stick.set(0,0)
  else field.stick.set(dx/scale,dy/scale)
  knob.style.transform="translate("+dx/scale*radius*.61+"px,"+dy/scale*radius*.61+"px)"
 }
 const controller=new AbortController(),options={signal:controller.signal}
 const end=()=>{controller.abort();reset();look=-1}
 ui.addEventListener("screenchange",end,{...options,once:true})
 ui.addEventListener("pointerdown",e=>{
  const target=e.target as HTMLElement
  const code=target.closest("button")?.dataset.key
  if(code)return
  if(e.pointerType==="mouse"&&!stick.contains(target))return
  if(stick.contains(target)&&drive<0){drive=e.pointerId;update(e)}
  else if(look<0){look=e.pointerId;x=e.clientX;y=e.clientY}
  else return
  ui.setPointerCapture(e.pointerId)
 },options)
 ui.addEventListener("pointermove",e=>{
  if(e.pointerId===drive)update(e)
  if(e.pointerId===look){
   field.yaw-=(e.clientX-x)*.007
   field.pitch=Math.max(-.07,Math.min(1.1,field.pitch+(e.clientY-y)*.005))
   x=e.clientX;y=e.clientY
  }
 },options)
 const release=(e:PointerEvent)=>{
  if(e.pointerId===drive)reset()
  if(e.pointerId===look)look=-1
 }
 ui.addEventListener("lostpointercapture",release,options)
 ui.addEventListener("pointerup",release,options)
 ui.addEventListener("pointercancel",release,options)
 document.querySelectorAll<HTMLButtonElement>("#pad button").forEach(btn=>{
  const code=btn.dataset.key!
  if(code==="Space"){
   btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);press(code)}
   btn.onlostpointercapture=()=>keys.delete(code)
  }
  btn.onclick=e=>{
   if(screen==="play"&&(code!=="Space"||e.detail===0)){press(code);keys.delete(code)}
  }
 })
}
