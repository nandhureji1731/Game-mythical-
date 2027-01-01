type Offer=Event & {prompt:()=>Promise<void>,userChoice:Promise<{outcome:string}>}
import {panel,button,message} from "./ui"
const platform=window as Window & {installOffer?:Offer|null}
let announced=false
function announce(){
 if(announced)return
 announced=true
 const button=document.createElement("button")
 button.id="update-note";button.textContent="Update ready · Save, then close all game windows and reopen. ×"
 button.onclick=()=>button.remove()
 document.body.append(button)
}
let offline="Offline play requires the published HTTPS site."
export function register(){
 if(!import.meta.env.PROD||!["https:","http:"].includes(location.protocol)||!("serviceWorker" in navigator))return
 offline="Saving the game for offline play…"
 navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>{
  const status=()=>{
   if(reg.waiting&&reg.active)announce()
   if(reg.waiting&&reg.active)offline="Update downloaded. Close all game windows and reopen to update."
   else if(reg.active)offline="Ready for offline play on this device."
   const label=document.getElementById("cache-state")
   if(label)label.textContent=offline
  }
  function watch(){
   const worker=reg.installing
   worker?.addEventListener("statechange",()=>{
    if(worker.state==="redundant"&&!reg.active)offline="Offline download failed. Reopen online to retry."
    if(worker.state==="installed"&&navigator.serviceWorker.controller)announce()
    status()
   })
   status()
  }
  reg.addEventListener("updatefound",watch);watch()
  void navigator.serviceWorker.ready.then(status)
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)void reg.update().catch(()=>{})})
 }).catch(()=>{
  offline="Offline storage unavailable. Keep your connection active."
  const label=document.getElementById("cache-state")
  if(label)label.textContent=offline
 })
}
export function install(exit:()=>void){
 const installed=matchMedia("(display-mode: standalone)").matches||(navigator as Navigator & {standalone?:boolean}).standalone
 panel(installed?"Aetheria is installed":"Take Aetheria with you",
 '<p id="cache-state">'+offline+'</p>'+
 (!installed&&platform.installOffer?button("Install now",async()=>{
  const offer=platform.installOffer
  if(!offer)return
  platform.installOffer=null
  try{await offer.prompt();await offer.userChoice}catch{message("Use the install option in your browser menu.")}
  install(exit)
 }):"")+
 '<p><strong>Android & desktop</strong><br>Open the published link in Chrome or Edge. Choose Install app or Add to Home screen in the browser menu if available.</p><p><strong>iPhone & iPad</strong><br>Open in Safari. Tap Share → Add to Home Screen, enable Open as Web App if shown, then Add.</p><p>Launch once online from the new icon. Wait for offline readiness before disconnecting. Export your journey before changing browsers or clearing storage.</p>',exit,"Free • No account required")
}
