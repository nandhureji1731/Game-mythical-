import {type Field,sites} from "./world"
import {crossings,portals,planes,planeOf,habitats,outposts,species} from "./atlas"
import {ground,points} from "./terrain"
import {has} from "./save"
import {button as b} from "./ui"

const pins=new WeakMap<Field["root"],number>()
const locations=()=>[...points,[2,46],[34,-23],...outposts,[40,4],[46,5],...portals]
const names=(f:Field)=>[...sites,species[300+f.s.index].name,"Storm beacon",...habitats,"Eastern pier","Sunken cargo",...crossings]
const percent=(x:number,z:number)=>'style="left:'+((x+45)/110*100)+'%;top:'+((z+72)/128*100)+'%"'
export function trackCrossing(f:Field,j:number){pins.set(f.root,19+j)}
export function bearing(f:Field){
 const i=pins.get(f.root)
 if(i===undefined)return ""
 const [x,z]=locations()[i],dx=x-f.pos.x,dz=z-f.pos.z
 const angle=Math.atan2(dx,-dz)+f.yaw
 const dist=Math.round(Math.hypot(dx,dz))
 const arrow=["↑","↗","→","↘","↓","↙","←","↖"][(Math.round(angle*4/Math.PI)%8+8)%8]
 const range=i>=19&&planeOf(i-19+500)!==f.s.sundial.plane?"Sundial → "+planes[planeOf(i-19+500)]:dist<=2?(i===18&&!f.diving?"Dive here":"Near"):arrow+" "+dist+" m"
 return '<div class="bearing">'+(i+1)+" · "+names(f)[i]+"　"+range+"</div>"
}
function survey(f:Field){
 const path:string[]=[]
 for(let i=0;i<110;i++)for(let j=0;j<128;j++){
  const x=i-45,z=j-72
  const height=ground(x,z,f.r)
  const band=height<f.tide-2.7?0:height<f.tide?1:height>2?2:height>1?3:height>.26?4:height<-.12?5:6
  path[band]=(path[band]||"")+"M"+i+" "+j+"h1v1h-1Z"
 }
 const bridge=f.s.sundial.cleared.includes(f.s.index*5+2)?'<path stroke="#f2cb83" stroke-width="1" d="M60 78H78"/>':""
 const fills=["#0c3447","#1a6070","#8c7457","#807e5b","#526c48","#65764e","#59704b"]
 return '<svg viewBox="0 0 110 128" preserveAspectRatio="none" aria-hidden="true">'+path.map((p,i)=>'<path shape-rendering="crispEdges" fill="'+fills[i]+'" d="'+p+'"/>').join("")+
 '<path fill="none" stroke="#ead29b" stroke-width=".65" opacity=".83" d="M45 125Q48 96 45 91T45 36L38 30 16 18 16 6M45 88H36M45 56H80M83 76H87"/><path stroke="#fff" opacity=".12" stroke-width=".25" d="M0 26H110M0 52H110M0 78H110M27 0V128M55 0V128M82 0V128"/>'+bridge+'</svg>'
}
export function trailMap(f:Field,resume:()=>void){
 const list=names(f),selected=pins.get(f.root)
 const choose=(i:number)=>{if(i===selected)pins.delete(f.root);else pins.set(f.root,i);resume()}
 const dots=locations().map(([x,z],i)=>'<i class="'+(i===selected?"tracked":i>=12?"shore":"")+'" '+percent(x,z)+'>'+(i+1)+'</i>').join("")
 const labels=list.map((n,i)=>{
 const detail=i>=19?" · "+planes[planeOf(500+i-19)]+(f.s.sundial.cleared.includes(5*f.s.index+i-19)?" ✓":""):i===13?(f.wet?" · active":" · waiting"):i===18&&has(f.s,"pearlCache")?" ✓":has(f.s,"visit"+i)?" ✓":""
 return '<li>'+b((i===selected?"◆ ":"")+n+detail,()=>choose(i))+'</li>'
 }).join("")
 return '<p>Choose a destination to track it. Choose it again to clear.</p><div class="atlas"><div>'+survey(f)+dots+'<i class="you" '+percent(f.pos.x,f.pos.z)+'>◆</i></div><ol>'+labels+'</ol></div>'
}
