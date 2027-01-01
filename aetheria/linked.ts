import * as T from "three"
import {button as b,panel,grid,row,message,screen,show,escapeText} from "./ui"
import {type Field,release} from "./world"
import {hero,pose} from "./models"
import {valid,type Save,petName,has,set} from "./save"
import {species} from "./atlas"
import {download} from "./transfer"

let synced:Save|undefined
let secret="",rev=-1,linked=false,timer=0,inFlight=false
try{secret=sessionStorage.getItem("atlas-key")||""}catch{}
type Offer={src:string,idx:number,want:number,id:number,rev:number}
type Status={code:string,rev:number,public:number,links:string[],friends:string[],invites:string[],mine:{dst:string,want:number}|null,
 board:{code:string,score:number}[],offers:Offer[],day:number,damage:number,raid:null|{paid:number,damage:number}}
type Peer={code:string,p:number[]}
const actors=new Map<string,{model:T.Group,target:T.Vector3}>()
async function api(action:string,data:object={}){
 const res=await fetch("/api/league",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+secret},body:JSON.stringify({action,rev,...data}),signal:AbortSignal.timeout(14000)})
 if(!res.headers.get("Content-Type")?.includes("application/json"))throw Error("Online service requires the Worker deployment. Local play is available.")
 const result=await res.json()
 if(!res.ok||result.error)throw Error(result.error||"Connection unavailable")
 return result
}
function clear(){
 for(const a of actors.values())release(a.model)
 actors.clear()
}
export function disconnect(){
 if(linked)void api("leave").catch(()=>{})
 linked=false;clear()
}
export function remoteTick(f:Field,active:boolean,dt:number,persist:()=>void){
 if(!linked)return
 if(!active||f.room){clear();return}
 timer-=dt
 for(const {model,target} of actors.values()){
  const distance=model.position.distanceTo(target)
  model.position.lerp(target,1-Math.exp(-dt*4))
  pose(model,f.clock,Math.min(1,distance),true)
 }
 if(timer>0||inFlight)return
 timer=1.5;inFlight=true
 const root=f.root,chapter=f.s.index
 void api("move",{place:[chapter,f.pos.x,f.pos.y,f.pos.z,f.player.rotation.y%(Math.PI*2),f.s.sundial.plane]}).then(({peers,relay}:{peers:Peer[],relay:number})=>{
  if(!linked||root!==f.root||screen!=="play"||f.room)return
  if(relay===1&&!has(f.s,"twinA")){
   set(f.s,"twinA");f.s.crystals+=2;persist();message("Twin beacons · both lit! Next hold sites 17 and 18.")
  }else if(relay===2&&has(f.s,"twinA")&&!has(f.s,"twinB")){
   set(f.s,"twinB");f.s.orbs[6]++;f.s.coins+=100;persist();message("Twin beacons complete · Celestial orb and 100 coins")
  }
  for(const [code,a] of actors)if(!peers.some(p=>p.code===code)||a.model.parent!==root){release(a.model);actors.delete(code)}
  for(const {code,p} of peers){
   let actor=actors.get(code)
   if(!actor){
    const model=hero({hair:1,coat:1,armour:1,accessory:3})
    model.getObjectByName("lamp")!.visible=false
    model.position.set(p[1],p[2],p[3]);root.add(model)
    actor={model,target:new T.Vector3()};actors.set(code,actor)
   }
   actor.target.set(p[1],p[2],p[3]);actor.model.rotation.y=p[4]
  }
 }).catch(()=>{disconnect();message("Shared exploration paused. Local journey continues.")}).finally(()=>{inFlight=false})
}
function sign(key:string){
 disconnect();secret=key;rev=-1;synced=undefined
 try{if(key)sessionStorage.setItem("atlas-key",key);else sessionStorage.removeItem("atlas-key")}catch{}
}
export function connect(f:Field,persist:()=>void,play:()=>void,exit:()=>void,replace:(s:Save)=>void){
 persist()
 let busy=false
 function run(job:()=>Promise<void>){
 if(busy)return
 busy=true
 show("panel","<section><small>Linked journeys</small><p role=\"status\">Contacting the league…</p></section>")
 void job().catch(e=>{account();message(e instanceof Error?e.message:"Offline")}).finally(()=>{busy=false})
 }
 function refresh(){run(load)}
 async function load(){
 const state:Status=await api("status")
 if(rev<0&&state.rev===0)rev=0
 menu(state)
 }
 function account(){
 panel("Linked journeys","<p>Guest play stays local. A free account stores one shared cloud journey. Keep your private sign-in key offline. Anyone with the key controls the account. It cannot be recovered by email.</p>"+
 row(b("Create account",()=>run(async()=>{
 const result=await api("create");sign(result.secret)
 window.prompt("Copy and keep this private sign-in key",secret);await load()
 })),b("Sign in",()=>{
 const key=window.prompt("Paste your private sign-in key")?.trim()
 if(key){sign(key);refresh()}
 }),secret?b("Retry",refresh)+b("Sign out",()=>{sign("");account()}):""),exit)
 }
 function menu(state:Status){
 const changed=state.rev!==rev||synced!==f.s
 const action=(name:string,data={})=>run(async()=>{
 const result=await api(name,data)
 if(result.save){
  if(!valid(result.save))throw Error("Cloud journey is incompatible")
  rev=result.rev;disconnect();replace(result.save);synced=f.s
 }
 if(result.hit)message("Your team dealt "+result.hit+" damage")
 if(name==="upload"){rev++;synced=f.s}
 await load()
 })
 function trade(){
 const other=window.prompt("Mutual friend's public code")?.trim()
 if(!other||!state.friends.includes(other)){message("Choose a mutual friend.");return}
 const requested=window.prompt("Requested species number in the website gallery, 1–750")
 const want=Number(requested)-1
 if(!species[want])return
 reserve(idx=>action("offer",{idx,other,want,pet:f.s.pets[idx]}),"Request "+species[want].name)
 }
 function reserve(fn:(i:number)=>void,label:string,requested?:number){
 const eligible=f.s.pets.map((p,i)=>({p,i})).filter(({p,i})=>(requested===undefined||p.id===requested)&&!f.s.teams.some(t=>t.includes(i))&&!f.s.journey.ascended.includes(i))
 panel(label,"<p>Choose an unawakened reserve. Upload your current journey before trading.</p>"+(eligible.length?"":"<p>No eligible reserve. Remove the desired creature from all five active teams and upload again.</p>")+grid(eligible.map(({p,i})=>b(escapeText(petName(p))+" · Lv "+p.level,()=>{
 if(confirm("Exchange this cloud companion? The trade is permanent once accepted."))fn(i)
 }))),refresh)
 }
 function social(){
 const contacts=Array.from(new Set([...state.links,...state.invites]))
 panel("Travelling friends","<p>Exchange public codes and add each other. Shared exploration sends your chapter and position to mutual friends while you travel. Meet in the same chapter and era. Battles remain individual.</p><h3>Twin beacons</h3><p>Choose Travel together in the Present. One player stands at marker 15 and the other at 16. Stay until both receive the reward. Repeat at 17 and 18 for a Celestial orb each.</p><p>"+(has(f.s,"twinB")?"Completed here":has(f.s,"twinA")?"Meet at 17 and 18":"Meet at 15 and 16")+"</p>"+
 row(b("Add friend",()=>{const other=prompt("Public code")?.trim();if(other)action("link",{other})}),
 b(linked?"Stop sharing":"Travel together",()=>{if(linked)disconnect();else linked=true;play()}))+
 contacts.map(other=>row(b(other+" · "+(state.friends.includes(other)?"Friends":state.invites.includes(other)?"Accept":"Sent"),()=>action("link",{other}),!state.invites.includes(other)),b("Remove",()=>action("unlink",{other})))).join(""),refresh)
 }
 const overwrite=()=>confirm("Replace the selected local slot with the cloud journey? Export local progress first.")
 panel("Linked journeys","<p>Public code · <strong>"+state.code+"</strong> · Cloud revision "+state.rev+"</p><p>"+(state.rev===0?"Upload a local journey to start.":changed?"Another cloud copy exists. Download it first, or explicitly replace it.":"Sync manually after local progress. Uploading cancels pending outgoing trades.")+"</p>"+
 row(b("Export local",()=>download(f.s)),b("Upload",()=>{
 if(!confirm("Replace the cloud journey with this local slot?"))return
 rev=state.rev;action("upload",{save:f.s})
 }),b("Download",()=>{if(overwrite())action("download")},!state.rev),b("Friends",social),b("Refresh",refresh))+
 "<h3>Trade desk</h3>"+(state.mine?b("Cancel offer to "+state.mine.dst,()=>action("cancel")):b("Offer a reserve",trade,changed||!state.rev))+
 state.offers.map(o=>row(b(o.src+" offers "+species[o.id].name+" for "+species[o.want].name,()=>{
 if(overwrite())reserve(idx=>action("accept",{idx,other:o.src,offerRev:o.rev,offerIndex:o.idx,pet:f.s.pets[idx],want:o.want}),"Give "+species[o.want].name,o.want)
 },changed||!state.rev))).join("")+
 "<h3>Daily raid · "+species[(state.day%5)*60+57+state.day%3].name+"</h3><p>All players share 2,000 HP. Your uploaded leader can strike every 15 seconds. Use Refresh to see progress. Claim one Celestial orb before midnight UTC.</p><p>"+Math.max(0,2000-state.damage)+" HP left · Your damage "+(state.raid?.damage||0)+"</p>"+
 row(b("Strike",()=>action("raid"),changed||!state.rev||state.damage>=2000),b("Claim & download",()=>{if(overwrite())action("reward")},changed||!state.raid||!!state.raid.paid||state.damage<2000))+
 "<h3>Collection board</h3><p>Voluntary · counts from uploaded saves</p>"+state.board.map((p,i)=>"<p>"+(i+1)+" · "+p.code+" · "+p.score+" species</p>").join("")+
 row(b(state.public?"Hide my score":"Publish my score",()=>action("publish",{enable:!state.public})),b("Delete account",()=>{if(confirm("Permanently delete your online save, contacts, offers and score? Local journeys stay on this device."))run(async()=>{disconnect();await api("delete");sign("");account();message("Online account removed")})}),b("Show private key",()=>{window.prompt("Keep this private",secret)}),b("Sign out",()=>{sign("");account()})),exit)
 }
 account();if(secret)refresh()
}
