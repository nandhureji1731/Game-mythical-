import {readFileSync,writeFileSync,existsSync,readdirSync,statSync} from "node:fs"
import {createHash} from "node:crypto"
import {icons} from "./app-icons.mjs"
const out=process.argv[2]==="release"?"release":"dist"
const read=f=>readFileSync(f,"utf8")
const notices=["three","@dimforge/rapier3d-compat"].map(pkg=>{
 const f=["LICENSE","LICENSE.md","LICENSE.txt"].map(s=>"node_modules/"+pkg+"/"+s).find(existsSync)
 return pkg+"\n"+(f?read(f):"Apache-2.0 https://www.apache.org/licenses/LICENSE-2.0")
}).join("\n\n")
writeFileSync(out+"/THIRD_PARTY.txt",notices)
icons(out)
const files=readdirSync(out,{recursive:true}).map(f=>f.replaceAll("\\","/")).filter(f=>
 f!=="_headers"&&f!=="sw.js"&&f!=="Aetheria.html"&&statSync(out+"/"+f).isFile())
const worker=read("app-worker.js")
const hash=createHash("sha256").update(worker)
for(const name of files.sort()){
 const bytes=readFileSync(out+"/"+name)
 if(out==="release"&&bytes.length>25*1024*1024)throw new Error(name+" exceeds the Pages file limit")
 hash.update(name).update(bytes)
}
writeFileSync(out+"/sw.js","const releaseId="+JSON.stringify(hash.digest("hex"))+",files="+JSON.stringify(files)+";\n"+worker)
if(out==="dist"){
 const html=read("dist/index.html")
 .replace(/<link[^>]*rel="(?:manifest|icon|apple-touch-icon)"[^>]*>/g,"")
 .replace(/<script [^>]*src="([^"]+)"><\/script>/,(_,file)=>'<script type="module">'+read("dist/"+file).replace(/<\/script/gi,"<\\/script")+'</script>')
 .replace(/<link rel="stylesheet" [^>]*href="([^"]+)">/,(_,file)=>'<style>'+read("dist/"+file)+'</style>')
 writeFileSync("dist/Aetheria.html",html+"\n<!--\n"+notices+"\n-->")
}
console.log("Website files prepared in "+out+"/")
