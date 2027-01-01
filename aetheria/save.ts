import {species,regions} from "./atlas"
export function pet(id:number,level=1){
 return {id,level,xp:0,form:0,bond:0,nick:"",hp:38+level*6+species[id].rank*6,
 branch:0,aspect:0,iridescent:false,trait:["Bold","Patient","Curious","Loyal"][(id*7+level)%4]}
}
export type Pet=ReturnType<typeof pet>
export const maxHP=(p:Pet)=>38+p.level*6+species[p.id].rank*6+p.form*18
export const aspects=["","Amber","Opaline","Starlit"]
export const paths=["","Vanguard","Protector"]
export const petName=(p:Pet)=>p.nick||species[p.id].name
function life(){
 return {hair:0,coat:0,armour:0,accessory:0,ore:0,pearls:0,hunts:0,fish:0,vaults:0,
 day:-1,claimed:-1,goal:0,progress:0,bounty:-1,title:0}
}
function expedition(){
 return {badges:[] as number[],champions:[] as number[],route:0,clock:false,eggs:[] as Pet[],distance:0,
  path:0,relics:[] as number[],rivals:[] as number[],ascended:[] as number[],elite:[] as number[]}
}
function sundial(){
 return {plane:0,cleared:[] as number[],cup:0,shore:false,exposure:0}
}
export function fresh(){
 return {version:2,sundial:sundial(),journey:expedition(),living:life(),index:0,done:[] as number[],flags:[] as string[],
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
 s.index=index;s.sundial.plane=0;s.sundial.exposure=0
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
const whole=(n:number,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
export function valid(s:Save){
 if(!s||s.version!==2)return false
 if(!s.journey)s.journey=expedition()
 if(!Array.isArray(s.pets)||!Array.isArray(s.journey.eggs))return false
 for(const p of [...s.pets,...s.journey.eggs]){
 if(!p||typeof p!=="object")return false
 if(p.branch===undefined)p.branch=0
 if(p.aspect===undefined)p.aspect=0
 if(!whole(p.branch,2)||!whole(p.aspect,3))return false
 }
 const j=s.journey
 const ids=(a:number[],limit:number)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(n=>whole(n,limit))
 if(!s.sundial)s.sundial=sundial()
 const a=s.sundial
 if(!whole(a.plane,3)||!ids(a.cleared,249)||!whole(a.cup,3)||typeof a.shore!=="boolean"||
 !Number.isFinite(a.exposure)||a.exposure<0||a.exposure>100)return false
 if(!ids(j.badges,39)||!ids(j.champions,4)||!ids(j.relics,49)||!ids(j.rivals,49)||!ids(j.elite,9)||
 !ids(j.ascended,s.pets?.length-1)||typeof j.clock!=="boolean"||!whole(j.path,2)||!whole(j.route,5)||
 !Number.isFinite(j.distance)||j.distance<0||!Array.isArray(j.eggs)||j.eggs.length>3||!Array.isArray(s.pets))return false
 if(!s.living)s.living=life()
 const l=s.living
 if(!Object.keys(life()).every(k=>Number.isSafeInteger(l[k as keyof typeof l]))||
 ![l.hair,l.coat,l.armour,l.accessory].every(n=>whole(n,3))||!whole(l.title,6)||!whole(l.goal,3)||
 ![l.ore,l.pearls,l.hunts,l.fish,l.vaults,l.progress].every(n=>whole(n)))return false
 return s.version===2&&whole(s.index,49)&&Number.isFinite(s.health)&&Number.isFinite(s.time)&&s.time>=0&&
 [s.coins,s.xp,s.potions,s.crystals,s.food,s.won,s.falls,s.legacy,s.captures].every(n=>whole(n))&&
 whole(s.forge,10)&&whole(s.armor,6)&&
 [s.flags,s.done,s.seen,s.skills,s.orbs,s.weapons,s.teams,s.pets].every(Array.isArray)&&
 s.weapons.includes(s.equipped)&&s.weapons.every(i=>whole(i,4))&&s.skills.every(i=>whole(i,5))&&
 s.seen.every(i=>whole(i,species.length-1))&&s.pets.concat(j.eggs).every(p=>p&&whole(p.id,species.length-1)&&Number.isFinite(p.hp)&&whole(p.level,100)&&p.level>0&&
 whole(p.form,2)&&whole(p.xp)&&whole(p.bond,100)&&typeof p.iridescent==="boolean"&&
 ["Bold","Patient","Curious","Loyal"].includes(p.trait)&&typeof p.nick==="string"&&p.nick.length<=22)&&
 s.orbs.length===7&&s.orbs.every(n=>whole(n))&&s.done.every(i=>whole(i,49))&&s.flags.every(f=>typeof f==="string")&&
 s.teams.length===5&&s.teams.every((a,r)=>Array.isArray(a)&&(a.length>0||r!==region(s))&&a.length<=6&&new Set(a).size===a.length&&a.every(i=>whole(i,s.pets.length-1)))
}
const key="aetheria-v2"
export let slot=1
try{const n=Number(localStorage.getItem(key+"-slot"));if([1,2,3].includes(n))slot=n}catch{}
export const journeys:(Save|null)[]=[null,null,null]
export function selectSlot(n:number){
 slot=n
 try{localStorage.setItem(key+"-slot",String(n))}catch{}
 return journeys[n-1]
}
const localKey=(n:number)=>n===1?key:key+"-"+n
let db:IDBDatabase|undefined
export async function load():Promise<Save|null>{
 try{
 db=await new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open(key,1)
  req.onupgradeneeded=()=>req.result.createObjectStore("world")
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 }catch{}
 for(const n of [1,2,3]){
  let stored:Save|null=null
  if(db)try{
   const v=await new Promise<Save>((resolve,reject)=>{
    const req=db!.transaction("world").objectStore("world").get(n)
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
   })
   if(valid(v))stored=v
  }catch{}
  try{
   const local=JSON.parse(localStorage.getItem(localKey(n))||"null")
   if(valid(local)&&(!stored||localStorage.getItem(localKey(n)+"-pending")))stored=local
  }catch{}
  journeys[n-1]=stored
 }
 return journeys[slot-1]
}
export function save(s:Save,warn:(text:string)=>void){
 const n=slot,id=localKey(n)
 journeys[n-1]=s
 function fallback(){
  try{
   localStorage.setItem(id,JSON.stringify(s))
   localStorage.setItem(id+"-pending","1")
  }catch{warn("Storage unavailable. Export your journey before closing.")}
 }
 if(!db){fallback();return}
 try{
  const tx=db.transaction("world","readwrite")
  tx.onabort=fallback
  tx.oncomplete=()=>{try{localStorage.removeItem(id+"-pending");localStorage.removeItem(id)}catch{}}
  tx.objectStore("world").put(s,n)
 }catch{fallback()}
}
