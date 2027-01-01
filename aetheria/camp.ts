import {crossings,gateOf,planeOf,planes,habitats,mountMode,gifts,species,regions,elements,colors,orbs,prices,skills,weapons,ranks,villagers,quests,chapter} from "./atlas"
import {aspects,paths,region,team,lead,hpLimit,maxHP,petName,level,train,heal,has,set,type Save} from "./save"
import {button as b,panel,show,row,grid,film,escapeText,meter,message} from "./ui"
import {west,east} from "./trials"
import {chord} from "./audio"
import type { Field } from "./world"

export function camp(f:Field,close:()=>void,persist:()=>void){
 const s=f.s
 function owned(i:number){return team(s).includes(i)}
 function portrait(id:number){
 const a=species[id],hex="#"+colors[a.element].toString(16).padStart(6,"0")
 return '<span class="sigil" style="--gem:'+hex+'">'+["♜","∿","✧","◈","✴","♢","◉","☽","⬡","♛","✥","△"][a.shape]+'</span>'
 }
 function party(){
 const ids=team(s)
 panel("Regional party",'<p>Choose a companion to lead, train or exchange. Your other regional teams stay intact.</p>'+grid(ids.map((i,k)=>{
 const p=s.pets[i],a=species[p.id]
 return b(portrait(p.id)+(k===0?"✦ ":"")+escapeText(petName(p))+"　Lv "+p.level+meter(p.hp,maxHP(p))+"<small>"+elements[a.element]+" · "+p.hp+" HP</small>",()=>details(i))
 }))+row(b("Sanctuary · "+s.pets.length,()=>storage()),b("Field guide",()=>guide())),close,regions[f.r].name+"　·　"+ids.length+" / 6")
 }
 function storage(page=0){
 const list=s.pets.map((p,i)=>({p,i})).filter(e=>!owned(e.i))
 panel("Guardian Sanctuary",grid(list.slice(page*8,page*8+8).map(({p,i})=>b(portrait(p.id)+escapeText(petName(p))+" · Lv "+p.level,()=>details(i))))+
 row(b("Previous",()=>storage(page-1),page===0),b("Next",()=>storage(page+1),list.length<=(page+1)*8))+
 "<p>Roster changes affect this region only. A companion in multiple regional parties shares its training and health.</p>",party,"Collection · "+s.pets.length)
 }
 function change(fn:()=>void){fn();f.refresh();persist();party()}
 function select(slot:number){
 const ids=team(s)
 if(slot<0||slot>=ids.length)return
 ;[ids[0],ids[slot]]=[ids[slot],ids[0]]
 f.refresh();persist();message("Leading · "+petName(lead(s)))
 }
 function inspect(id:number,form:number,back:()=>void,variant=false,aspect=0){
  const a=species[id]
  f.inspect(id,form,variant,aspect)
  const exit=()=>{f.inspect();back()}
  show("inspect",'<article><small>'+regions[a.region].name+' · '+ranks[a.rank]+'</small><h2>'+a.name+'</h2><h3>'+a.form+' · '+elements[a.element]+'</h3><p>'+a.moves.join("<br>")+'</p><p>Habitat · '+chapter(a.region*10+a.habitat)[0]+'</p>'+b("Back",exit)+'</article>',exit)
 }
 function details(i:number){
 const p=s.pets[i],a=species[p.id],ids=team(s)
 const req=p.form===0?6:14,can=p.level>=req&&p.bond>=req*2&&s.crystals>=2
 const use=()=>ids.length<6?change(()=>ids.push(i)):panel("Exchange with",grid(ids.map((j,k)=>b(escapeText(petName(s.pets[j])),()=>change(()=>ids[k]=i)))),()=>details(i))
 const edit=(fn:()=>void)=>{fn();persist();details(i)}
 panel(escapeText(petName(p)),'<p>'+a.name+" · "+a.form+" · "+p.trait+(p.branch?" · "+paths[p.branch]:"")+(p.aspect?" · "+aspects[p.aspect]:p.iridescent?" · Iridescent":"")+" · "+elements[a.element]+" · "+ranks[a.rank]+"</p>"+
 '<p>Lv '+p.level+" · "+p.xp+" / 60 XP · "+p.hp+" / "+maxHP(p)+" HP · Bond "+p.bond+" · Form "+(p.form+1)+"</p><p>"+mountMode(p.id)+" · "+gifts[a.element]+" · "+a.moves.join("　·　")+"</p>"+
 row(b("Rest together",()=>edit(()=>{p.hp=maxHP(p);p.bond=Math.min(100,p.bond+2);s.time+=30}),p.hp>=maxHP(p)),b("Inspect",()=>inspect(p.id,p.form,()=>details(i),p.iridescent,p.aspect)),owned(i)?b("Lead",()=>{select(ids.indexOf(i));party()}):b("Add to party",use),
 owned(i)&&ids.length>1?b("Move to reserve",()=>change(()=>ids.splice(ids.indexOf(i),1))):"",
 b("Feed · "+s.food,()=>edit(()=>{s.food--;train(p,25);p.hp=maxHP(p)}),!s.food),
 b("Train · 12 coins",()=>edit(()=>{s.coins-=12;train(p,35)}),s.coins<12),
 b("Rename",()=>edit(()=>{const name=window.prompt("Companion name",petName(p));if(name!==null)p.nick=name.trim().slice(0,22)})))+
 (p.form<2?'<p>Evolution requires level '+req+", bond "+req*2+" and two crystals.</p>"+b("Evolve",()=>{
 p.form++;s.crystals-=2;p.hp=maxHP(p);persist();f.refresh();chord();f.inspect(p.id,p.form,p.iridescent,p.aspect)
 film(escapeText(petName(p)),"Evolution · Form "+(p.form+1),"Your crest unlocks a stronger field ability and a longer ward.",()=>{f.inspect();details(i)})},!can):"<p>Final transformation</p>")+
 (p.form===2&&!p.branch?"<p>Choose a permanent path at 50 bond for three crystals. Vanguard gains 24% attack. Protector reduces incoming damage by 24%.</p>"+row(...[1,2].map(k=>b(paths[k],()=>{if(confirm("Choose "+paths[k]+" permanently?"))edit(()=>{p.branch=k;s.crystals-=3;f.refresh()})},p.bond<50||s.crystals<3))):""),party,"Aetherling · "+regions[a.region].name)
 }
 function guide(page=0,r=f.r){
 const list=species.filter(a=>a.region===r).slice(page*10,page*10+10)
 panel("Field guide",row(b("Originals",()=>guide(0,r)),b("Islands",()=>guide(7,r)),b("Sundial",()=>guide(10,r)))+grid(list.map(a=>{
 const caught=s.pets.some(p=>p.id===a.id)
 return b(portrait(a.id)+(caught?"✓ ":"")+a.name+' <small>'+ranks[a.rank]+'</small>',()=>{
 panel(a.name,"<small>Gallery #"+String(a.id+1).padStart(3,"0")+"</small><br>"+b("View in 3D",()=>inspect(a.id,0,()=>guide(page,r)))+(a.id>=500?"<p>"+planes[planeOf(a.id)]+" · "+crossings[gateOf(a.id)]+" · Map "+(20+gateOf(a.id))+"</p>":a.id>=350?"<p>"+habitats[(a.id-350)%3]+" · Map "+(15+(a.id-350)%3)+"</p>":a.id>=300?"<p>New arrival · southern beacon, map marker 13.</p>":"")+"<p>"+ranks[a.rank]+" · "+elements[a.element]+" · "+a.form+"</p><p>Habitat · "+chapter(r*10+a.habitat)[0]+"</p><p>"+mountMode(a.id)+" · "+gifts[a.element]+"<br>"+a.moves.join(" · ")+"</p><p>"+(a.rank>=4?"Challenge the guardian beyond the trial. Weaken it to one quarter health to bind it.":(a.rank===3&&a.id<500?(a.id%2===0?"Look for it after dark. ":"Look in daylight or bad weather. "):"")+"Approach it and press C or Battle.")+"</p>",()=>guide(page,r),regions[r].name)
 })
 }))+row(b("◀",()=>guide(page-1,r),page===0),b("Page "+(page+1)+" / 15",()=>guide((page+1)%15,r)),b("▶",()=>guide(page+1,r),page===14),b("Change region",()=>guide(0,(r+1)%5))),close,regions[r].name+" · "+new Set(s.pets.map(p=>p.id)).size+" / 750 collected")
 }
 function shop(){
 function buy(label:string,cost:number,fn:()=>void){return b(label+" · "+cost,()=>{s.coins-=cost;fn();persist();shop()},s.coins<cost)}
 panel("Village market",grid(orbs.slice(0,6).map((o,i)=>buy(o+" orb",prices[i],()=>s.orbs[i]++)).concat([
 buy("Potion",9,()=>s.potions++),buy("Feed",6,()=>s.food++),buy("Crystal",22,()=>s.crystals++)]))+
 '<p>Emerald favours Nature. Shadow is stronger at night. Ancient favours difficult captures. The Celestial orb never fails.</p>'+
 row(b("Smithy",smith),b("Requests",requests),b("Rest at sanctuary",rest)),close,regions[f.r].towns[Math.floor((s.index%10)/2)]+" · "+s.coins+" coins")
 }
 function smith(){
 const craft=(name:string,cost:number,fn:()=>void,blocked=false)=>b(name+" · "+cost+" crystals",()=>{s.crystals-=cost;fn();persist();smith()},s.crystals<cost||blocked)
 panel("The forge",grid(weapons.map((name,i)=>s.weapons.includes(i)?b(name+(s.equipped===i?" ✓":""),()=>{s.equipped=i;persist();smith()}):craft(name,i*2,()=>s.weapons.push(i),i===4&&s.done.length<10)))+
 row(craft("Temper +"+(s.forge+1),3,()=>s.forge++,s.forge>=10),craft("Armour +"+(s.armor+1),3,()=>s.armor++,s.armor>=6),craft("Brew 3 potions",1,()=>s.potions+=3))+
 "<p>The Hridayamani blade unlocks after ten victories at the gates.</p>",shop,s.crystals+" crystals")
 }
 function bag(){
 panel("Satchel","<p>"+s.coins+" coins · "+s.crystals+" crystals · "+s.food+" rations</p>"+grid(orbs.map((o,i)=>'<span>'+o+"　"+s.orbs[i]+"</span>"))+
 row(b("Drink potion · "+s.potions,drink,!s.potions),b("Equip",()=>panel("Weapons",grid(s.weapons.map(i=>b(weapons[i],()=>{s.equipped=i;persist();bag()}))),bag)),b("Skills",talents))+
 "<p>"+weapons[s.equipped]+" · Forge "+s.forge+" · Armour "+s.armor+"</p>",close,"Arjun · Lv "+level(s))
 }
 function drink(){if(!s.potions)return;s.potions--;s.health=Math.min(hpLimit(s),s.health+(s.skills.includes(3)?65:38));persist();close()}
 function talents(){
 const points=level(s)-s.skills.length
 panel("Paths of mastery",grid(skills.map((name,i)=>b(name+(s.skills.includes(i)?" ✓":"")+"<br><small>"+["Sprint faster","Longer dodge","Stronger melee","Better potions","Reduce damage","Stronger allies"][i]+"</small>",()=>{s.skills.push(i);persist();talents()},s.skills.includes(i)||points<=0||i%2===1&&!s.skills.includes(i-1))))+
 "<p>Unlock each left skill before its partner.</p>",close,points+" skill points · "+s.xp+" XP")
 }
 function requests(){
 const i=s.index%10,r=regions[f.r]
 const request=(id:string,label:string,ready:boolean)=>{
 const key="quest"+id,done=has(s,key+"done"),active=has(s,key)
 return b((done?"✓ ":active?ready?"Claim · ":"Active · ":"Accept · ")+label,()=>{
 if(!active)set(s,key)
 else if(ready){s.coins+=55;s.xp+=60;s.crystals+=2;set(s,key+"done");chord()}
 persist();requests()
 },done||active&&!ready)
 }
 panel(villagers[i]+" of "+r.towns[Math.floor(i/2)],"<p>“We kept the road open for your grandfather. Will you do the same for us?”</p>"+
 grid([request("A",quests[i]+" in the western cave",has(s,"cave")),request("B",["Defeat a red-marked prowler","Catch a fish by the water","Recover a buried chest","Befriend a local wild creature","Repair the lens tower"][i%5],i%5===3?s.pets.some(p=>species[p.id].rank<4&&species[p.id].habitat===i&&p.id!==f.r*60&&species[p.id].region===f.r):has(s,["hunt","fish","chest","friend","lens"][i%5]))])+
 "<p>Each errand earns 55 coins, two crystals and 60 XP.</p>",close,r.name+" · "+chapter(s.index)[0])
 }
 function rest(){heal(s);persist();message("Rested · Health restored and Bronze orbs restocked");close()}
 function journal(){
 const i=s.index%10
 panel("Field journal","<p>"+chapter(s.index)[1]+"</p><p>"+(has(s,"west")?west(s):"Seek the western waystone.")+"</p><p>"+(has(s,"east")?east(s):"Seek the riverside waystone.")+"</p><p>"+
 ["A","B"].map((id,k)=>has(s,"quest"+id)?"<br>"+(has(s,"quest"+id+"done")?"✓ ":"")+(k?["Clear a prowler","Catch a fish","Open the chest","Befriend a local wild creature","Repair the lens"][i%5]:quests[i]):"").join("")+"</p><p>Q calls your companion. Nature, Water and Spirit companions can restore health. Water companions help you swim. Hold Space with a Wind ally to slow a fall. Earth or Metal extends protection. Fire deals heavy damage. Ice and Lightning stun enemies. Your ally may know a shortcut at the gate.</p>",close,chapter(s.index)[0])
 }
 return {party,storage,guide,shop,smith,bag,drink,talents,requests,rest,journal,select}
}
