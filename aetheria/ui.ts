export const ui=document.getElementById("overlay")!,notice=document.getElementById("notice")!
export let screen="boot",back=()=>{},reduced=false
let timer=0
export const escapeText=(v:string)=>v.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")
export function message(s=""){clearTimeout(timer);notice.textContent=s;timer=window.setTimeout(()=>notice.textContent="",3100)}
export function motion(v:boolean){reduced=v;document.body.classList.toggle("reduced",v)}
type Action=()=>void
let next=0
const actions=new Map<number,Action>()
export function button(text:string,action:Action,disabled=false,style=""){
 actions.set(++next,action)
 return '<button class="'+style+'" data-id="'+next+'" '+(disabled?' disabled':'')+'>'+text+'</button>'
}
ui.onclick=e=>{
 const b=(e.target as HTMLElement).closest("button")
 if(b&&!b.disabled)actions.get(Number(b.dataset.id))?.()
}
export function show(name:string,html:string,exit:Action=()=>{}){
 ui.dispatchEvent(new Event("screenchange"))
 screen=name;back=exit;ui.className=name;ui.innerHTML=html
 ui.scrollTop=0
 const use=new Set(Array.from(ui.querySelectorAll("button")).map(b=>Number(b.dataset.id)))
 for(const id of actions.keys())if(!use.has(id))actions.delete(id)
 ui.querySelector<HTMLButtonElement>("button:enabled")?.focus({preventScroll:true})
}
export function panel(title:string,body:string,exit:Action,sub="Guardians of Aetheria"){
 show("panel",'<section><small>'+sub+'</small><h2>'+title+'</h2>'+body+'<footer>'+button("Back",exit)+'</footer></section>',exit)
}
export function keys(e:KeyboardEvent){
 if(screen==="landing")return
 if(e.code==="Escape"){back();return}
 if(e.target instanceof HTMLInputElement)return
 const bs=Array.from(ui.querySelectorAll<HTMLButtonElement>("button:enabled")),i=bs.indexOf(document.activeElement as HTMLButtonElement)
 if(e.code.startsWith("Arrow")){
 e.preventDefault()
 const step=e.code==="ArrowDown"||e.code==="ArrowRight"?1:-1
 bs[(i+step+bs.length)%bs.length]?.focus()
 }
 if(e.code==="KeyE"||e.code==="Space"||e.code==="Enter"){e.preventDefault();bs[Math.max(0,i)]?.click()}
}
export const meter=(n:number,limit:number)=>'<div class="meter"><i style="width:'+Math.max(0,Math.min(100,100*n/limit))+'%"></i></div>'
export const row=(...items:string[])=>'<div class="row">'+items.join("")+'</div>'
export const grid=(items:string[])=>'<div class="grid">'+items.join("")+'</div>'
export function film(title:string,sub:string,line:string,go:Action,action="Continue"){
 message()
 show("film",'<article><small>'+sub+'</small><h1>'+title+'</h1><p>'+line+'</p>'+button(action,go)+'</article>',go)
}
