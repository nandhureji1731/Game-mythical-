export const width=7800, end=7550, gate=7080, stone=1240, camps=[stone,3150,5490];
export const barriers=[2870,5180], tablets=[2510,4720];
export const districts=[
 ["The old courtyard","The spice loft","Hall of painted rafters"],
 ["The whispering roots","The orchid canopy","Banyan cathedral"],
 ["Net pier","Salt pans","Boatbuilders’ island"],
 ["Seed garden","Kiln of winds","The solar court"],
 ["The singing pool","Crystal fault","The hollow organ"],
 ["Flooded market","The broken aqueduct","Eye of the storm"],
 ["Sea wall","Chain battery","The admiral’s bastion"],
 ["Violet grove","The drifting isles","Court of masks"],
 ["Lower galleries","The brass observatory","Engine of the deep"],
 ["The gold stair","Hall of a thousand lamps","The heart of the mountain"]
];
export const section=(x:number)=> x<barriers[0]?0:x<barriers[1]?1:2;
export const mark=(n:number,i:number)=>"rubbing-"+n+"-"+i;
export const opened=(n:number,i:number)=>"passage-"+n+"-"+i;
export const checkpoint=(notes:string[],n:number,first:boolean)=>
 notes.includes(opened(n,1))?camps[2]:notes.includes(opened(n,0))?camps[1]:first?stone:115;
export const foes=["Rafter bat","Briar cat","Reed serpent","Cinder beetle","Echo moth","Rain spectre","Brass sentry","Veil owl","Clockwork scorpion","Shard dragon"];
export const dangers=["Spice press","Thorn bloom","Tidal spout","Fire vent","Falling quartz","Thunder strike","Chain blade","Spirit ray","Piston","Sun column"];
export const accents=["#ffb864","#91ee96","#71e6ed","#ff975e","#c7aaff","#a5ccff","#eabc82","#f598ff","#60ffd1","#ffe577"];
export const elevations=[[90,187],[162,220],[96,174],[166,158],[234,211],[116,179],[196,246],[178,168],[220,182],[177,244]];
export const patrols=[
 [1880,3600,5980],[810,2030,3950,6550],[970,2090,3750,6060],
 [760,1810,3640,4440,6120],[670,1720,3590,4280,6440],
 [760,2010,3550,4320,6040,6660],[880,1850,3540,4160,5930,6560],
 [680,1740,2150,3650,4480,5990,6600],[690,1670,2120,3560,4300,5860,6430],
 [720,1620,2160,3540,4140,4510,5830,6260,6700]
];
export const traps=[
 [2220,4090,6500],[1760,3440,4360,6060],[540,3430,4260,6550],
 [1650,3400,4100,5750,6650],[1470,3360,3940,5820,6720],
 [1050,2210,3860,4490,5770,6410],[660,1550,3900,4460,5690,6230],
 [945,1960,3380,4060,4930,5780,6370],[950,1890,3400,3930,4490,6130,6720],
 [940,1910,3350,3780,4380,4960,5680,6030,6510]
];
// The same phase drives the visible warning and collision window.
export function trapPhase(n:number,x:number,t:number){
 const cycle=3.9-.125*n;
 return ((t+x*.007)%cycle)/cycle;
}
export const trapType=(n:number)=>["press","spike","jet","jet","press","jet","beam","beam","press","jet"][n];
