import {button as b,panel,row,message} from "./ui"
import {journeys,slot,valid,type Save,region} from "./save"
import {regions,chapter} from "./atlas"

function summary(s:Save){
 return regions[region(s)].name+" · "+chapter(s.index)[0]+"<br>"+s.pets.length+" companions · "+s.done.length+" chapters cleared"
}
export function download(s:Save,n=slot){
 const url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:"application/json"}))
 const a=document.createElement("a");a.href=url;a.download="Aetheria-slot-"+n+".json"
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
export function slots(exit:()=>void,choose:(n:number,imported?:Save)=>void){
 function read(n:number){
  const input=document.createElement("input")
  input.type="file";input.accept=".json,application/json"
  input.onchange=async()=>{
   const file=input.files?.[0];if(!file)return
   try{
    if(file.size>16*1024*1024)throw Error()
    const value=JSON.parse(await file.text())
    if(!valid(value))throw Error()
    panel("Import into slot "+n+"?","<p>"+summary(value)+"</p><p>"+(journeys[n-1]?"The current journey in this slot will be replaced.":"This slot is empty.")+"</p>"+
      b("Confirm import",()=>choose(n,value)),()=>slots(exit,choose))
   }catch{message("Choose a valid Aetheria save JSON file up to 16 MB.")}
  }
  input.click()
 }
 panel("Your journeys",journeys.map((s,i)=>{
  const n=i+1
  return '<div class="save-entry"><small>Slot 0'+n+(n===slot?" · Selected":"")+"</small><p>"+(s?summary(s):"Empty slot")+"</p>"+
   row(b(s?"Select journey":"Select empty slot",()=>choose(n)),s?b("Export",()=>download(s,n)):"",b("Import",()=>read(n)))+"</div>"
 }).join("")+"<p>Progress stays in this browser. Export a file to carry it to another device or website.</p>",exit)
}
