// Safe, balanced random starts for Steel Maze Infected only.
import {STEEL} from './maps.js?v=737';
import {blockedAt,supportAt} from './platforms.js?v=737';
const ID=STEEL.id;
const zones=['surface','interior','roof','tunnel'];
const cache=new Map(zones.map(z=>[z,[]]));
const keys=new Set();
export function safeInfectedSpawn(p){
 // Require actual standing clearance and supported space around the body.
 return [[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]].every(([dx,dz])=>{
  const x=p.x+dx,z=p.z+dz;
  return !blockedAt(x,z,p.y,1.83,ID)&&Math.abs(supportAt(x,z,p.y,ID)-p.y)<.0001;
 });
}
function add(zone,x,z,y){
 const p={x,z,y,zone,mapId:ID},key=[x,z,y].join(',');
 if(keys.has(key)||!safeInfectedSpawn(p))return;
 keys.add(key);cache.get(zone).push(Object.freeze(p));
}
const inside=(b,x,z)=>Math.abs(x-b.x)<b.w/2+1&&Math.abs(z-b.z)<b.d/2+1;
// Open ground, spread across the entire arena.
for(let x=-42;x<=42;x+=6)for(let z=-42;z<=42;z+=6)
 if(!STEEL.buildings.some(b=>inside(b,x,z)))add('surface',x,z,0);
// Every usable floor, with broad standing room rather than a stair edge.
for(const b of STEEL.buildings){
 for(let floor=0;floor<b.levels;floor++){
  for(const dx of [-1,1.5,3.5])for(const dz of [-5,0,5]){
   if(Math.abs(dx)>b.w/2-1||Math.abs(dz)>b.d/2-1)continue;
   add('interior',b.x+dx,b.z+dz,floor*3.2);
  }
 }
 // Prefer central roofs with stair access/bridges rather than isolated crane tips.
 if(!b.annex)for(const dx of [-.5,2,4.5])for(const dz of [-5,0,5])
  add('roof',b.x+dx,b.z+dz,b.h);
}
// Tunnel center lines, away from stair openings and their transitions.
for(const [x,z] of STEEL.tunnels)if(!(Math.abs(x)===34&&Math.abs(z)>=24))add('tunnel',x,z,-4);
export const infectedSpawnPools=Object.freeze(Object.fromEntries(zones.map(z=>[z,Object.freeze(cache.get(z))])));
const spacing=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z,(p.y-(q.y||0))*1.6);
const pick=(list,random)=>list[Math.min(list.length-1,Math.max(0,Math.floor(random()*list.length)))];
export function chooseInfectedSpawn(occupied=[],random=Math.random){
 const counts=Object.fromEntries(zones.map(z=>[z,occupied.filter(q=>q.spawnZone===z||q.zone===z).length]));
 const ranked=zones.filter(z=>cache.get(z).length).map(zone=>({
  zone,count:counts[zone],order:random()
 })).sort((a,b)=>a.count-b.count||a.order-b.order);
 const clearance=p=>occupied.length?Math.min(...occupied.map(q=>spacing(p,q))):Infinity;
 // Favor underrepresented levels, with strong spacing between initial participants.
 for(const {zone} of ranked){
  const pool=cache.get(zone).filter(p=>clearance(p)>=7);
  if(pool.length)return pick(pool,random);
 }
 const all=ranked.flatMap(({zone})=>cache.get(zone)).filter(p=>clearance(p)>=2);
 if(all.length)return pick(all,random);
 return ranked.flatMap(({zone})=>cache.get(zone)).sort((a,b)=>clearance(b)-clearance(a))[0];
}
