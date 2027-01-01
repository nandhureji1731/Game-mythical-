import {wallpaper} from "./render"
import {regions,species,ranks,elements} from "./atlas"
import {button as b,row,show,ui,reduced} from "./ui"
import type {Field} from "./world"
import {install} from "./install"
const scenes=[
 "Follow the lamp past tiled roofs and lily beds. The first stone waits beneath the palms.",
 "Climb between snow-laden pines and lines of bright mountain flags.",
 "Trace a path through bamboo groves and over bridges woven from living roots.",
 "Cross the windswept plateau to a basalt fort above the water.",
 "Walk the granite river steps to a sanctuary of carved pillars."
]
const pins=[[18,72],[36,23],[54,46],[69,78],[85,27]]
export function portal(field:Field,play:()=>void,manage:()=>void,settings:()=>void,credits:()=>void){
 let selected=0
 function gallery(id:number){
  const a=species[id]
  field.inspect(id,a.rank>=4?2:0)
  const leave=()=>{field.inspect();field.cameraCut=true;open()}
  const cycle=(by:number)=>gallery((id+by+species.length)%species.length)
  const group=(rank:number)=>{
   for(let i=1;i<=species.length;i++)if(species[(id+i)%species.length].rank===rank){cycle(i);return}
  }
  show("inspect gallery",'<article><small>Field notes / '+String(id+1).padStart(3,"0")+' of 750</small><h2>'+a.name+'</h2><h3>'+ranks[a.rank]+' · '+a.form+'</h3><p>'+regions[a.region].name+' · '+elements[a.element]+'<br>'+a.moves.join(" · ")+'</p>'+
   row(b("← Previous",()=>cycle(-1)),b("Next →",()=>cycle(1)))+
   row(b("Legendary",()=>group(4)),b("Mythical",()=>group(5)),b("New arrivals",()=>gallery(id>=500?500+(id-499)%250:500+selected*50)))+
   row(b("Save wallpaper",()=>wallpaper(a.name)),b("Return to the valley",leave))+'</article>',leave)
 }
 function open(){
  const go=(id:string)=>()=>document.getElementById(id)?.scrollIntoView({behavior:reduced?"instant":"smooth"})
  show("landing",`<div class="front" id="summit">
    <div class="mast"><strong><span class="compass">✦</span> AETHERIA</strong><div>${b("Regions",go("realms"))+b("Creatures",()=>gallery(selected*60+52))+b("Guide",go("guide"))+b("Settings",settings)}</div></div>
    <div class="headline"><small>THE LOST LEGACY　 /　 A 3D ADVENTURE</small>
    <h1>Guardians <em>of</em><br>Aetheria</h1>
    <p>Carry your grandfather’s lamp across five realms. Befriend the creatures who guard their secrets.</p>
    <div class="calls">${b("▶　Play now",play,false,"launch-game")+b("↓　Install app",()=>install(open))}</div>
    <div class="byline">Free to play　·　No account needed</div>
    </div>
    <div class="footline">${b("↓　Explore the realms",go("realms"))+b("Save slots & transfer",manage)}<small>V4 COMPLETE · 4.9</small></div></div>
    <div class="paper" id="realms"><small>01　 /　 THE TRAVELLING ATLAS</small><h2>Five realms of the archive</h2>
    <div class="spread"><div class="chart">
    <svg viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true">
    ${Array.from({length:14},(_,i)=>'<path transform="translate(0 '+(i*7)+')" d="M-10 180 Q80 160 72 90 T210 70 T380 50 T520 10" fill="none" stroke="#96c6aa" stroke-opacity=".14"/>').join("")}
    <path d="M90 216 Q100 57 180 69 T270 138 T345 234 Q480 229 425 81" fill="none" stroke="#f5cf87" stroke-width="1.5" stroke-dasharray="5 5"/></svg>
    ${pins.map(([x,y],i)=>'<div style="left:'+x+'%;top:'+y+'%">'+b("0"+(i+1)+"<br>"+regions[i].name,()=>pick(i))+'</div>').join("")}
    </div><div class="folio"><div id="realm"></div>${b("Meet the legendary guardian →",()=>gallery(selected*60+52))}</div></div>
    <div class="stats">50 chapters　 /　 750 Aetherlings　 /　 25 legendary　 /　 15 mythical</div>
    <div id="guide"><small>02　 /　 FIELD GUIDE</small><h2>Your first expedition</h2><p><a style="color:var(--gold)" href="./player-guide.html" target="_blank" rel="noopener">Open the full player guide ↗</a></p>
    <div class="lessons"><div><strong>01　Find the stones</strong><p>Choose a companion. Follow the gold marker to the west and river stones. Use E or tap Use near each inscription.</p></div>
    <div><strong>02　Build your party</strong><p>Approach a wild creature. Tap Battle or press C. Weaken it and choose Capture to throw an orb. Each region supports six active companions.</p></div>
    <div><strong>03　Open the pass</strong><p>Solve the trial at the northern gate, defeat its guardian and follow the pass. The map shows where to travel next.</p></div></div></div>
    <div class="edition"><small>UPDATE　 /　 V4 COMPLETE · THE SUNDIAL PASSAGE</small><p>Cross the cloud pass. Trace ancient animal tracks, follow reflections and sail between the stars. Open Sundial from the journey menu.</p><details><summary>Update history</summary><p>4.0–4.9 · 250 arrivals, touch controls, eras, dimensional challenges and the Grand Championship.</p><p>3.2–3.9 · 150 arrivals, four seasons, the regional league, sailing, diving and linked journeys.</p><p>3.1 · Living World — mounts, storm encounters, wardrobe, vaults, meadow and rewards.</p><p>3.0 · Mobile controls, offline installation, three journeys and portable saves.</p><p>2.1 · Weather and cinematic lighting.</p><p>2.0 · Five realms and the original 300.</p></details><p>For controls and installation, return to the top.</p>
    ${row(b("Play now",play),b("Save landscape",()=>wallpaper("Aetheria")),b("Credits",credits),b("Back to top ↑",go("summit")))}</div></div>`)
  pick(selected)
 }
 function pick(i:number){
  selected=i
  const r=regions[i]
  ui.querySelectorAll(".chart button").forEach((button,j)=>button.setAttribute("aria-pressed",String(i===j)))
  document.getElementById("realm")!.innerHTML='<small>0'+(i+1)+' / '+r.land+'</small><h3>'+r.name+'</h3><p>'+scenes[i]+'</p><p>'+r.weather+' · 10 chapters · 150 species</p>'
 }
 return open
}
