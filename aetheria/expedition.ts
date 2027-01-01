import {dial} from "./sundial"
import type {Field} from "./world"
import {battle} from "./battle"
import {region,lead,team,pet,recruit,maxHP,heal,has,set,train,petName} from "./save"
import {mountMode,species,regions,chapter} from "./atlas"
import {panel,row,grid,button as b,film,escapeText,message} from "./ui"
import {seasons} from "./tides"
const seals=["Reed","Peak","Torrent","Mirror","Thunder","Ember","Moon","Crown"]
const chambers=[
 "Above the western ridge, iron bells sound when a storm is near. Tara has marked the safest crossing.",
 "The marsh lights follow your footprints. Track them to the eastern pier before the current turns.",
 "A boat vanished at the old reef. Its cargo still shines beneath the surface.",
 "A wounded guardian guards the island. Bring its cargo back to the temple.",
 "A stolen bell rings in the Collector’s pack. His next challenge will decide who keeps it."
]
const stages=["The ferryman’s oath","Snow over the boundary","The forest that walked","Ashes in the harbour","A compass without north"]
const dialogue=[
 "Tara catches a chart torn loose from the ferry. The water is running inland. Do you rescue the stranded flock or chase the chart thief?",
 "On the pass, Tara holds a frozen feather. “The collector sealed the wind in these badges. Win them back before the thaw.”",
 "A trail of uprooted orchids leads to a locked gate. Someone has been moving the wild herds at night.",
 "The collector offers safe passage for one of your seals. Tara blocks the gangway. “If we surrender one, the tide will never turn.”",
 "Five currents meet under a stone arch. Destroy the collector’s anchor and the last champion can open the way beyond the strait."
]
export function expedition(field:Field,save:()=>void,play:()=>void,pause:()=>void,network:()=>void){
 const s=field.s,r=region(s),j=s.journey,c=field.climate
 const chapterId=s.index,local=chapterId%10
 const regionWins=()=>j.badges.filter(i=>Math.floor(i/8)===r).length
 function open(){
 panel("The Tide Atlas",'<p>'+seasons[c.season]+' · '+c.name+" · "+j.badges.length+"/40 badges · "+j.champions.length+"/5 championships</p>"+
 grid([b("Sundial · time travel",()=>dial(field,save,play,open).menu()),b("Rival story",story),b("Regional league",league),b("Eggs · "+j.eggs.length+"/3",nursery),b("Climate evolution",ascend),b("Island expedition",islands),b("Flight through time",flight),b("Linked journeys",network),
 b("Clock · "+(j.clock?"India":"Adventure"),()=>{j.clock=!j.clock;save();expedition(field,save,play,pause,network)()}),
 b("Wait one season",()=>{s.time+=360;save();play()},j.clock)])+
 "<p>Adventure cycles through four seasons in 24 minutes. India follows the calendar and time in IST. Both simulate regional weather.</p>",pause,regions[r].name+" · "+stages[r])
 }
 function trainer(title:string,id:number,power:number,onWin:()=>void){
 field.unmount()
 battle(s,id,false,d=>field.change(d),save,won=>{
 if(!team(s).some(i=>s.pets[i].hp>0))heal(s)
 else if(lead(s).hp<=0){
 const ids=team(s),i=ids.findIndex(n=>s.pets[n].hp>0)
 ;[ids[0],ids[i]]=[ids[i],ids[0]]
 }
 field.refresh();if(won)onWin();else play();save()
 },{title,power})
 }
 function story(){
 if(!j.path){
 panel(stages[0],"<p>"+dialogue[0]+"</p>"+row(...["Rescue the flock","Follow the thief"].map((label,i)=>b(label,()=>{
 j.path=i+1;if(i===0){s.food+=5;train(lead(s),25)}else s.orbs[2]+=2
 save();story()
 }))),open,"Tara · The first decision");return
 }
 const done=j.rivals.includes(chapterId),name=local%3===2?"The Collector":"Tara"
 panel(stages[r],"<p>"+(r?dialogue[r]:j.path===1?"The flock returns with a bronze ribbon. Tara points to its seal. “It belongs to the Collector.”":"The thief drops a pair of golden orbs. On the back of his chart you recognise Tara’s handwriting.")+"</p><p>"+chambers[local%5]+"</p><p>"+chapter(chapterId)[0]+" · "+(done?"Challenge cleared":"Break the rival’s ward for a crystal and a badge invitation.")+"</p>"+
 row(b("Challenge "+name,()=>trainer(name,r*60+(local*5+7*j.path)%50,3+chapterId,()=>{
 j.rivals.push(chapterId);s.crystals++;film("A mark on the atlas",name,j.path===1?"Your companions have learned to trust your lead. The league awaits.":"The Collector’s route leads to the league. Follow the seals.",league)
 }),done),b("League",league)),open,"Rival encounter")
 }
 function league(){
 const badges=regionWins()
 const elite=j.elite.filter(n=>Math.floor(n/2)===r).length
 panel(regions[r].name+" League","<p>Start with Rival story in each region. Clear badges in order as chapters open. Then win two elite matches and the regional final.</p>"+
 grid(seals.map((name,i)=>{
 const id=r*8+i,won=j.badges.includes(id)
 return b((won?"✓ ":"")+(i+1)+" · "+name,()=>trainer(name+" Keeper",r*60+20+((i*7+r)%30),4+r*10+i,()=>{
 j.badges.push(id);s.orbs[2]++;league()
 }),won||i!==badges||!j.rivals.some(n=>Math.floor(n/10)===r)||!(local>=i||s.done.includes(10*r+i)))
 }))+
 row(b("Elite · "+elite+"/2",()=>trainer(elite?"The Tide Warden":"The Wind Warden",r*60+52+elite,13+r*10+elite,()=>{
 j.elite.push(r*2+elite);league()
 }),badges<8||elite===2),
 b(j.champions.includes(r)?"Champion ✓":"Regional final",()=>trainer("Champion of "+regions[r].name,r*60+59,17+r*10,()=>{
 j.champions.push(r);s.orbs[6]++
 film("The seal of "+regions[r].name,"Champion",j.champions.length===5?"The five seals fit the compass. Its needle points across the ocean to a shore of falling blossoms. The global journey awaits.":"Tara gives you a Celestial orb. The next seal is waiting across the pass.",play)
 }),elite<2||j.champions.includes(r))),open,badges+"/8 regional seals")
 }
 function nursery(){
 const party=team(s)
 const parent=lead(s)
 panel("Trail nursery","<p>Pair your leader with a different party member. Each needs 10 bond. Spend two rations to carry an egg. Travel 180 metres per hatch. The hatchling inherits one parent's species and the other's trait.</p>"+
 grid(party.slice(1).map(i=>{
 const partner=s.pets[i]
 return b("Pair with "+escapeText(petName(partner)),()=>{
 const [a,bird]=Math.random()<.5?[parent,partner]:[partner,parent]
 const egg=pet(a.id);egg.trait=bird.trait
 egg.iridescent=Math.random()<((a.iridescent||bird.iridescent) ? .24 : .055)
 j.eggs.push(egg);s.food-=2;save();nursery()
 },parent.bond<10||partner.bond<10||s.food<2||j.eggs.length>=3)
 }))+row(b("Hatch · "+Math.min(180,Math.floor(j.distance))+" / 180 m",()=>{
 const egg=j.eggs.shift()!;recruit(s,egg);if(!s.seen.includes(egg.id))s.seen.push(egg.id)
 j.distance=j.eggs.length?j.distance-180:0;save()
 film(species[egg.id].name+" hatched",egg.trait,egg.iridescent?"An iridescent companion!":"Your first steps together begin today.",play)
 },!j.eggs.length||j.distance<180)),open,j.eggs.length+" eggs · "+s.food+" rations")
 }
 function ascend(){
 const p=lead(s),i=team(s)[0],season=species[p.id].element%4
 const won=j.ascended.includes(i)
 panel("Seasonal awakening","<p>"+escapeText(petName(p))+" · "+seasons[season]+" required · Current season "+seasons[c.season]+"</p><p>Reach form three and 60 bond, then spend four crystals to unlock a luminous crest and a stronger ultimate. Change your leader in Party.</p>"+
 b(won?"Awakened":"Awaken",()=>{j.ascended.push(i);s.crystals-=4;p.iridescent=true;p.hp=maxHP(p);field.unmount();field.refresh();save();play()},won||p.form!==2||p.bond<60||s.crystals<4||c.season!==season),open)
 }
 function flight(){
 const eligible=mountMode(lead(s).id)==="Flight"&&lead(s).hp>0
 panel("The floating mountains","<p>Lead with a healthy flying creature. Steer with arrows or the stick. Up climbs, down descends. Match the next ring’s realm before you cross it.</p><p>Press E / Use to cycle through Past (one crystal), Present (two) and Echo realm (three). Space / Jump boosts forward. A missed ring restarts the course.</p>"+
 b(eligible?"Take flight":"Choose a flying leader in Party",()=>{field.enterRoom(false,-1);play()},!eligible),open,has(s,"skyCourse")?"Route charted":"First clear · Celestial orb and 55 XP")
 }
 function islands(){
 panel("Beyond the Horizon","<p>Walk east to the pier at marker 18. Step into deep water and choose Sail. At marker 19, Dive, approach the glowing chest and press Use. Surface before your air runs out. Find marker 17 beyond the strait.</p><p>Recover the cargo and clear this chapter’s temple vault to reveal a legendary guardian. Defeating it here grants an Ancient orb.</p>"+
 row(b("Cargo "+(has(s,"pearlCache")?"✓":"missing"),play),b("Relic guardian",()=>trainer("Guardian of the strait",r*60+52+local%5,8+chapterId,()=>{
 j.relics.push(chapterId);s.orbs[5]++;film("The tide recedes","Relic recovered","The island guardian returns an Ancient orb.",play)
 }),!has(s,"pearlCache")||!has(s,"vault")||j.relics.includes(chapterId))),open,j.relics.length+" / 50 relics")
 }
 return (rival=false)=>rival?story():open()
}
