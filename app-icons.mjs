// Rasterize the compass emblem at build time without external image assets.
import {deflateSync} from "node:zlib"
import {writeFileSync} from "node:fs"
function word(x){const b=Buffer.alloc(4);b.writeUInt32BE(x>>>0);return b}
function chunk(name,data){
 const body=Buffer.concat([Buffer.from(name),data])
 let crc=-1
 for(const byte of body){
  crc^=byte
  for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 return Buffer.concat([word(data.length),body,word(~crc)])
}
export function icons(out){
 for(const size of [180,192,512]){
  const pixels=Buffer.alloc((1+size*3)*size)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const a=Math.abs((x+.5)/size-.5),b=Math.abs((y+.5)/size-.5)
   const radius=Math.hypot(a,b),light=Math.max(0,1-radius*2)
   const gold=Math.abs(a+b-.366)<.009||Math.abs(radius-.244)<.005||
    Math.pow(a/.276,.62)+Math.pow(b/.276,.62)<1
   const rgb=gold?[252,186+57*light,93+72*light]:[5+15*light,23+52*light,24+45*light]
   pixels.set(rgb,y*(size*3+1)+1+x*3)
  }
  writeFileSync(out+"/"+(size===180?"apple-touch-icon":"icon-"+size)+".png",Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),
    chunk("IHDR",Buffer.concat([word(size),word(size),Buffer.from([8,2,0,0,0])])),
    chunk("IDAT",deflateSync(pixels)),chunk("IEND",Buffer.alloc(0))
  ]))
 }
}
