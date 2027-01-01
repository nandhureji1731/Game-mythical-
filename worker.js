import { DurableObject } from "cloudflare:workers"
import {valid} from "./aetheria/save.ts"
const response=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}})
const reject=reason=>{throw new RangeError(reason)}
const check=(value,msg="Invalid request")=>{if(!value)reject(msg)}
const encoded=new TextEncoder()
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("")
const hash=async value=>hex(await crypto.subtle.digest("SHA-256",encoded.encode(value)))
const limit=512000
export default {
 async fetch(req,env){
  const u=new URL(req.url)
  if(u.pathname!=="/api/league")return env.ASSETS.fetch(req)
  if(req.method!=="POST"||req.headers.get("Origin")!==u.origin||req.headers.get("Content-Type")!=="application/json")return response({error:"Same-site POST required"},403)
  if(Number(req.headers.get("Content-Length")||0)>limit)return response({error:"Cloud slot size exceeded"},413)
  if(!req.body)return response({error:"Missing body"},400)
  const reader=req.body.getReader(),decoder=new TextDecoder()
  let data="",bytes=0
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   bytes+=value.byteLength
   if(bytes>limit){await reader.cancel();return response({error:"Save too large"},413)}
   data+=decoder.decode(value,{stream:true})
  }
  data+=decoder.decode()
  let input
  try{input=JSON.parse(data)}catch{return response({error:"Invalid data"},400)}
  if(!input||typeof input.action!=="string")return response({error:"Missing action"},400)
  const create=input.action==="create"
  const secret=create?hex(crypto.getRandomValues(new Uint8Array(32))):req.headers.get("Authorization")?.slice(7)
  if(!secret||!/^[a-f0-9]{64}$/.test(secret))return response({error:"Sign in first"},401)
  const stub=env.LEAGUE.get(env.LEAGUE.idFromName("v3-league"))
  const result=await stub.request(await hash(secret),input,create?await hash(req.headers.get("CF-Connecting-IP")||"local"):"")
  if(create&&!result.error)result.secret=secret
  return response(result,result.error?400:200)
 }
}
export class League extends DurableObject{
 constructor(ctx,env){
  super(ctx,env)
  this.sql=ctx.storage.sql
  this.sql.exec("CREATE TABLE IF NOT EXISTS players(code TEXT PRIMARY KEY, auth TEXT UNIQUE,rev INTEGER DEFAULT 0, save TEXT, score INTEGER DEFAULT 0,public INTEGER DEFAULT 0,place TEXT,seen INTEGER DEFAULT 0)")
  this.sql.exec("CREATE TABLE IF NOT EXISTS links(src TEXT,dst TEXT,PRIMARY KEY(src,dst))")
  this.sql.exec("CREATE TABLE IF NOT EXISTS offers(src TEXT PRIMARY KEY,dst TEXT,idx INTEGER,want INTEGER,rev INTEGER)")
  this.sql.exec("CREATE TABLE IF NOT EXISTS raid(day INTEGER,code TEXT,damage INTEGER,last INTEGER,paid INTEGER,PRIMARY KEY(day,code))")
  this.sql.exec("CREATE TABLE IF NOT EXISTS rates(key TEXT PRIMARY KEY,n INTEGER,until INTEGER)")
 }
 rows(query,...params){return this.sql.exec(query,...params).toArray()}
 request(auth,input,ip){
  try{return this.ctx.storage.transactionSync(()=>this.run(auth,input,ip))}
  catch(e){return {error:e instanceof RangeError?e.message:"Unable to complete request"}}
 }
 run(auth,q,ip){
  const now=Date.now(),day=Math.floor(now/86400000)
  const rows=this.rows.bind(this)
  const one=(sql,...args)=>rows(sql,...args)[0]
  if(q.action==="create"){
   rows("DELETE FROM rates WHERE until<?",now)
   check((one("SELECT n FROM rates WHERE key=?",ip)?.n||0)<8,"Please retry later")
   rows("INSERT INTO rates VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1",ip,now+3600000)
   const code=crypto.randomUUID().replaceAll("-","").slice(0,12)
   rows("INSERT INTO players(code,auth) VALUES(?,?)",code,auth)
   return {code,rev:0}
  }
  const me=one("SELECT code,rev,public FROM players WHERE auth=?",auth)
  check(me,"Invalid sign-in key")
  const code=me.code
  const friends=()=>rows("SELECT p.code,p.place,p.seen FROM players p JOIN links a ON a.dst=p.code JOIN links b ON b.src=p.code WHERE a.src=? AND b.dst=? LIMIT 30",code,code)
  const read=id=>{const data=JSON.parse(one("SELECT save FROM players WHERE code=?",id).save);check(data&&valid(data),"Upload a valid journey first");return data}
  const store=(id,s)=>{
   check(valid(s),"Invalid save")
   const raw=JSON.stringify(s)
   check(encoded.encode(raw).length<limit-1024,"Cloud slot size exceeded")
   rows("UPDATE players SET save=?,rev=rev+1,score=? WHERE code=?",raw,new Set(s.pets.map(p=>p.id)).size,id)
   rows("DELETE FROM offers WHERE src=?",id)
  }
  const current=()=>check(q.rev===me.rev,"Cloud changed. Download the latest journey first.")
  const contact=()=>check(friends().some(f=>f.code===q.other),"Mutual friend required")
  const reserve=(s,i)=>check(Number.isInteger(i)&&s?.pets[i]&&!s.teams.some(team=>team.includes(i))&&!s.journey.ascended.includes(i),"Choose a reserve outside every active party and without an awakening")
  const total=()=>one("SELECT coalesce(sum(damage),0) AS total FROM raid WHERE day=?",day).total
  switch(q.action){
   case "status":return {...me,friends:friends().map(f=>f.code),links:rows("SELECT dst FROM links WHERE src=?",code).map(f=>f.dst),
    invites:rows("SELECT src FROM links WHERE dst=? AND src NOT IN (SELECT dst FROM links WHERE src=?) LIMIT 30",code,code).map(f=>f.src),
    board:rows("SELECT code,score FROM players WHERE public=1 ORDER BY score DESC LIMIT 10"),
    offers:rows("SELECT src,idx,want,rev FROM offers WHERE dst=?",code).filter(o=>friends().some(f=>f.code===o.src)).map(o=>({...o,id:read(o.src).pets[o.idx].id})),
    mine:one("SELECT dst,want FROM offers WHERE src=?",code)||null,
    damage:total(),raid:one("SELECT damage,paid FROM raid WHERE code=? AND day=?",code,day)||null,day}
   case "delete":
    rows("DELETE FROM offers WHERE src=? OR dst=?",code,code)
    rows("DELETE FROM links WHERE src=? OR dst=?",code,code)
    rows("DELETE FROM players WHERE code=?",code)
    // Preserve the raid total without retaining the public account code.
    rows("UPDATE raid SET code=? WHERE code=?",crypto.randomUUID(),code)
    break
   case "publish":rows("UPDATE players SET public=? WHERE code=?",q.enable?1:0,code);break
   case "upload":current();store(code,q.save);break
   case "download":check(me.rev,"No cloud save");return {save:read(code),rev:me.rev}
   case "link":
    check(q.other!==code&&one("SELECT code FROM players WHERE code=?",q.other),"Unknown friend code")
    check(one("SELECT count(*) AS n FROM links WHERE src=?",code).n<30,"Friend list full")
    rows("INSERT OR IGNORE INTO links VALUES(?,?)",code,q.other);break
   case "unlink":
    rows("DELETE FROM links WHERE (src=? AND dst=?) OR (src=? AND dst=?)",code,q.other,q.other,code)
    rows("DELETE FROM offers WHERE (src=? AND dst=?) OR (src=? AND dst=?)",code,q.other,q.other,code);break
   case "move":{
    const p=q.place
    check(Array.isArray(p)&&(p.length===5||p.length===6)&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<100)&&Number.isInteger(p[0])&&p[0]>=0&&p[0]<50&&Number.isInteger(p[5]??0)&&(p[5]??0)>=0&&(p[5]??0)<=3)
    rows("UPDATE players SET place=?,seen=? WHERE code=?",JSON.stringify(p),now,code)
    const nearby=friends().filter(f=>f.seen>now-5000&&f.place).map(f=>({code:f.code,p:JSON.parse(f.place)}))
     .filter(f=>f.p[0]===p[0]&&(f.p[5]??0)===(p[5]??0))
    const gates=[[-36,6],[13,39],[40,4],[53,4]]
    const at=pos=>gates.findIndex(([x,z])=>Math.hypot(pos[1]-x,pos[3]-z)<4)
    const here=at(p)
    const paired=!(p[5]??0)&&here>=0&&nearby.some(friend=>at(friend.p)===(here^1))
    return {peers:nearby.slice(0,5),relay:paired?Math.floor(here/2)+1:0}
   }
   case "leave":rows("UPDATE players SET place=NULL WHERE code=?",code);break
   case "offer":
    current();contact();reserve(read(code),q.idx)
    check(JSON.stringify(read(code).pets[q.idx])===JSON.stringify(q.pet),"Companion changed. Upload again first.")
    check(Number.isInteger(q.want)&&q.want>=0&&q.want<750)
    rows("INSERT OR REPLACE INTO offers VALUES(?,?,?,?,?)",code,q.other,q.idx,q.want,me.rev);break
   case "cancel":rows("DELETE FROM offers WHERE src=?",code);break
   case "accept":{
    current();contact()
    const o=one("SELECT * FROM offers WHERE src=? AND dst=?",q.other,code)
    check(o&&o.rev===q.offerRev&&o.idx===q.offerIndex&&o.want===q.want,"Offer changed")
    const a=read(code),b=read(o.src)
    reserve(a,q.idx);reserve(b,o.idx)
    check(JSON.stringify(a.pets[q.idx])===JSON.stringify(q.pet),"Companion changed. Upload again first.")
    check(a.pets[q.idx].id===o.want,"Requested species differs")
    const tmp=a.pets[q.idx];a.pets[q.idx]=b.pets[o.idx];b.pets[o.idx]=tmp
    for(const [s,i] of [[a,q.idx],[b,o.idx]])if(!s.seen.includes(s.pets[i].id))s.seen.push(s.pets[i].id)
    store(code,a);store(o.src,b);return {save:a,rev:me.rev+1}
   }
   case "raid":{
    current();check(me.rev,"Upload a journey first")
    rows("DELETE FROM raid WHERE day<?",day-1)
    const old=one("SELECT * FROM raid WHERE day=? AND code=?",day,code)
    check(total()<2000,"Raid complete")
    check(!old||now-old.last>=15000,"Recover for 15 seconds between strikes")
    const s=read(code),lead=s.pets[s.teams[Math.floor(s.index/10)][0]]
    check(lead.hp>0,"Heal and upload your leader")
    const hit=20+lead.level+lead.form*10+(lead.id%5===day%5?15:0)
    rows("INSERT OR REPLACE INTO raid VALUES(?,?,?,?,0)",day,code,(old?.damage||0)+hit,now)
    return {hit}
   }
   case "reward":{
    current();check(total()>=2000&&one("SELECT 1 FROM raid WHERE day=? AND code=? AND paid=0",day,code),"No unclaimed reward")
    const s=read(code);s.orbs[6]++;store(code,s)
    rows("UPDATE raid SET paid=1 WHERE day=? AND code=?",day,code)
    return {save:s,rev:me.rev+1}
   }
   default:reject("Unknown action")
  }
  return {ok:true}
 }
}
