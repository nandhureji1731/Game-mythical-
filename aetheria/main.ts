import "./style.css"
import {dial,nearby} from "./sundial"
import {planes,crossings} from "./atlas"
import {expedition} from "./expedition"
import {trailMap,bearing} from "./trailmap"
import {seasons} from "./tides"
import {connect,remoteTick,disconnect} from "./linked"
import {life,record,titles} from "./life"
import {mountMode} from "./atlas"
import "./web.css"
import "./mobile.css"
import {slot,selectSlot} from "./save"
import {portal} from "./portal"
import {register} from "./install"
import {slots,download} from "./transfer"
import {controls as pad,fullscreen,syncPad,touchSettings} from "./touch"
import {adapt,suggested,power,saver} from "./performance"
import * as T from "three"
import RAPIER from "@dimforge/rapier3d-compat"
import {camera,quality,presets,resize} from "./render"
import {regions,chapter,species,colors,elements,weapons} from "./atlas"
import {start,mix,volume,tone,chord} from "./audio"
import {type Save,load,save,compatible,enterRegion,region,hpLimit,maxHP,level,has,set,lead,team,heal,petName} from "./save"
import {button as b,show,screen,ui,keys as nav,back,grid,row,film,panel,message,reduced,motion,meter,escapeText} from "./ui"
import {points} from "./terrain"
import {Field,keys,sites} from "./world"
import {battle} from "./battle"
import {camp} from "./camp"
import {west,east,puzzle} from "./trials"
let s:Save,field:Field,menus:ReturnType<typeof camp>,old:Save|null,home=true,origin=0,last=0,elapsed=0
let landing:()=>void
function manage(){
 slots(title,(n,value)=>{
  old=selectSlot(n)
  s=value||old||compatible()
  if(value)persist()
  field.s=s;menus=camp(field,play,persist);field.build()
  title()
 })
}
const persist=()=>{save(s,message);old=s}
const reg=()=>regions[region(s)]
const savePrefs=()=>{try{localStorage.setItem("aetheria-settings",JSON.stringify({reduced,quality,saver,mix,preset:presets[quality]}))}catch{}}
function play(){
 field.sceneStart=-1
 keys.clear();home=false
 show("play",'<div id="status"></div><div id="objective"></div><div id="labels"></div><div id="risk"></div><div id="action"></div><div id="tools"></div><div id="shortcut">V Ride　 L Profile　 G Atlas　 T Sundial　 WASD Move　 Shift Run　 Space Jump　 Z Attack　 X Dodge　 Q Ally　 E Interact　 C Battle　 P Party　 M Map　 Esc Menu</div>')
 pad(field,code=>{
 if(code==="resume"){play();return}
 if(code.startsWith("leader")){menus.select(Number(code.slice(6)));play();return}
 key(new KeyboardEvent("keydown",{code}))
 },keys)
 hud()
}
function title(){
 disconnect()
 field.exitRoom();field.unmount()
 home=true;keys.clear();message()
 show("title",'<header><div class="crest">✦</div><small>The Lost Legacy</small><h1>Guardians <em>of</em><br>Aetheria</h1><div class="rule">◆</div><nav>'+
 (old?b("Continue journey",()=>{s=old!;field.s=s;menus=camp(field,play,persist);field.build();play()}):"")+
 b("New journey",()=>old?panel("Start again?","<p>Replace the journey in slot "+slot+"? Your earlier 2D save remains separate.</p>"+b("Replace journey",begin),title):begin())+
 b("Save slots · "+slot,manage)+b("World atlas",()=>atlas(true))+b("Settings",settings)+b("Controls",controls)+b("Website",landing)+'</nav></header><footer>✧　 FIVE REGIONS　　 /　　 750 AETHERLINGS <span>V4 Complete · 4.9　·　'+presets[quality]+'</span></footer>')
}
function begin(){
 s=compatible();field.s=s;menus=camp(field,play,persist);home=false
 const choices=[0,1,2]
 panel("Choose your first ally",'<p>Grandfather left three seals beside the lamp. One of them has begun to stir.</p>'+
 grid(choices.map((id,i)=>b('<strong>'+species[id].name+'</strong><br><small>'+elements[species[id].element]+'</small>',()=>{
 s.pets[0].id=id;s.seen=[id];travelTo(0)
 })))+(s.legacy?"<p>Your previous "+s.legacy+" completed chapters grant supplies and experience.</p>":""),()=>{s=old||compatible();field.s=s;title()},"Verdanara · Prologue")
}
function travelTo(i:number){
 keys.clear();home=false;enterRegion(s,i);field.s=s;field.build();heal(s);persist()
 field.sceneStart=field.clock
 const [label,line]=chapter(i)
 film(label,reg().name+" · Chapter "+(i%10+1),line,play,"Enter the valley")
}
let settingsFromSite=false
function returnMenu(){
 if(settingsFromSite){settingsFromSite=false;landing();return}
 if(home)title();else pause()
}
function controls(){
 panel("Controls",'<div class="list">'+["T · Sundial, time travel and Grand Championship","G · Expeditions, league, breeding and online play","N · Sail, U · Dive or surface","V / Ride　Mount or dismount","L　Profile, daily rewards and crafting","Touch　Drag the stick to move, push to the rim to run.","Swipe to look, pinch to zoom. Lead switches companions. Use Menu for items, skills and hints.","WASD / arrows　Move","Drag with mouse　Look around","Wheel　Camera distance","Space　Jump","Shift　Sprint","E　Interact / confirm","Z　Use weapon","X　Dodge","Q　Companion ability","F　Lantern","C　Challenge nearby creature / Capture","1–6　Select leader","P　Party and Sanctuary","B　Field guide","I　Satchel and equipment","K　Skill tree","M　Map and travel","J　Journal","H　Hint","R　Drink potion","Esc　Pause or return"].map(v=>"<p>"+v+"</p>").join("")+"</div>",returnMenu)
}
function settings(){
 const levels=presets.map((v,i)=>b(v+(quality===i?" ✓":""),()=>{power(false);resize(i);field.build();savePrefs();settings()}))
 panel("Settings",row(...levels)+"<p>"+["Reduced vegetation and static water · 0.75×","Planar water reflections · 1×","Ambient occlusion, light shafts and lens effects · 1.12×","Refracted water, ground mist and finer shadows · 1.25×","Maximum detail and 4096 shadow map · 1.5×","Photoreal · experimental up to 2×"][quality]+"<br>Changing quality returns Arjun to the sanctuary. Output capped at 1080p.</p>"+
 Object.entries(mix).map(([name,n])=>'<label>'+name+'<input type="range" id="'+name+'" value="'+n+'"></label>').join("")+
 row(b("Battery saver · "+(saver?"On":"Off"),()=>{power(!saver);if(!saver)resize(suggested);field.build();savePrefs();settings()}),
 b("Reduced motion · "+(reduced?"On":"Off"),()=>{motion(!reduced);savePrefs();settings()}),
 b("Touch controls",()=>touchSettings(settings)),b("Fullscreen",fullscreen)),returnMenu)
 for(const k of Object.keys(mix) as (keyof typeof mix)[]){
 const e=document.getElementById(k) as HTMLInputElement
 e.oninput=()=>{mix[k]=Number(e.value);volume();savePrefs()}
 }
}
function credits(){
 panel("The Lost Legacy","<p>Guardians of Aetheria</p><p>Original procedural world, characters and music · Aetheria project</p><p>Built with Three.js, Rapier, TypeScript and Web Audio.</p><p>A fictional journey inspired by the landscapes of Kerala, Sikkim, Meghalaya, Maharashtra and Karnataka.</p>",returnMenu,"Credits")
}
function venture(rival=false){
 keys.clear()
 expedition(field,persist,play,pause,()=>connect(field,persist,play,pause,value=>{
 s=value;field.s=s;menus=camp(field,play,persist);field.build();persist()
 }))(rival)
}
function sundial(){keys.clear();return dial(field,persist,play,pause)}
function profile(){keys.clear();life(field,persist,pause,play).profile()}
function enter(garden:boolean,page=0){
 field.enterRoom(garden,page);play()
}
function roomMenu(){
 const room=field.room!
 const next=(offset:number)=>enter(true,(room.page+offset+room.pages)%room.pages)
 panel(room.page===-3?"Hanamori":room.page===-2?"Village archive":room.page===-1?"The floating mountains":room.garden?"Sanctuary meadow":"Temple vault",
 "<p>"+(room.page<=-2?"Follow the arrows and use each gold diamond.":room.page===-1?"Steer through each ring. Up climbs. E / Use changes realms. Match the crystal count, one for Past, two for Present and three for Echo.":room.garden?"Meet your collection · Group "+(room.page+1)+" / "+room.pages:
 "Read the coloured gems from left to right. Stand on each matching tile and press Use. Jump over moving wards, then approach the gold altar.")+"</p>"+
 row(b("Resume",play),room.garden&&room.pages>1?b("Previous group",()=>next(-1))+b("Next group",()=>next(1)):"",b("Return to valley",()=>{field.exitRoom();persist();play()})),play)
}
function pause(){
 keys.clear();persist()
 if(field.room){roomMenu();return}
 panel("Journey paused",grid([b("Resume",play),b("Sundial · T",()=>sundial().menu()),b("Touch controls",()=>touchSettings(pause)),b("Expeditions · G",venture),b(field.boat?"Land":"Sail",()=>{field.voyage();play()}),b(field.diving?"Surface":"Dive",()=>{field.dive();play()}),b("Save",()=>{persist();message("Save requested")}),b("Profile & rewards",profile),b(field.riding?"Dismount":"Ride · "+mountMode(lead(s).id),()=>{field.ride();play()}),b("Export save",()=>download(s)),b("Lantern",()=>{field.action("KeyF");play()}),b("Potion",menus.drink,!s.potions),b("Ration · "+s.food,()=>{s.food--;s.sundial.exposure=0;field.stamina=100;persist();play()},!s.food),b("Zoom in",()=>{field.dist=Math.max(3,field.dist-1);play()}),b("Zoom out",()=>{field.dist=Math.min(10,field.dist+1);play()}),b("Hint",hint),b("Party",menus.party),b("Field guide",()=>menus.guide()),b("Map",map),b("Journal",menus.journal),b("Satchel",menus.bag),b("Skills",menus.talents),b("Controls",controls),b("Settings",settings),b("Return to sanctuary",()=>{field.reset();play()}),b("Main menu",title)]),play,reg().name+" · "+chapter(s.index)[0])
}
function atlas(view=false){
 const state=home?old||s:s
 panel("World atlas",grid(regions.map((r,i)=>b('<small>'+r.land+'　·　'+state.done.filter(n=>Math.floor(n/10)===i).length+'/10</small><br>'+r.name,()=>{
 panel(r.name,grid(r.saga.map((story,j)=>{
 const k=10*i+j,open=k===0||state.done.includes(k-1)||state.done.includes(k)
 return b((state.done.includes(k)?"✓ ":"")+(j+1)+" · "+story.split("|")[0],()=>travelTo(k),view||!open)
 })),()=>atlas(view),r.land+" · "+r.weather)
 })))+"<p>Finish the northern guardian to open the next chapter. Cleared valleys remain available for collecting and quests.</p>",view?title:map,"India · Five regions")
}
function map(){
 panel(reg().name,trailMap(field,play)+
 row(b("World atlas",()=>atlas()),b("Sanctuary",()=>{field.reset();play()}))+
 grid(points.map((_,i)=>i&&has(s,"visit"+i)?b(sites[i],()=>{field.unmount();field.velocity.set(0,0,0);field.vy=0;field.pos.copy(field.point(i));field.inv=2;field.cameraCut=true;play()}):"").filter(Boolean)),play,chapter(s.index)[0]+" · discovered sites allow travel")
}
function objective(){
 if(!has(s,"west"))return 2
 if(!has(s,"east"))return 3
 if(!has(s,"boss"))return 4
 return 11
}
function hint(){
 const i=objective()
 panel("Trail notes","<p>"+(i===2?"Visit both waystones. Follow the gold marker or open M.":i===3?"Read the second inscription near the water.":i===4?"Use E at the northern guardian. Solve its trial, then battle. Ward before a heavy attack.":"Take the northern pass or visit the world atlas.")+"</p><p>Visit the merchant for supplies and quests. Press C near wild creatures and Q near red-marked prowlers.</p>",play)
}
function duel(id:number,boss=false){
 field.unmount()
 keys.clear()
 battle(s,id,boss,d=>field.change(d),persist,win=>{
 if(!team(s).some(i=>s.pets[i].hp>0)){field.reset();heal(s)}else if(lead(s).hp<=0){menus.select(team(s).findIndex(i=>s.pets[i].hp>0))}
 if(boss&&win&&!s.done.includes(s.index)){
  s.done.push(s.index);s.orbs[6]+=s.index%10===9?1:0;persist()
  if(s.index===49){ending();return}
  film("The northern road opens",reg().name+" · Chapter complete","A new leaf appears in the atlas. Beyond the pass lies "+chapter(s.index+1)[0]+".",play)
 }else{persist();play()}
 })
}
function ending(){
 film("The unwritten shore","The five guardians","Arjun lays Grandfather’s lamp in the window. Across the valleys, one by one, the other lamps answer.",()=>{
 film("A map for everyone","The end","The children add their own roads. Far beyond the hills, a sixth light gleams at sea.",()=>{
 panel("Guardians of Aetheria","<p>"+s.done.length+" chapters · "+new Set(s.pets.map(p=>p.id)).size+" species · "+s.captures+" captures</p><p>"+s.flags.filter(k=>k.endsWith("done")).length+" quests · "+s.won+" victories · "+s.falls+" falls · "+Math.floor(s.time/60)+" min</p><p>Story, procedural artwork and original music · Aetheria project</p>"+row(b("Keep exploring",play),b("Revisit regions",()=>atlas()),b("Replay from the beginning",title)),play,"Credits")
 },"Credits")
 })
}
function reward(key:string,title:string,text:string){
 if(!has(s,key)){set(s,key);s.coins+=15;s.xp+=20;s.crystals++;chord();text+=" You gained 15 coins, a crystal and 20 XP."}
 persist();film(title,reg().name,text,play)
}
function interact(i=field.target){
 if(field.diving){
 if(field.pos.distanceTo(field.coast.shell.position)<3&&!has(s,"pearlCache")){
 set(s,"pearlCache");s.living.pearls+=3;s.crystals+=2;persist();message("Cargo found · three pearls and two crystals")
 }else message("Dive near map 19. Press U to surface.")
 return
 }
 if(field.riding){field.unmount();message("Dismounted. Use again when close.");return}
 const site=nearby(field)
 if(site>=0){sundial().inscription(site);return}
 if(!s.sundial.plane&&i<12&&field.rival.position.distanceTo(field.pos)<2.15){venture(true);return}
 if(i<0){if(s.sundial.plane)sundial().menu();else hint();return}
 if(i>=12){duel(field.wild[i-12].id);return}
 set(s,"visit"+i);persist()
 switch(i){
 case 0:panel("Sanctuary",grid([b("Visit meadow",()=>enter(true)),b("Profile & rewards",profile),b("Rest and replenish",menus.rest),b("Adventure · Wait for "+reg().weather,()=>{s.journey.clock=false;s.time+=106-s.time%125+(s.time%125>=106?125:0);persist();play()}),b("Adventure · Wait until "+(field.day<0?"day":"night"),()=>{s.journey.clock=false;s.time+=((field.day<0?48:228)-s.time%360+360)%360;persist();play()}),b("Regional party",menus.party),b("Collection",()=>menus.storage()),b("Travel",map)]),play);break
 case 1:panel("Village square",grid([b("Enter archive",()=>enter(false,-2)),b("Trade and requests",menus.shop),b("Meet a villager",()=>life(field,persist,play,play).talk()),b("River workshop",()=>life(field,persist,play,play).craft())]),play);break
 case 2:reward("west",sites[i],west(s));break
 case 3:reward("east",sites[i],east(s));break
 case 4:
 if(!has(s,"west")||!has(s,"east")){message("Read both waystones first · M opens the map");return}
 if(!has(s,"trial"))puzzle(s,()=>{persist();play()},play)
 else duel(bossIdForChapter(),true)
 break
 case 5:panel("The western passage","<p>A door behind the rock shelter leads to a temple. Match the three gems to break the wards.</p>"+row(b("Enter the vault",()=>enter(false)),b("Search the shelter",()=>reward("cave","Lost keepsake","Bring it to the village market."))),play);break
 case 6:fish();break
 case 7:reward("chest","Bronze chest","Under a bed of leaves lies a watchman’s cache.");break
 case 8:lens();break
 case 9:panel("Old trail",row(b("Take the cavern path",()=>{field.pos.copy(field.point(5));play()}),b("Return to village",()=>{field.pos.copy(field.point(1));play()})),play);break
 case 10:atlas();break
 case 11:if(!s.done.includes(s.index))message("Face the guardian before leaving.");else if(s.index===49)ending();else travelTo(s.index+1)
 }
}
function bossIdForChapter(){return field.boss.id}
function fish(){
 const time=performance.now()
 panel("Wait for the ripple",'<p>Reel in when the travelling light crosses the golden band.</p><div class="fish"><i></i></div>'+b("Reel in",()=>{
 const u=((performance.now()-time)%2300)/2300
 if(u>.32&&u<.72||reduced){s.food+=2;record(s,1);persist();reward("fish","A silver catch",s.living.fish%3===0?"A river pearl and two rations!":"Two rations for your party.")}
 else{message("It slipped away. Try again.");fish()}
 }),play)
}
function lens(){
 let a=0,bearing=1
 function paint(){
 const goal=2+s.index%2
 panel("Lens tower","<p>Each turn of the first mirror moves the second. Aim both "+(goal===2?"south":"west")+".</p><h3>"+"↑→↓←"[a]+"　"+"↑→↓←"[bearing]+"</h3>"+
 row(...[0,1].map(i=>b(i?"Turn second":"Turn first",()=>{
 if(!i)a=(a+1)%4;bearing=(bearing+1)%4
 if(a===goal&&bearing===goal)reward("lens","A beam of light","The restored mirror sends a signal to the market.");else paint()
 }))),play)}
 paint()
}
function hud(){
 syncPad()
 const id=field.target,goal=objective(),p=lead(s),i=s.index
 const put=(name:string,text:string)=>{const e=document.getElementById(name);if(e&&e.innerHTML!==text)e.innerHTML=text}
 if(field.room){
 const room=field.room
 put("objective",room.page===-3?"Hanamori":room.page===-2?"Village archive":room.page===-1?"The floating mountains":room.garden?"Meadow · "+(room.page+1)+" / "+room.pages:"Temple vault")
 put("status",escapeText(room.label()))
 put("action",room.page===-1?"E · Change realm　Space · Boost":room.garden?"E · Feed　Menu · Groups / exit":"E · Use　Space · Jump　Menu · Exit")
 put("shortcut","Move · WASD / arrows　Esc · Exit options")
 return
 }
 put("status",'<small>Arjun · '+titles[s.living.title]+' · Lv '+level(s)+'</small>'+meter(s.health,hpLimit(s))+meter(field.stamina,100)+'<span>✧ '+s.coins+'　 ◈ '+s.crystals+'　 '+weapons[s.equipped]+'</span>')
 put("objective",'<small>'+reg().name+"　/　"+(i%10+1)+"　·　"+(field.diving?"Air "+Math.ceil(field.air)+"%":seasons[field.climate.season]+" · "+field.climate.name)+'</small><h3>'+chapter(i)[0]+'</h3>'+sites[goal]+" · "+Math.round(field.point(goal).distanceTo(field.pos))+" m"+bearing(field))
 put("tools",'<small>'+elements[species[p.id].element]+"　·　Lv "+p.level+'</small><h3>'+escapeText(petName(p))+'</h3>'+meter(p.hp,maxHP(p))+"Q　"+(field.flash>0?field.flash.toFixed(1)+"s":"Ready"))
 const site=nearby(field)
 put("action",site>=0?"E · "+crossings[site]:field.diving?"E · Cargo　 U · Surface":field.boat?"N · Land　 U · Dive":field.riding?mountMode(p.id)+" · V / Ride to dismount":!s.sundial.plane&&id<12&&field.rival.position.distanceTo(field.pos)<2.15?"E · Talk to Tara":id<0?"":id>=12?"C　·　Challenge "+species[field.wild[id-12].id].name:"E　·　"+sites[id])
 if(s.sundial.plane)put("objective","<small>"+planes[s.sundial.plane]+"</small><h3>Sundial passage</h3>"+(site>=0?crossings[site]:"Sundial · Choose a crossing")+bearing(field))
 if(field.diving)put("objective","Air "+Math.ceil(field.air)+"% · Cargo"+bearing(field))
 if(s.sundial.exposure>=40)put("risk","Exposure "+Math.floor(s.sundial.exposure)+"% · Seek shelter")
 else put("risk","")
 let labels=""
 if(!s.sundial.plane)points.forEach((_,j)=>{
 const v=field.point(j),dist=v.distanceTo(field.pos)
 if(j!==goal&&dist>17||dist<3)return
 v.y+=3.65;v.project(camera)
 if(v.z<1&&v.z>0&&Math.abs(v.x)<.93&&Math.abs(v.y)<.83)labels+='<span class="'+(j===goal?"goal":"")+'" style="left:'+Math.round(50+50*v.x)+'%;top:'+Math.round(50-50*v.y)+'%">'+sites[j]+"</span>"
 })
 put("labels",labels)
}
function audio(){start(()=>field?.s.index%10||0)}
function key(e:KeyboardEvent){
 if(e.ctrlKey||e.metaKey||e.altKey||e.code==="Tab"||e.code==="F5"||e.code==="F11")return
 audio()
 if(screen!=="play"){
 if(screen==="battle"&&e.code==="KeyC"){Array.from(ui.querySelectorAll("button")).find(v=>v.textContent?.startsWith("Capture"))?.click();return}
 if(!e.repeat)nav(e);return
 }
 e.preventDefault();keys.add(e.code);if(e.repeat)return
 if(field.room){
  if(e.code==="Escape"||e.code==="KeyM"||e.code==="KeyP")pause()
  if(e.code==="KeyE"){field.room.use();persist()}
  if(e.code==="Space")field.room.jump()
  return
 }
 const actions:Record<string,()=>void>={KeyT:()=>sundial().menu(),KeyG:()=>venture(),KeyN:()=>field.voyage(),KeyU:()=>field.dive(),KeyL:profile,KeyV:()=>field.ride(),Escape:pause,KeyE:()=>interact(),KeyP:menus.party,KeyB:()=>menus.guide(),KeyM:map,KeyK:menus.talents,KeyJ:menus.journal,KeyI:menus.bag,KeyR:menus.drink,KeyH:hint,
 KeyC:()=>{if(field.target>=12)duel(field.wild[field.target-12].id);else message("Walk closer to a wild creature.")}}
 if(actions[e.code])actions[e.code]()
 else if(/^Digit[1-6]$/.test(e.code))menus.select(+e.code.slice(-1)-1)
 else field.action(e.code)
}
let drag=false
function loop(now:number){
 const interval=(now-last)/1000
 if(saver&&interval<.031){requestAnimationFrame(loop);return}
 if(screen==="play")adapt(interval)
 const dt=Math.min(.06,interval);last=now
 const active=screen==="play";field.day=Math.sin(field.phase)
 field.tick(dt,active,home)
 remoteTick(field,active,dt,persist)
 if(active){
 if(!field.room&&!s.sundial.plane&&field.pos.z<-62&&Math.abs(field.pos.x+29)<4&&s.done.includes(s.index)&&s.index<49){
 enterRegion(s,s.index+1);field.build();heal(s);persist();play();message(chapter(s.index)[0]);requestAnimationFrame(loop);return
 }
 if(s.health<=0){s.falls++;heal(s);field.reset();persist();film("Return to the lamp","Sanctuary","The guardians brought you home. Your field notes are safe.",play)}
 else{hud();elapsed+=dt;if(elapsed>10){elapsed=0;persist()}}
 }
 requestAnimationFrame(loop)
}
async function stage(n:number,label:string){
 const p=document.querySelector<HTMLProgressElement>("#launch progress")
 if(p)p.value=n
 document.querySelector("#launch span")!.textContent=label
 await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
}
async function boot(){
 register()
 await stage(2,"Tip · Push the joystick to its rim to sprint")
 await RAPIER.init()
 await stage(3,"Opening your journeys…")
 old=await load();s=old||compatible()
 let q:number=suggested,eco=false
 motion(matchMedia('(prefers-reduced-motion: reduce)').matches)
 try{const v=JSON.parse(localStorage.getItem("aetheria-settings")||"{}")
 if(v.preset==="Medium")q=1;else if(v.preset==="Low")q=0;else if(presets.includes(v.preset))q=presets.indexOf(v.preset)
 else if([0,1,2,3].includes(v.quality))q=v.quality===3?4:v.quality
 eco=v.saver===true;if(typeof v.reduced==='boolean')motion(v.reduced);if(v.mix)Object.assign(mix,v.mix)
 }catch{}
 await stage(4,"Tip · Open Map and track a habitat to find new creatures")
 resize(q);if(eco)power(true)
 field=new Field(s);menus=camp(field,play,persist)
 landing=portal(field,title,manage,()=>{settingsFromSite=true;settings()},()=>{settingsFromSite=true;credits()})
 await stage(5,"Lighting the first path…")
 landing()
 document.getElementById("launch")?.remove()
 window.addEventListener("keydown",key);window.addEventListener("keyup",e=>keys.delete(e.code))
 window.addEventListener("pointerdown",e=>{audio();if(screen==="play"&&e.pointerType==="mouse"&&e.button===0&&!(e.target as HTMLElement).closest("#pad"))drag=true})
 window.addEventListener("pointerup",()=>drag=false)
 window.addEventListener("pointermove",e=>{if(drag&&e.pointerType==="mouse"&&screen==="play"){
 field.yaw-=e.movementX*.005;field.pitch=T.MathUtils.clamp(field.pitch+e.movementY*.004,-.07,1.1)}})
 window.addEventListener("wheel",e=>{if(screen==="play")field.dist=T.MathUtils.clamp(field.dist+e.deltaY*.006,3,10)})
 window.addEventListener("blur",()=>{drag=false;keys.clear();if(screen==="play")pause()})
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&screen==="play")pause()
 else if(document.hidden&&!home&&screen!=="panel")persist()})
 requestAnimationFrame(loop)
}
boot().catch(err=>{
 document.getElementById("launch")?.remove()
 ui.textContent="Could not load Aetheria. Check WebGL 2 support and refresh. "+String(err)
})
