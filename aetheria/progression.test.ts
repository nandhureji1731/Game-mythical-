import {it,expect} from "vitest"
import {species,regions,bossId,wildIds} from "./atlas"
import {valid,fresh,recruit,team,pet,enterRegion,train,heal,maxHP} from "./save"

it("assigns every species to an encounter",()=>{
 const reachable=new Set<number>()
 for(let i=0;i<50;i++){
  reachable.add(bossId(i))
  for(const id of wildIds(i))reachable.add(id)
 }
 expect(reachable.size).toBe(750)
 expect(new Set(species.map(s=>s.name)).size).toBe(750)
})
regions.forEach((region,r)=>{
 it(region.name+" has its complete roster",()=>{
  const local=species.filter(s=>s.region===r)
  expect(local).toHaveLength(150)
  expect(local.filter(s=>s.rank===4)).toHaveLength(5)
  expect(local.filter(s=>s.rank===5)).toHaveLength(3)
  expect(region.saga).toHaveLength(10)
  expect(local.every(s=>s.moves.length===4)).toBe(true)
 })
})
it("keeps overflow and separates regional teams",()=>{
 const s=fresh()
 for(let i=1;i<60;i++)recruit(s,pet(i))
 expect(team(s)).toHaveLength(6)
 expect(s.pets).toHaveLength(60)
 enterRegion(s,10)
 expect(team(s)).toEqual([60])
 enterRegion(s,0)
 expect(team(s)).toEqual([0,1,2,3,4,5])
})
it("retains earned levels and heals reserve members",()=>{
 const s=fresh()
 recruit(s,pet(13))
 const p=s.pets[1]
 train(p,122)
 p.hp=0
 heal(s)
 expect(p.level).toBe(3)
 expect(p.hp).toBe(maxHP(p))
})
it("preserves legacy creature indices and reads journeys without a profile",()=>{
 const original=fresh()
 const {living,...legacy}=original
 expect(valid(legacy as typeof original)).toBe(true)
 expect((legacy as typeof original).living).toEqual(living)
 for(let i=0;i<300;i++)expect(species[i].region).toBe(Math.floor(i/60))
})
it("adds nine expansion encounters per chapter and accepts the last capture",()=>{
 for(let i=0;i<50;i++)expect(wildIds(i).filter(id=>id>=300)).toEqual([300+i,350+3*i,351+3*i,352+3*i,...Array.from({length:5},(_,j)=>500+5*i+j)])
 const s=fresh()
 recruit(s,pet(749));s.seen.push(749)
 expect(valid(s)).toBe(true)
 s.seen.push(750)
 expect(valid(s)).toBe(false)
})
