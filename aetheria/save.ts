import {species,regions} from "./atlas"
export function pet(id:number,level=1){
 return {id,level,xp:0,form:0,bond:0,nick:"",hp:38+level*6+species[id].rank*6,
 iridescent:false,trait:["Bold","Patient","Curious","Loyal"][(id*7+level)%4]}
}
export type Pet=ReturnType<typeof pet>
export const maxHP=(p:Pet)=>38+p.level*6+species[p.id].rank*6+p.form*18
export const petName=(p:Pet)=>p.nick||species[p.id].name
export function fresh(){
 return {version:2,index:0,done:[] as number[],flags:[] as string[],
 pets:[pet(0,4)],teams:regions.map((_,i):number[]=>i===0?[0]:[]),
 coins:100,orbs:[10,3,2,2,2,1,1],potions:5,crystals:2,food:3,
 weapons:[0],equipped:0,forge:0,armor:0,skills:[] as number[],xp:0,health:100,
 falls:0,time:0,seen:[0],captures:0,won:0,legacy:0}
}
export type Save=ReturnType<typeof fresh>
export const region=(s:Save)=>Math.floor(s.index/10)
export const team=(s:Save)=>s.teams[region(s)]
export const lead=(s:Save)=>s.pets[team(s)[0]]
export const level=(s:Save)=>1+Math.floor(s.xp/100)
export const hpLimit=(s:Save)=>100+5*level(s)+15*s.armor
export function heal(s:Save){
 for(const p of s.pets)p.hp=maxHP(p)
 s.health=hpLimit(s)
 s.orbs[0]=Math.max(s.orbs[0],3)
}
export function train(p:Pet,xp:number){
 p.bond=Math.min(100,p.bond+5)
 p.xp+=xp
 while(p.xp>=60&&p.level<100){p.level++;p.hp+=6;p.xp-=60}
}
export function flag(s:Save,k:string){return s.index+"-"+k}
export function has(s:Save,k:string){return s.flags.includes(flag(s,k))}
export function set(s:Save,k:string){if(!has(s,k))s.flags.push(flag(s,k))}
export function enterRegion(s:Save,index:number){
 s.index=index
 const r=region(s)
 if(!team(s).length){
  const starter=pet(r*60,10*r+3)
  team(s).push(s.pets.push(starter)-1)
  if(!s.seen.includes(starter.id))s.seen.push(starter.id)
 }
}
export function recruit(s:Save,p:Pet){
 const i=s.pets.push({...p,hp:maxHP(p)})-1
 if(team(s).length<6)team(s).push(i)
 s.captures++
}
export function compatible():Save{
 const s=fresh()
 try{
 const old=JSON.parse(localStorage.getItem("malabar-1")||"null")
 if(old?.v===1 && Number.isInteger(old.done)&&old.done>0&&old.done<=10){
   s.legacy=old.done;s.coins+=old.done*25;s.crystals+=old.done
   s.xp=old.done*55
 }
 }catch{}
 return s
}
function valid(s:Save){
 return s?.version===2&&Number.isInteger(s.index)&&s.index>=0&&s.index<50&&
 [s.coins,s.xp,s.health,s.time].every(Number.isFinite)&&
 [s.flags,s.done,s.seen,s.skills,s.orbs,s.weapons,s.teams,s.pets].every(Array.isArray)&&
 s.pets.every(p=>!!species[p.id]&&Number.isFinite(p.hp)&&Number.isFinite(p.level)&&typeof p.nick==="string")&&
 s.orbs.length===7&&s.orbs.every(n=>Number.isInteger(n)&&n>=0)&&s.done.every(i=>Number.isInteger(i)&&i>=0&&i<50)&&s.flags.every(f=>typeof f==="string")&&s.teams.length===5&&s.teams.every((a,r)=>Array.isArray(a)&&(a.length>0||r!==region(s))&&a.length<=6&&new Set(a).size===a.length&&a.every(i=>!!s.pets[i]))
}
const key="aetheria-v2"
let db:IDBDatabase|undefined
export async function load():Promise<Save|null>{
 try{
 db=await new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open(key,1)
  req.onupgradeneeded=()=>req.result.createObjectStore("world")
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 const value=await new Promise<Save>((resolve,reject)=>{
  const q=db!.transaction("world").objectStore("world").get(1)
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 })
 if(valid(value))return value
 }catch{}
 try{const saved=JSON.parse(localStorage.getItem(key)||"null");if(valid(saved))return saved}catch{}
 return null
}
export function save(s:Save,warn:(text:string)=>void){
 function fallback(){
  try{localStorage.setItem(key,JSON.stringify(s))}catch{warn("Storage unavailable. Save could not be written.")}
 }
 if(!db){fallback();return}
 try{const tx=db.transaction("world","readwrite");tx.onabort=fallback;tx.objectStore("world").put(s,1)}catch{fallback()}
}


