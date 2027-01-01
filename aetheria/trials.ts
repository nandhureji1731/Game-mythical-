import {type Save,region,lead,has,set} from "./save"
import {species,sites,elements} from "./atlas"
import {button as b,panel,row,grid,film} from "./ui"
import {chord,tone} from "./audio"
const names=["House of mirrors","Weight of water","The star path","Bells across the pass","Counterweights","Twin footprints","The broken prism","Sluice keeper","The revolving archive","Three voices"]
const themes=["Sun Leaf Fish Moon","Fern Feather Root Rain","Pearl Shell Boat Tide","Fire Earth Wind Wave","Low Reed High Echo","Sea Well Gate Mill","Sail Stone Star Shield","Owl Horn Scale Eye","Key Seal Ring Lock","Seed Name Light Map"]
export function west(s:Save){
 const i=s.index%10,j=region(s)
 return ["Aim the mirrors in order. North is zero, east one, south two, west three.",
 "Each jar can pour only until it empties or the next jar fills.",
 "Cross the chamber from the south-west corner. The star must be visited before the door.",
 "Repeat the four sounds. The marks give their pitches.",
 "The two pans must balance. Each stone may be used once.",
 "Separate the two travellers to stand on both plates. Change one traveller at a time.",
 "Each ray switches two neighbouring lamps. A dark circle is off.",
 "Reach exactly the marked waterline. Excess spills back to zero.",
 "Rotate the outer ring first. Its motion drags the middle ring.",
 "Arrange the three voices by their marks, reading left to right."][i]+" · "+sites[j][0]+" inscription"
}
const seq=(s:Save)=>[0,1,2,3].map(k=>(s.index+(region(s)+1)*k*k+2*k)%4)
export function east(s:Save){
 const r=region(s),digits=seq(s),labels=themes[s.index%10].split(" ")
 return ["Bearings · "+digits.slice(0,3).join(" / "),
 "Leave "+[4,1,6,3,2][r]+" in the large jar.",
 "Star at "+(r%3+1)+", 2. Exit at 4, 1. Coordinates count from the top left.",
 "Song · "+digits.map(i=>labels[i]).join(" · "),
 "Balance against "+(10+r)+" grams.",
 "Plate positions · "+(1+r%3)+" and "+(5+r%2),
 "Receiver · "+lampGoal(r).map(x=>x?"●":"○").join(" "),
 "Waterline · "+(13+2*r),
 "Bearings from outside · "+[r%4,(r+2)%4,3].join(" / "),
 "Order · "+[labels[(r+2)%4],labels[(r+1)%4],labels[r%4]].join(" · ")][s.index%10]
}
function lampGoal(r:number){
 const a=[0,0,0,0,0]
 for(const i of [[0,2],[1,3],[0,1,2],[0,1,3],[0,1,2,3]][r]){a[i]^=1;a[i+1]^=1}
 return a
}
export function puzzle(s:Save,win:()=>void,close:()=>void){
 const n=s.index%10,r=region(s),labels=themes[n].split(" "),digits=seq(s),needed=(s.index*7+1)%12
 let hint=false
 function start(){
 let a=n===1?[8,0,0]:n===2?[0,3,0]:n===5?[0,0]:n===6?[0,0,0,0,0]:n===3||n===9?[]:[0,0,0],error=""
 const solved=()=>{set(s,"trial");chord();film("The seal turns",names[n],"A guardian steps out of the light. Return to the northern gate.",win)}
 function display(){
 let view="",tip="",options:string[]=[]
 function act(label:string,fn:()=>boolean){options.push(b(label,()=>{tone(356);if(fn())solved();else display()}))}
 if(n===0||n===8){
 const goal=n===0?digits.slice(0,3):[r%4,(r+2)%4,3]
 view=a.map(v=>"↑→↓←"[v]).join("　")
 tip="A full turn takes four clicks. Work from left to right."
 for(let i=0;i<3;i++)act(["Outer","Middle","Inner"][i],()=>{a[i]=(a[i]+1)%4;if(n===8&&i===0)a[1]=(a[1]+1)%4;return a.every((v,j)=>v===goal[j])})
 }else if(n===1){
 const capacity=[8,5,3];view=a.map((v,k)=>v+"/"+capacity[k]).join("　");tip="Fill the five from the eight. Pour five into three. Empty three back into eight. Repeat to measure smaller amounts."
 for(const x of [0,1,2])for(const y of [0,1,2])if(x!==y)act(capacity[x]+" → "+capacity[y],()=>{
 const q=Math.min(a[x],capacity[y]-a[y]);a[x]-=q;a[y]+=q;return a[0]===[4,1,6,3,2][r]})
 }else if(n===2){
 const star=r%3+4
 view='<div class="board">'+Array.from({length:16},(_,i)=>'<i>'+(a[1]*4+a[0]===i?"◆":i===star?"✦":i===3?"Ω":i===9||i===11?"▨":"·")+'</i>').join("")+"</div>"
 tip="Go up the left edge. Walk across row two and move north at the right edge."
 ;["North","East","South","West"].forEach((m,i)=>act(m,()=>{
 const x=a[0]+[0,1,0,-1][i],y=a[1]+[-1,0,1,0][i],p=y*4+x
 if(x>=0&&x<4&&y>=0&&y<4&&p!==9&&p!==11){a[0]=x;a[1]=y;if(p===star)a[2]=1}
 return !!a[2]&&a[0]===3&&a[1]===0}))
 }else if(n===3||n===9){
 const expected=n===3?digits:[(r+2)%4,(r+1)%4,r%4]
 view=a.map(v=>labels[v]).join(" · ")||"◇　◇　◇"
 tip="Follow the second inscription. A mistake restarts the sequence."
 labels.forEach((m,i)=>act(m,()=>{tone(240+i*94,.7);if(expected[a.length]!==i){error="The sequence broke. Begin again.";a=[];return false}error="";a.push(i);return a.length===expected.length}))
 if(n===3)options.push(b("Listen",()=>expected.forEach((v,i)=>setTimeout(()=>tone(240+v*94,.62),i*445))))
 }else if(n===4){
 const weights=[2,3,5,7,9,11];view=String(weights.reduce((sum,v,i)=>sum+(a[i]?v:0),0))+" g"
 tip=["7 + 3","9 + 2","7 + 5","11 + 2","9 + 5"][r]
 weights.forEach((v,i)=>act((a[i]?"− ":"+ ")+v+" g",()=>{a[i]=a[i]?0:1;return weights.reduce((sum,v,k)=>sum+(a[k]?v:0),0)===10+r}))
 }else if(n===5){
 view="Arjun　"+a[0]+"　✦　"+a[1]+"　Ally"
 tip="Move each to its own plate. Seven steps wrap back to zero."
 for(let i=0;i<2;i++)act(i?"Send ally":"Walk",()=>{a[i]=(a[i]+1)%7;return a[0]===1+r%3&&a[1]===5+r%2})
 }else if(n===6){
 view=a.map(x=>x?"●":"○").join("　");tip="If the first lamp is wrong, switch the first pair. Continue from left to right."
 for(let j=0;j<4;j++)act("Pair "+(j+1),()=>{a[j]^=1;a[j+1]^=1;return a.every((v,k)=>v===lampGoal(r)[k])})
 }else{
 view=a[0]+" / "+(13+2*r);tip="Use one five, then fill the remainder with twos."
 for(const amount of [2,5,7])act("+"+amount,()=>{a[0]+=amount;if(a[0]>13+2*r)a[0]=0;return a[0]===13+2*r})
 }
 panel(names[n],'<p>'+west(s)+'</p><p class="gold">'+east(s)+'</p><h3>'+view+'</h3>'+grid(options)+
 row(b("Reset",start),b("Hint",()=>{hint=true;display()}),b(elements[needed]+" shortcut",solved,species[lead(s).id].element!==needed))+'<p>'+error+" "+(hint?tip:"")+"</p>",close,"Northern gate")
 }
 display()
 }
 start()
}




