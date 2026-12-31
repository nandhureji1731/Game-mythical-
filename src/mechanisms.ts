import {btn,panel} from "./menu";
import {tone} from "./audio";
type Lock={
 name:string; clue:string; rule:string; labels:string[]; initial:number[];
 goal:number[]; moves:string[]; change:(state:number[],i:number)=>number[];
 solution:number[]; display:(state:number[])=>string;
}
const meter=(labels:string[],s:number[],goal:number[],format=(v:number)=>String(v))=>
 '<div class="meters">'+labels.map((label,i)=>'<div class="'+(s[i]===goal[i]?'matched':'')+'">'+label+'<b>'+format(s[i])+'</b></div>').join('')+'</div>';
const sequence=(initial:number[],change:Lock["change"],moves:number[])=>moves.reduce((s,i)=>change(s,i),initial);
function dial(name:string,labels:string[],mod:number,wiring:number[][],solution:number[]):Lock {
 const initial=labels.map(()=>0);
 const change=(s:number[],i:number)=>s.map((v,k)=>wiring[i].includes(k)?(v+1)%mod:v);
 const goal=sequence(initial,change,solution);
 const fmt=(v:number)=>mod===2?["○","●"][v]:["↑","→","↓","←"][v];
 return {name,labels,initial,goal,solution,change,
 rule:mod===2?"Each lever flips every lamp named on it. Match the rubbing.":"Each crank turns the named needles one quarter clockwise. Match the rubbing.",
 clue:labels.map((l,i)=>l+" "+fmt(goal[i])).join("　"),
 moves:wiring.map(row=>row.map(i=>labels[i]).join(" + ")),
 display:s=>meter(labels,s,goal,fmt)};
}
function order(name:string,labels:string[],clue:string,goal:number[]):Lock{
 const initial=labels.map((_,i)=>i);
 const change=(s:number[],i:number)=>{const a=s.slice();[a[i],a[i+1]]=[a[i+1],a[i]];return a};
 const solution:number[]=[];let cursor=initial;
 goal.forEach((v,k)=>{for(let j=cursor.indexOf(v)-1;j>=k;j--){solution.push(j);cursor=change(cursor,j)}})
 return {name,labels,clue,goal,initial,solution,change,
 rule:"Swap neighbours until the row fits every clue. Read from left to right.",
 moves:labels.slice(1).map((_,i)=>"Swap "+(i+1)+" ↔ "+(i+2)),
 display:s=>'<div class="meters">'+s.map((v,i)=>'<div>'+(i+1)+'<b>'+labels[v]+'</b></div>').join('')+'</div>'};
}
function vessels(name:string,labels:string[],caps:number[],solution:number[]):Lock{
 const initial=[caps[0],0,0];
 const pairs=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
 const change=(s:number[],i:number)=>{
   const [from,to]=pairs[i],amount=Math.min(s[from],caps[to]-s[to]),r=s.slice();
   r[from]-=amount;r[to]+=amount;return r;
 };
 const goal=sequence(initial,change,solution);
 return {name,labels,initial,solution,goal,change,
 rule:"Pour until the source empties or the receiver fills. The second number on each jar is its capacity.",
 clue:"Leave "+labels.map((l,i)=>goal[i]+" in "+l).join(", ")+".",
 moves:pairs.map(([i,j])=>labels[i]+" → "+labels[j]),
 display:s=>'<div class="meters">'+labels.map((v,i)=>'<div style="background:linear-gradient(to top,#23605c '+100*s[i]/caps[i]+'%,#0b2325 0)">'+v+'<b>'+s[i]+' / '+caps[i]+'</b></div>').join('')+'</div>'};
}
function navigate(name:string,rows:string[],route:string):Lock{
 const moves=["North","East","South","West"],w=rows[0].length,board=rows.join("");
 const initial=[board.indexOf("S"),0],goal=[board.indexOf("X"),3];
 const change=(s:number[],i:number)=>{
   const pos=s[0]+[-w,1,w,-1][i],tile=board[pos];
   if(!tile||tile==="#"||Math.abs(pos%w-s[0]%w)>1)return s;
   const next=s[1]+Number(tile===String(s[1]+1));
   if(tile==="X"&&next!==3)return s;
   return [pos,next]
 };
 return {name,labels:[],initial,goal,moves,change,solution:[...route].map(c=>"NESW".indexOf(c)),
 rule:"Move the glowing piece from S to X. The dark tiles are blocked. The next stone lights up when touched.",
 clue:"Wake 1, then 2, then 3 before entering X. You can revisit tiles.",
 display:s=>'<div class="maze" style="grid-template-columns:repeat('+w+',1fr)">'+[...board].map((v,i)=>'<span class="'+(i===s[0]?"here":v==="#"?"wall":+v<=s[1]?"lit":"")+'">'+(i===s[0]?"◆":v==="#"?"":v==="."?"·":v)+'</span>').join("")+'</div><b>'+s[1]+' / 3 lit</b>'};
}
const fan=[[0,1],[1,2],[2,3],[3,0,1]];
const cross=[[0,2,4],[1,3],[0,1,2],[2,3,4],[1,4]];
export const locks:Lock[][]=[
 [order("The spice ledger",["Pepper","Clove","Ginger","Cardamom"],"Ginger leads. Pepper is immediately after Cardamom. Clove is last.",[2,3,0,1]),
 dial("The gallery lamps",["Porch","Hall","Loft","Yard"],2,fan,[0,2,3])],
 [dial("The tangled roots",["Fern","Moss","Vine","Fig","Reed"],2,cross,[1,2,4]),
 navigate("The orchid path",["S.1#.",".#..2",".##..","X..3."],"EESEESSWWWW")],
 [navigate("Pilot through the shoals",["S#2..",".#.#.","1..#3","##.X."],"SSEENNEESSSW"),
 vessels("The ballast jars",["Bow","Hold","Stern"],[8,5,3],[0,3,4,3,0,3,4])],
 [vessels("Temper the kiln",["Clay","Water","Ash"],[10,7,3],[0,3,4,3,4]),
 dial("Wind vanes",["Earth","Air","Fire","Water"],4,fan,[0,0,1,3,3])],
 [order("The hanging chimes",["Tin","Glass","Stone","Bronze","Bone"],"Bone is central. Glass is last. Bronze sits immediately before Bone. Tin touches Glass.",[2,3,4,0,1]),
 dial("Split harmonics",["Bass","Hum","Bell","Reed","Echo"],4,cross,[0,1,1,3,4])],
 [vessels("Drain the mill",["Tank","Wheel","Ditch"],[12,7,5],[0,3,4,3,0,3,4]),
 navigate("Flood diversion",["S..#X","##1#.","2..#3",".###.","....."],"EESSWWSSEEEENNNN")],
 [dial("Semaphore towers",["West","Bay","Pier","East"],4,fan,[0,1,1,2,3,3]),
 order("The missing watch",["Pearl","Bow","Sail","Torch","Drum"],"Drum starts the watch. Torch is last. Sail stands immediately before Pearl. Bow stands immediately after Drum.",[4,1,2,0,3])],
 [navigate("The dream crossing",["S#..2",".#.#.","1..#.",".#.#3","X#..."],"SSEENNEESSSSWWNNWWSS"),
 order("Procession of masks",["Sun","Fish","Rain","Moon","Leaf"],"Leaf leads. Sun is between Rain and Fish, touching both. Moon immediately follows Fish.",[4,2,0,1,3])],
 [vessels("The mercury engine",["Core","Lens","Orbit"],[14,9,5],[0,3,4,3,0,3,4,3]),
 dial("The buried orrery",["Dawn","Noon","Dusk","Night","Star"],4,cross,[0,0,1,2,2,3,4])],
 [order("The archivist’s oath",["Fire","Key","Leaf","Low","Sun","Pearl"],"Sun comes first, Key last. Leaf follows Sun directly. Low lies between Fire and Pearl, touching both. Pearl touches Key.",[4,2,0,3,5,1]),
 dial("The last constellation",["House","Grove","Sea","Fort","Heart"],4,cross,[0,1,1,2,2,2,3,4,4])]
];

