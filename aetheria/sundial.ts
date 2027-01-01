import {chapter,crossings,planes,planeOf,portals,regions,species} from "./atlas"
import {type Field} from "./world"
import {heal,lead,team,train,region} from "./save"
import {battle} from "./battle"
import {button as b,panel,row,grid,message,film} from "./ui"
import {trackCrossing} from "./trailmap"

const legends=[
 ["The last ferry","A boatman carved the course of a lost river into the teak ribs of his boat.","The river is older than the palms. Guide its water into the empty channel."],
 ["A song in the ice","A caravan left bells at the edge of a glacier. Each thaw silences one more bell.","Answer the bells before the pass closes."],
 ["The living crossing","A keeper trained three young roots over the gorge. One dry season split the middle span.","Bind the roots in the order the river remembers."],
 ["The signal watch","The last lookout hid the port chart before the fort fell silent.","Relight the coastal lamps and signal the harbour."],
 ["A map made of stars","The stonemason turned the sky into a book of carved pillars.","Read the missing page in the reflection of the stars."]
]
export function nearby(f:Field){
 return portals.findIndex(([x,z],i)=>planeOf(500+i)===f.s.sundial.plane&&Math.hypot(f.pos.x-x,f.pos.z-z)<3.25&&
 Math.abs(f.pos.y-f.floor(x,z))<2.5)
}
export function dial(f:Field,persist:()=>void,play:()=>void,back:()=>void){
 const s=f.s,d=s.sundial,r=region(s),base=s.index*5,[title,lore,task]=legends[r]
 const cleared=(i:number)=>d.cleared.includes(base+i)
 const seals=()=>regions.map((_,i)=>d.cleared.some(n=>Math.floor(n/50)===i&&n%5===4)).filter(Boolean).length
 function shift(p:number,route=-1){
 if(d.plane!==p){
 const pos=f.pos.clone(),angle=f.yaw
 f.unmount();d.plane=p;f.build()
 f.pos.set(pos.x,Math.max(-1.38,f.floor(pos.x,pos.z)),pos.z);f.yaw=angle
 f.cameraCut=true;persist()
 }
 if(route>=0)trackCrossing(f,route)
 play();message(planes[p]+(route<0?"":" · "+crossings[route]+" marked"))
 }
 function menu(){
 panel("The Sundial Passage","<p>"+chapter(s.index)[0]+" · "+planes[d.plane]+" · "+d.cleared.length+"/250 inscriptions</p><p>"+lore+"</p>"+
 row(...planes.map((name,i)=>b(name,()=>shift(i),i===d.plane)))+
 grid(crossings.map((name,i)=>{
 const id=500+base+i
 return b((cleared(i)?"✓ ":"")+(i+20)+" · "+name+"<br><small>"+planes[planeOf(id)]+" · "+species[id].name+"</small>",()=>shift(planeOf(id),i))
 }))+"<p>Choose a site to change era and track it. Walk close, then use the inscription. Solve the first four to open the Star altar. Press Battle near a creature to capture it.</p>"+
 row(b("Grand Championship",cup),b("Beyond the strait",shore,d.cup<3)),back,regions[r].name+" · "+title)
 }
 function inscription(i:number){
 if(i<0||i>4||planeOf(500+i)!==d.plane)return menu()
 const name=crossings[i],id=500+base+i
 if(cleared(i)){message("Inscription recovered · use Battle near "+species[id].name);play();return}
 if(i===4&&![0,1,2,3].every(cleared)){
 panel("The sealed altar","<p>Find the four earlier inscriptions of this chapter. Missing sites include "+crossings.slice(0,4).filter((_,k)=>!cleared(k)).join(", ")+".</p>",menu);return
 }
 const grant=()=>{
 if(!cleared(i)){d.cleared.push(base+i);s.crystals+=2;s.orbs[i===4?6:2]++;train(lead(s),35)}
 persist()
 film(name,i===4?"Star seal · "+seals()+" / 5 regions":"An inscription returns",i===4?"The sky parts. A guardian walks under the returning stars. You gained a Celestial orb.":i===2?"Two young roots twist over the water. Back in the Present, the river now has a second crossing west of the pier.":"The sundial holds this memory. You gained a Golden orb and two crystals. Find "+species[id].name+" nearby.",play)
 }
 const n=s.index+3*i
 if(i===0){
 const choices=["Harvest","Flood","Frost","Drought"]
 const answer=[1,2,1,3,0][r]
 panel(name,"<p>"+lore+"</p><p>"+["A high waterline cuts the mast.","Ice seals the bronze bells.","The gorge filled overnight.","The harbour floor turned to dust.","The granary pillars show full baskets."][r]+" Which event led the keeper here?</p>"+grid(choices.map((c,k)=>b(c,()=>k===answer?grant():message("Read the evidence again.")))),play,title)
 }else if(i===1){
 let a=0,bearing=0
 const x=1+n%3,y=(n+2)%4
 const draw=()=>panel(name,"<p>"+task+"</p><p>Turn the outer wheel to move both rings. Turn the inner wheel alone. Align both with the carving.</p><h3>"+["↑","→","↓","←"][x]+"　"+["↑","→","↓","←"][y]+"</h3>"+
 row(b("Outer · "+"↑→↓←"[a],()=>{a=(a+1)%4;bearing=(bearing+1)%4;check()}),b("Inner · "+"↑→↓←"[bearing],()=>{bearing=(bearing+1)%4;check()})),play,title)
 function check(){if(a===x&&bearing===y)grant();else draw()}draw()
 }else if(i===2){
 let amount=0
 const goal=5+n%7
 function draw(){panel(name,"<p>Balance the amber vessel at "+goal+" measures. A large ladle adds three and a small one removes two. Keep the vessel between 0 and 14.</p><h3>"+amount+" / 14</h3>"+
 row(b("Add 3",()=>pour(3),amount>11),b("Remove 2",()=>pour(-2),amount<2)),play,title)}
 function pour(v:number){amount+=v;if(amount===goal)grant();else draw()}draw()
 }else if(i===3){
 const pattern=[7,14,12,3],mask=1+n%15
 let lit=0
 pattern.forEach((v,k)=>{if(mask&(1<<k))lit^=v})
 function draw(){panel(name,"<p>Darken the reflection. Each mirror flips the lanterns marked below it.</p>"+
 row(...pattern.map((v,k)=>b((lit&(1<<k)?"☀ Lit":"○ Dark")+"<br><small>"+["123","234","34","12"][k]+"</small>",()=>{lit^=v;if(!lit)grant();else draw()}))),play,title)}
 draw()
 }else{
 const order=[0,1,2,3].map(k=>(k*(n%2?1:3)+n)%4)
 let cursor=0
 function draw(){
 panel(name,"<p>Trace the opposite of the stars shown below, starting on the left.</p><h3>"+order.map((v,k)=>k<cursor?"✓":"↑→↓←"[v]).join("　")+"</h3>"+
 row(...["North","East","South","West"].map((v,k)=>b(v,()=>{cursor=k===(order[cursor]+2)%4?cursor+1:0;if(cursor===4)grant();else draw()}))),play,"The last page")
 }
 draw()
 }
 }
 function cup(){
 const round=d.cup,eligible=s.journey.champions.length===5&&seals()===5
 const names=["Tara of the eastern road","The Collector","The last navigator"]
 if(round>=3){shore();return}
 panel("Grand Championship","<p>Regional titles "+s.journey.champions.length+"/5 · Regions with a Star seal "+seals()+"/5</p><p>Win each regional final and solve one Star altar per region. Wins carry between attempts. Your party can rest between matches.</p>"+
 b("Round "+(round+1)+" · "+names[round],()=>{
 f.unmount()
 battle(s,[584,669,749][round],false,v=>f.change(v),persist,won=>{
 if(!team(s).some(k=>s.pets[k].hp>0))heal(s)
 if(won){d.cup++;s.orbs[6]++;s.coins+=200}
 f.refresh();persist()
 if(won&&d.cup===3)film("Champion of the five roads","The strait opens","Tara sets down her badge. On the reverse is a harbour that appears on none of your maps.",shore)
 else cup()
 },{title:names[round],power:65+round*9})
 },!eligible),menu,"Three rounds · "+round+" won")
 }
 function shore(){
 panel("Across the strait","<p>The wind carries petals from an unknown coast. Use the compass recovered from the five realms to guide the ferry through three currents.</p>"+
 b(d.shore?"Revisit the overseas harbour":"Board the ferry",()=>d.shore?land():voyage(0)),menu,"Voyage to Hanamori")
 }
 function land(){f.enterRoom(false,-3);play()}
 function voyage(k:number){
 if(k===3){
 if(!d.shore){s.coins+=500;s.orbs[6]+=3;d.shore=true;persist()}
 film("Hanamori","First landing","The lanterns on the far shore spell Arjun’s name. Behind them a child holds a second copy of his grandfather’s atlas. A new journey begins.",land,"Step ashore")
 return
 }
 const target=[1,3,0][k]
 panel("Crossing "+(k+1)+" / 3","<p>"+["A current pulls west. Counter the drift.","A reef lies to starboard as you face north. Steer away.","The harbour lies beneath the pole star."][k]+"</p>"+
 grid(["North","East","South","West"].map((v,i)=>b(v,()=>{if(i===target)voyage(k+1);else{message("Swept back to the pier");voyage(0)}}))),menu)
 }
 return {menu,inscription}
}
