import {species,regions,villagers,mountMode} from "./atlas"
import {type Save,lead,level,region,has,set,petName,train} from "./save"
import {panel,grid,row,button as b,escapeText,message,film} from "./ui"
import type {Field} from "./world"

const tasks=["Win two creature battles","Catch two fish","Defeat three prowlers","Capture an Aetherling"]
const counts=[2,2,3,1]
const today=()=>Math.floor(Date.now()/86400000)
function calendar(s:Save){
 const l=s.living,day=today()
 if(day>l.day){l.day=day;l.goal=day%4;l.progress=0}
 return l
}
export function record(s:Save,task:number){
 const l=calendar(s)
 if(task===1){l.fish++;if(l.fish%3===0)l.pearls++}
 if(task===2){l.hunts++;if(l.hunts%2===0)l.ore++}
 if(task===l.goal)l.progress=Math.min(counts[task],l.progress+1)
}
export const titles=["Wayfarer","Beast keeper","Angler","Trail guard","Vault seeker","Storm caller","Archivist"]
export function life(field:Field,persist:()=>void,back:()=>void,play:()=>void){
 const s=field.s,l=calendar(s)
 function profile(){
 const known=new Set(s.pets.map(p=>p.id)).size
 const earned=[true,known>=10,l.fish>=5,l.hunts>=10,l.vaults>=1,s.pets.some(p=>species[p.id].rank>=4),s.done.length>=50]
 const goals=["","10 species","5 fish","10 prowlers","1 vault","1 legendary or mythical","50 chapters"]
 panel("Arjun · "+titles[l.title],'<p>Level '+level(s)+' · '+s.done.length+'/50 chapters · '+known+'/500 species · '+s.won+' victories</p><p>'+l.fish+' fish · '+l.hunts+' hunts · '+l.vaults+' vaults · '+Math.floor(s.time/60)+' min</p>'+
 grid(titles.map((name,i)=>b((earned[i]?"✦ ":"")+name+(earned[i]?"":" · "+goals[i]),()=>{l.title=i;persist();profile()},!earned[i])))+
 row(b("Outfit",outfit),b("Daily chest",daily),b("Workshop",craft),b("Trail guide",tips)),back,"Profile · select an earned title")
 }
 function daily(){
 calendar(s)
 function collect(bonus:boolean){
  if(l.day!==today()){daily();return}
  if(bonus){l.bounty=l.day;s.orbs[5]++;s.crystals+=3}
  else{l.claimed=l.day;s.coins+=25;s.orbs[0]+=3}
  persist();daily()
 }
 panel("Daily chest","<p>25 coins and three Bronze orbs</p>"+b(l.claimed===l.day?"Collected":"Open chest",()=>collect(false),l.claimed===l.day)+
 "<h3>"+tasks[l.goal]+"</h3><p>"+l.progress+" / "+counts[l.goal]+" · Three crystals and an Ancient orb</p>"+
 b(l.bounty===l.day?"Claimed":"Claim reward",()=>collect(true),l.bounty===l.day||l.progress<counts[l.goal]),profile,"Refreshes at midnight UTC · local journey")
 }
 function outfit(){
 const fields=["hair","coat","armour","accessory"] as const
 const values=[["Swept","Topknot","Braids","Silver"],["Jade","Indigo","Saffron","Wine"],["Bronze","Steel","Obsidian","Copper"],["Ember scarf","Blue mantle","Forest mantle","Ivory scarf"]]
 panel("Travel wardrobe",grid(fields.map((k,i)=>b(k.toUpperCase()+" · "+values[i][l[k]]+" →",()=>{
 l[k]=(l[k]+1)%4;field.dress();persist();outfit()
 })))+"<p>Tap to cycle each style. Clothing and armour colours are cosmetic.</p>"+b("Wear and return",play),profile)
 }
 function craft(){
 const recipe=(text:string,o:number,p:number,fn:()=>void)=>b(text+"<br><small>"+o+" ore · "+p+" pearls</small>",()=>{
 l.ore-=o;l.pearls-=p;fn();persist();craft()
 },l.ore<o||l.pearls<p)
 panel("River workshop","<p>Every second defeated prowler drops ore. Every third fish carries a pearl. The vault contains both.</p>"+
 grid([recipe("Two Golden orbs",2,0,()=>s.orbs[2]+=2),recipe("Three potions",0,1,()=>s.potions+=3),recipe("Ancient orb",1,1,()=>s.orbs[5]++),recipe("Celestial orb",5,4,()=>s.orbs[6]++)]),profile,l.ore+" ore · "+l.pearls+" pearls")
 }
 function tips(){
 panel("Beyond the old road","<p>Ride with V or Mount. Your leader "+escapeText(petName(lead(s)))+" grants "+mountMode(lead(s).id)+". Fly over trees or swim quickly across the eastern channel. Dismount to interact.</p><p>Track "+species[300+s.index].name+" on the southern trail near the orange beacon. Find the temple in the western cave, and visit the sanctuary to watch your collection roam.</p><p>During "+regions[region(s)].weather+", a legendary appears on the far bank by the blue beacon. Check the map. Wild victories here do not open the chapter gate.</p>",profile)
 }
 function talk(){
 const name=villagers[s.index%10]
 const need=2+s.index%3
 panel(name+" of "+regions[region(s)].towns[Math.floor(s.index%10/2)],"<p>“The river carries pieces of the old temple. Bring me "+need+" pearls and I’ll teach your leader the song of the ford.”</p>"+
 row(b("Ask about the ford",()=>film("Beyond the water",name,"Follow the bridge east. When the weather changes, look north along the far bank for a luminous seal.",talk)),
 b(has(s,"ford")?"Song learned":has(s,"errand")?"Give pearls · "+l.pearls+"/"+need:"Accept request",()=>{
 if(!has(s,"errand")){set(s,"errand");persist();talk();return}
 l.pearls-=need;set(s,"ford");train(lead(s),100);s.coins+=90;persist();play();message("Song learned · 100 companion XP and 90 coins")
 },has(s,"ford")||has(s,"errand")&&l.pearls<need)),back,"Village request")
 }
 return {profile,talk,craft}
}
