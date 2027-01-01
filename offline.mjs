import {readFileSync,writeFileSync,existsSync} from "node:fs"
const read=f=>readFileSync(f,"utf8")
const html=read("dist/index.html")
.replace(/<script [^>]*src="([^"]+)"><\/script>/,(_,file)=>'<script type="module">'+read("dist/"+file).replace(/<\/script/gi,"<\\/script")+'</script>')
.replace(/<link rel="stylesheet" [^>]*href="([^"]+)">/,(_,file)=>'<style>'+read("dist/"+file)+'</style>')
const notices=["three","@dimforge/rapier3d-compat"].map(pkg=>{
const f=["LICENSE","LICENSE.md","LICENSE.txt"].map(s=>"node_modules/"+pkg+"/"+s).find(existsSync)
return pkg+"\n"+(f?read(f):"Apache-2.0 https://www.apache.org/licenses/LICENSE-2.0")
}).join("\n\n")
writeFileSync("dist/Aetheria.html",html+"\n<!--\n"+notices+"\n-->")
writeFileSync("dist/THIRD_PARTY.txt",notices)