export function mechanism(lock:Lock,win:()=>void,leave:()=>void,requestHint:()=>void){
 let s=lock.initial,history:number[][]=[],hint=0;
 function draw(focus=0){
   const guidance=["", "Watch which parts change together. Undo is free.",
   "From Reset, begin with "+lock.moves[lock.solution[0]]+".",
   "From Reset · "+lock.solution.map(i=>lock.moves[i]).join(" → ")][hint];
   panel(lock.name,'<p>'+lock.rule+'</p><div class="rubbing">'+lock.clue+'</div>'+lock.display(s)+
   '<div class="row">'+lock.moves.map((v,i)=>btn(v,()=>{
     const next=lock.change(s,i);
     if(next.every((v,k)=>v===s[k])){tone(110);return}
     history.push(s);s=next;tone(290+i*57);
     if(s.every((v,k)=>v===lock.goal[k]))win();else draw(i)
   })).join("")+'</div><div class="row">'+btn("Undo",()=>{s=history.pop()||s;draw()})+
   btn("Reset",()=>{s=lock.initial;history=[];draw()})+
   btn("Hint "+hint+"/3",()=>{if(hint<3){hint++;requestHint()}draw()})+'</div><p>'+guidance+'</p>',leave,focus,"mechanism")
 }
 draw()
}

