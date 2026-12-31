import {accents,barriers,mark,opened,tablets,traps,trapPhase,trapType} from "./expedition"
import type {Encounters} from "./encounters"
type C=CanvasRenderingContext2D
const paths=new Map<string,Path2D>()
function draw(c:C,d:string,color:string,line=false){
 let path=paths.get(d)
 if(!path){path=new Path2D(d);paths.set(d,path)}
 if(line){c.strokeStyle=color;c.stroke(path)}else{c.fillStyle=color;c.fill(path)}
}
function disc(c:C,x:number,y:number,r:number,color:string){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
const dark="#130f21",fire="#ff693f",ivory="#fff1ae";
function creature(c:C,e:Encounters['enemies'][number],n:number,t:number){
 const hue=accents[n],flap=Math.sin(t*9),walk=Math.sin(t*14)
 if(e.shot>0){
   c.save();c.translate(e.shotX,e.shotY);c.scale(Math.sign(e.velocity),1)
   draw(c,"M-39 -6L12 0L-39 6L-18 0Z",fire);disc(c,0,0,6,ivory);c.restore()
 }
 c.save();c.translate(e.x,e.y);c.scale(e.dir,1)
 if(e.stun>0)c.globalAlpha=.58
 if(n===0||n===4||n===7||n===9){
   for(const f of [-1,1]){
     c.save();c.scale(f,1);c.rotate(flap*.45)
     const wing=n===4?"M1 3C20 -69 88 -50 41 -5Q67 32 19 25Z":n===7?
       "M0 0Q28 -18 67 -28L55 -13L63 -14L39 6L48 7L18 19Z":
       "M-4 0L17 -26L61 -40Q45 -18 56 -3Q32 -10 32 10Q14 -2 2 19Z"
     draw(c,wing,dark);draw(c,wing,hue,true)
     draw(c,"M5 3L17 -17L46 -29L17 -10L27 2L12 -6Z",hue)
     if(n===4){disc(c,34,-15,10,hue);disc(c,35,-14,5,dark)}
     c.restore()
   }
 }
 if(n===1||n===3||n===8){
   for(let i=0;i<4;i++){
     c.save();c.translate(i*13-21,4);c.rotate(walk*(i%2 ? .34 : -.34));
     draw(c,"M-8 0L6 -4L1 13L10 20H-5Z",dark);c.restore()
   }
   draw(c,n===1?"M-18 6Q-70 4 -54 -37Q-53 -4 -18 -6Z":"M-17 2Q-74 -26 -30 -50L-14 -38L-31 -33Q-54 -23 -15 -9Z",dark)
   draw(c,"M-36 6Q-30 -36 7 -19L34 4L15 12H-24Z",dark)
   for(let i=0;i<3;i++){c.save();c.translate(i*10-24,-11);draw(c,"M-5 -4Q5 -10 5 11Z",hue);c.restore()}
 }
 if(n===2||n===5){
   for(let i=10;i>0;i--){const y=9*Math.sin(i*.7+t*5);disc(c,-i*5,y,i*.55+5,dark);disc(c,-i*5,y-5,3,hue)}
   if(n===5)draw(c,"M-33 14Q-44 -41 8 -57L0 -35L22 -19L36 19L0 2L-4 18Z",dark)
 }
 if(n===6||n===8){
   draw(c,"M-25 38L-19 -27L0 -48L20 -29L26 38L8 31L0 47L-10 31Z",dark)
   draw(c,"M-22 -25L0 -40L21 -24L0 -30ZM-18 5L0 13L19 5L0 22Z",hue)
   draw(c,"M5 -6L44 -16L47 0L12 8Z","#5e432c");disc(c,42,-8,6,fire)
 }
 if(n===9){draw(c,"M0 -10Q-44 -55 -65 2L-90 11L-62 17Q-45 -23 -12 17Z","#692037");c.scale(1.36,1.36)}
 const face=n===7?"M-19 -27L0 -17L22 -27L18 3L0 24L-19 2Z":"M-19 -24L-5 -14L15 -22L15 -10L28 3L17 13L-6 17L-18 4Z"
 draw(c,face,dark);draw(c,face,hue,true)
 draw(c,"M-11 -6L1 -1L-6 4ZM6 -1L18 -6L12 4Z",e.stun>0?"#83ffff":"#ff4c2c")
 draw(c,"M0 7L6 7L3 15Z",ivory)
 if(e.stun>0||e.windup>0){
   c.globalAlpha=1;disc(c,0,-62,16,dark);c.scale(e.dir,1);c.textAlign="center";c.font="bold 24px Georgia";c.fillStyle=e.stun>0?"#74ffea":fire;c.fillText(e.stun>0?"✦":"!",0,-54)
 }
 c.restore()
}
function trap(c:C,x:number,t:number,n:number){
 const u=trapPhase(n,x,t),kind=trapType(n),on=u>=.61&&u<=.89,warn=u>=.33&&u<.61
 c.save();c.translate(x,540)
 const col=on?fire:warn?"#ffce61":"#79cabe"
 draw(c,"M-55 8L-45 -5H45L55 8L39 19H-39Z",dark)
 for(let i=-4;i<=4;i++){c.fillStyle=col;c.fillRect(i*10-3,0,6,6)}
 if(warn||on){
   const h=kind==="press"?540:kind==="jet"?147:kind==="beam"?10:68
   c.fillStyle=on?"#ff431d85":"#ffbf3538";c.fillRect(-48,kind==="beam"?-70:-h,96,h);
   if(warn){c.fillStyle=ivory;c.font="bold 16px Georgia";c.textAlign="center";
    c.fillText(kind==="beam"?"DUCK":kind==="press"?"WAIT":"JUMP",0,-96)}
 }
 if(kind==="press"){
   const y=on?-9:warn?-295+30*Math.sin(t*36):-302;
   c.fillStyle="#241a20";c.fillRect(-8,-540,16,540+y)
   c.translate(0,y);draw(c,"M-48 -78H48V-17L34 0L19 -17L0 0L-19 -17L-34 0L-48 -17Z",dark)
   draw(c,"M-48 -60H48V-54H-48ZM-32 -42L0 -30L32 -42L0 -17Z",col)
 }else if(kind==="beam"){
   for(const d of [-1,1]){disc(c,46*d,-65,12,dark);disc(c,46*d,-65,6,col)}
   if(on){c.fillStyle=ivory;c.fillRect(-46,-67,92,4)}
 }else if(on){
   for(let i=-3;i<=3;i++){c.save();c.translate(i*13,0);
     c.scale(1,(kind==="jet"?2.18:1)+.14*Math.sin(t*23+i));
     draw(c,"M-9 0L2 -68L9 0Z",i%2?fire:ivory);c.restore()}
 }
 c.restore()
}
export function drawEncounters(c:C,group:Encounters,cam:number,t:number,notes:string[]){
 const n=group.n,visible=(x:number)=>x>cam-170&&x<cam+1450
 for(const x of traps[n])if(visible(x))trap(c,x,t,n)
 for(const e of group.enemies)if(visible(e.x)||e.shot>0)creature(c,e,n,t)
 for(const [i,x] of barriers.entries()){
   const done=notes.includes(opened(n,i)),found=notes.includes(mark(n,i));
   if(visible(tablets[i])){
     c.save();c.translate(tablets[i],0)
     const y=group.tabletY[i];c.translate(0,y);
     draw(c,"M-26 0V-59L0 -77L26 -59V0Z",dark)
     draw(c,"M-23 -4V-55L0 -72L23 -55V-4Z",found?"#70ffe7":ivory,true)
     c.fillStyle=found?"#70ffe7":ivory;c.textAlign="center";c.font="bold 24px Georgia";c.fillText(found?"✓":i?"Ⅱ":"Ⅰ",0,-25)
     if(!found)disc(c,0,-91+5*Math.sin(t*3),7,ivory)
     c.restore()
   }
   if(!visible(x))continue
   c.save();c.translate(x,540)
   c.fillStyle=dark;c.fillRect(-50,-344,16,344);c.fillRect(50,-344,16,344)
   draw(c,"M-113 -328L0 -405L125 -328L66 -312H-51Z",dark)
   draw(c,"M-113 -328L0 -405L125 -328L66 -312H-51Z",accents[n],true)
   if(!done){
     c.fillStyle="#151527de";c.fillRect(-36,-319,86,318)
     for(let j=0;j<7;j++){c.fillStyle=accents[n];c.fillRect(-32+j*13,-316,2,315)}
     disc(c,5,-113,40,dark);disc(c,5,-113,28,found?ivory:fire);disc(c,5,-113,23,dark)
     c.fillStyle=ivory;c.textAlign="center";c.font="bold 25px Georgia";c.fillText(i?"Ⅱ":"Ⅰ",5,-105)
   }else{disc(c,5,-323,10,"#7effda")}
   c.restore()
 }
 if(group.pulse>0){
   c.save();c.globalAlpha=Math.min(1,group.pulse*3);c.strokeStyle="#abfff6";c.lineWidth=4
   c.beginPath();c.arc(group.px,group.py,252*(1-(group.pulse/.48)**3),0,7);c.stroke()
   disc(c,group.px,group.py,252,"#65ffe928");c.restore()
 }
}

