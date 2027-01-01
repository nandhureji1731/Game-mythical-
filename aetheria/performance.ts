import {quality,resize,scaleResolution} from "./render"
import {touchDevice} from "./touch"
const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory||8
export const suggested=memory<=3||navigator.hardwareConcurrency<=4?0:touchDevice||memory<=6?1:2
export let saver=false
let scale=1,count=0,seconds=0
export function power(value:boolean){
 saver=value;scale=value?.76:1;seconds=count=0
 resize(value?0:quality,scale)
}
// Respond to sustained load only. Ignore tab switches and expensive level transitions.
export function adapt(dt:number){
 if(dt<=0||dt>.35)return
 seconds+=dt;count++
 if(seconds<3)return
 const fps=count/seconds
 const next=Math.max(.58,Math.min(saver?.76:1,scale+(fps<(saver?24:36)?-.09:fps>(saver?28:54)?.045:0)))
 if(Math.abs(next-scale)>.01){scale=next;scaleResolution(scale)}
 seconds=count=0
}
