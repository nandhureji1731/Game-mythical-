import {weatherAt} from "./tides"
import {record} from "./life"
import {species,elements,orbs,bossNames,ranks} from "./atlas"
import {aspects,pet,team,train,maxHP,recruit,petName,set,has,type Save,type Pet} from "./save"
import {button,show,row,meter,escapeText,message,film,reduced} from "./ui"
import {tone,chord} from "./audio"
export type Duel={ally:Pet;enemy:Pet;boss:boolean;throwAt:number;hit:number;strike:number;clock:number;orb:number;phase:number;enemyMax:number}
const effects=["Sleep","Soak","Stun","Stun","Burn","Stun","Freeze","Sleep","Blind","Stun","Freeze","Poison"]
const advantage=[1,4,0,1,6,3,2,11,7,5,9,8]
function factor(a:number,b:number){return advantage[a]===b?1.62:advantage[b]===a?.73:1}
export function battle(s:Save,id:number,boss:boolean,change:(d:Duel|null)=>void,persist:()=>void,leave:(won:boolean)=>void,trainer?:{title:string,power:number}){
 const sp=species[id],special=sp.rank>=4,party=team(s).map(i=>s.pets[i])
 let ally=party.find(p=>p.hp>0)!
 if(!ally){message("Rest at a sanctuary before battling.");return}
 const foe=pet(id,trainer?.power??Math.max(2,s.index+(boss?4:1)))
 foe.aspect=!trainer&&id>=500&&Math.random()<(weatherAt(s).severe?.135:.045)?Math.max(1,s.sundial.plane):0
 foe.iridescent=!!foe.aspect||Math.random()<.035
 const cap=Math.floor(maxHP(foe)*(trainer?1.18:boss?1.42:1));foe.hp=cap
 const d:Duel={ally,enemy:foe,boss,throwAt:-3,hit:-3,strike:-3,clock:0,orb:0,phase:1,enemyMax:cap}
 const title=trainer?trainer.title+" · "+sp.name:boss&&s.index%10<2?bossNames[s.index%10]+" · "+sp.name:(foe.aspect?aspects[foe.aspect]+" ":foe.iridescent?"Iridescent ":"")+sp.name
 let turn=0,energy=0,guard=false,negative="",bad="",info="Choose an ability. Ward reduces damage and restores health.",closed=false,lastStand=false,busy=false
 let previous=-1,streak=0,recoveries=0
 const intent=()=>{
 if(lastStand)return ""
 if((trainer||boss)&&(turn+1)%(d.phase===3?2:3)===0)return "Heavy attack · Ward now"
 if(trainer&&foe.hp<cap*.4&&recoveries<1)return "Mending · interrupt with Surge"
 if((trainer||boss||id>=500)&&streak>=2)return "Counter · change moves"
 return factor(species[ally.id].element,sp.element)>1?"Elemental advantage":factor(species[ally.id].element,sp.element)<1?"Resisted · consider switching":""
 }
 if(!s.seen.includes(id))s.seen.push(id)
 change(d)
 function finish(win:boolean,captured=false){
 if(closed)return;closed=true
 if(win){
  record(s,0);if(captured)record(s,3)
  for(const p of party)train(p,(boss?86:36)+(p.trait==="Loyal"?8:0))
  s.xp+=boss?110:38;s.coins+=boss?68:19;s.crystals+=boss?2:1;s.won++
  if(boss)set(s,"boss")
  if(captured){foe.hp=maxHP(foe);recruit(s,foe)}
  chord()
 }
 persist()
 const exit=()=>{change(null);leave(win)}
 if(win)film(captured?sp.name+" joined you":title+" yields",captured?"Aether seal complete":"Victory",
 (captured?(party.length>=6?"Your new companion waits in the Sanctuary.":"Open the party to choose your companion."):"Your party gained experience.")+
 "  +"+(boss?68:19)+" coins",exit)
 else exit()
 }
 function retaliation(){
 if(foe.hp<=0){
 if(boss&&special&&!has(s,"tamed"+id)&&s.orbs.some(x=>x>0)&&!lastStand){
 lastStand=true;foe.hp=1;info="The guardian bows. Offer an orb or let it go.";menu();return}
 finish(true);return}
 if(boss&&d.phase===2&&foe.hp<=cap*.25){d.phase=3;info+=" The final ward opens. Capture now or face its fury."}
 if(boss&&d.phase===1&&foe.hp<=cap*.5){d.phase=2;info+=" The guardian awakens. Its heavy attacks now strike twice as hard."}
 if(["Burn","Poison"].includes(negative)){foe.hp=Math.max(1,foe.hp-5);negative=""}
 if(["Sleep","Freeze","Stun"].includes(negative)){info+=" "+negative+" prevents its attack.";negative=""}
 else{
 const charged=trainer?turn%3===0:boss&&(d.phase===3?turn%2===0:turn%3===0)
 const retaliate=sp.element===3||sp.element===4
 const cunning=sp.element===7||sp.element===11
 if(boss&&d.phase===2&&turn%4===1&&!retaliate&&!cunning){
 foe.hp=Math.min(cap,foe.hp+Math.ceil(cap*.07));info+=" It repaired its ward."
 }
 const power=(trainer&&ally.hp<maxHP(ally)*.28?1.16:1)*(sp.attack+foe.level*1.06)*factor(sp.element,species[ally.id].element)
 const hit=Math.max(2,Math.floor((ally.branch===2?.76:1)*(power-species[ally.id].guard*.55)*(charged?d.phase===3?2.25:d.phase===2?2:1.45:retaliate?.94:.75)*(guard?.27:ally.trait==="Patient"?.9:1)*(negative==="Blind"?.45:negative==="Soak"?.7:1)))
 ally.hp=Math.max(0,ally.hp-hit);d.hit=d.clock+(d.clock===d.strike?.38:0)
 info+=" "+title+" deals "+hit+".";negative=""
 if(!guard&&turn%(cunning?3:4)===0)bad=effects[sp.element]
 }
 guard=false
 if(ally.hp<=0){
 if(!party.some(p=>p.hp>0)){s.falls++;persist();film("Your party needs rest","Retreat","Return to the sanctuary. Your companions will recover.",()=>finish(false));return}
 bad="";switcher();return
 }
 persist();menu()
 }
 function move(i:number){
 if(busy||closed||i===3&&energy<3)return
 const plan=intent()
 turn++
 if(["Stun","Freeze","Sleep"].includes(bad)){info=bad+" interrupted your turn.";bad="";retaliation();return}
 if(bad){ally.hp=Math.max(1,ally.hp-4);bad=""}
 const tactic=plan
 const repeat=tactic.startsWith("Counter")&&previous===i
 const mend=tactic.startsWith("Mending")
 if(mend){recoveries++;if(i!==2)foe.hp=Math.min(cap,foe.hp+Math.round(.16*cap))}
 streak=previous===i?streak+1:1;previous=i
 if(i===1){guard=true;ally.hp=Math.min(maxHP(ally),ally.hp+Math.ceil(maxHP(ally)*.16));info="Protected by a ward."}
 else{
 const a=species[ally.id],crit=Math.random()<.12+ally.bond*.0006
 const climate=weatherAt(s)
 const climateFactor=climate.wet?(a.element===1||a.element===3?1.24:a.element===4?.81:1):climate.season===1&&a.element===4?1.27:1
 const awakening=i===3&&s.journey.ascended.includes(s.pets.indexOf(ally))?1.38:1
 const hit=Math.max(3,Math.round((repeat?.48:1)*(ally.branch===1?1.24:1)*(ally.aspect?1.07:1)*awakening*climateFactor*(a.attack+ally.level*1.37+ally.form*6+ally.bond*.065+(ally.trait==="Bold"?2:0)-sp.guard*.48)*
 (i===3?2.75:i===2?.8:1.05)*factor(a.element,sp.element)*(crit?1.55:1)*(s.skills.includes(5)?1.17:1)))
 foe.hp=Math.max(0,foe.hp-hit)
 if(i===2&&Math.random()<.72+ally.form*.09)negative=effects[a.element]
 info=(crit?"Critical hit! ":"")+escapeText(petName(ally))+" deals "+hit+". "+negative;d.strike=d.clock
 }
 if(repeat)info+=" The foe read your move."
 if(mend)info+=i===2?" Mending interrupted.":" The foe restored health."
 energy=i===3?0:Math.min(3,energy+1)
 tone(270+i*120,.42,.15,"Effects",90);retaliation()
 }
 function switcher(){
 const choose=()=>{if(ally.hp>0)menu()}
 show("battle",'<aside>'+row(...party.map(p=>button(escapeText(petName(p))+" · "+p.hp,()=>{
 const forced=ally.hp<=0;ally=p;d.ally=p;bad="";previous=-1;streak=0;info="Switched companion."
 if(forced)menu();else{turn++;retaliation()}
 },p.hp<=0||p===ally)),button("Cancel",choose,ally.hp<=0))+'</aside>',choose)
 }
 function probability(i:number){
 if(i===6)return 1
 const mult=[1,1.45,2.1,sp.element===0?2.6:1.2,Math.sin(weatherAt(s).phase)<0?2.6:1.25,3][i]
 return Math.min(.96,(.19+.69*(1-foe.hp/cap))*mult*(negative?1.3:1)*(ally.trait==="Curious"?1.14:1)/(1+sp.rank*.57))
 }
 function capture(){
 if(boss&&!special||special&&foe.hp>cap*.25){message("Weaken a legendary guardian below 25% first.");return}
 show("battle",'<aside><small>Choose an Aether Orb</small>'+row(...orbs.map((o,i)=>button(o+" ×"+s.orbs[i]+" · "+Math.round(probability(i)*100)+"%",()=>{
 if(busy)return;busy=true;s.orbs[i]--;persist();turn++
 d.throwAt=d.clock;d.orb=i;const won=Math.random()<probability(i);tone(185,.9,.17,"Effects",1040)
 show("battle","<aside>Binding the seal…</aside>")
 window.setTimeout(()=>{busy=false
 if(won){set(s,"tamed"+id);finish(true,true)}
 else{info="The seal broke.";if(lastStand&&s.orbs.some(v=>v>0))menu();else if(lastStand)finish(true);else retaliation()}
 },reduced?120:1700)
 },!s.orbs[i])),button("Back",menu))+'</aside>',menu)
 }
 function menu(){
 if(closed)return
 const a=species[ally.id],capAllowed=!trainer&&(!boss||special)&&(!special||foe.hp<=cap*.25)
 const choices=lastStand?row(button("Offer orb",capture),button("Release",()=>finish(true))):
 row(...a.moves.map((m,i)=>button(m+(i===3?" "+energy+"/3":""),()=>move(i),i===3&&energy<3)))+
 row(button("Capture · C",capture,!capAllowed||!s.orbs.some(v=>v>0)),button("Switch",switcher,party.length<2),
 button("Potion ×"+s.potions,()=>{s.potions--;ally.hp=maxHP(ally);bad="";turn++;info="Fully restored.";retaliation()},s.potions<1),button("Retreat",()=>finish(false)))
 show("battle",'<div class="fighter rival"><small>'+ranks[sp.rank]+" · "+elements[sp.element]+" · Lv "+foe.level+(boss?" · Phase "+d.phase:"")+'</small><h3>'+title+'</h3>'+meter(foe.hp,cap)+foe.hp+" / "+cap+'</div><div class="fighter mine"><small>'+elements[a.element]+" · Lv "+ally.level+" "+bad+'</small><h3>'+escapeText(petName(ally))+'</h3>'+meter(ally.hp,maxHP(ally))+ally.hp+" / "+maxHP(ally)+'</div><aside><p>'+info+(intent()?" · "+intent():"")+'</p>'+choices+'</aside>',()=>{if(!lastStand)finish(false)})
 }
 film(title,trainer?"League challenge · Lv "+foe.level:boss?"Guardian trial · "+(s.index+1):"Wild encounter",trainer?"Trainer companions cannot be captured. Ward before a charged strike.":boss?(special?"The guardian will accept a seal below one quarter health.":"Break its ward to open the next road."):"Weaken your opponent before throwing an orb.",menu,"Battle")
}
