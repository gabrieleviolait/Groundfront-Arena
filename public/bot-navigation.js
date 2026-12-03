// Multi-layer walk graph. Every edge follows the same collision/support rules as movement.
// No edge crosses a wall, an unsupported ledge or an arbitrary vertical gap.
import {blockedAt,supportAt,advancePlatform,isGrounded} from './platforms.js?v=747';
import {getMap} from './maps.js?v=747';
const S=1,STEP=.22,EPS=.0001,graphs=new Map();
const y=p=>p.y||0;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function walkSegment(a,b){
 const mapId=a.mapId||b.mapId||'industrial-yard',d=dist(a,b),n=Math.max(1,Math.ceil(d/.15));
 let level=y(a);
 if(blockedAt(a.x,a.z,level,1.83,mapId))return false;
 for(let i=1;i<=n;i++){
  const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  const next=supportAt(x,z,level+STEP,mapId);
  if(Math.abs(next-level)>STEP+EPS||blockedAt(x,z,next,1.83,mapId))return false;
  level=next;
 }
 return Math.abs(level-y(b))<.035;
}
function graph(id){
 const map=getMap(id);if(graphs.has(map.id))return graphs.get(map.id);
 const cells=new Map(),edges=new Map(),N=map.half*2/S;
 const coord=i=>-map.half+S*(i+.5),index=p=>Math.floor((p+map.half)/S);
 function cell(i,j){
  if(i<0||j<0||i>=N||j>=N)return [];
  const key=i+','+j;if(cells.has(key))return cells.get(key);
  const x=coord(i),z=coord(j),out=[];
  // Enumerate distinct support levels at this footprint, including tunnel floor.
  let ceiling=map.id==='steel-maze'?Infinity:0;
  for(let n=0;n<40;n++){
   const h=supportAt(x,z,ceiling,map.id);
   if(!blockedAt(x,z,h,1.83,map.id))out.push({x,z,y:h,i,j,mapId:map.id,key:key+','+h.toFixed(3)});
   if(h<=(map.id==='steel-maze'?-4:0)+EPS)break;
   ceiling=h-.001;
  }
  cells.set(key,out);return out;
 }
 function nearest(p,connect=true,maxRadius=3){
  let best=null,score=Infinity;
  const i=index(p.x),j=index(p.z),h=y(p);
  for(let r=0;r<=maxRadius;r++){
   for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
    if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
    for(const q of cell(i+dx,j+dz)){
     if(Math.abs(q.y-h)>.65)continue;
     const cost=dist(p,q)+Math.abs(q.y-h)*2;
     if(cost>=score)continue;
     if(connect&&!walkSegment({...p,mapId:map.id},q))continue;
     score=cost;best=q;
    }
   }
   if(best&&score<=r+.4)break;
  }
  return best;
 }
 function adjacent(p){
  if(edges.has(p.key))return edges.get(p.key);
  const out=[];
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
   for(const q of cell(p.i+di,p.j+dj)){
    if(Math.abs(q.y-p.y)>.65||!walkSegment(p,q))continue;
    out.push(q);
   }
  }
  edges.set(p.key,out);return out;
 }
 const g={nearest,adjacent,map};graphs.set(map.id,g);return g;
}
class Heap{
 constructor(){this.a=[];}
 push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(a[p].f<=v.f)break;a[i]=a[p];i=p;}a[i]=v;}
 pop(){const a=this.a,root=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=last.f)break;a[i]=a[j];i=j;}a[i]=last;}return root;}
}
const point=p=>({x:p.x,z:p.z,y:y(p),mapId:p.mapId});
function find(a,b,snapGoal=false){
 const id=a.mapId||b.mapId||'industrial-yard',g=graph(id),from={...a,mapId:id},to={...b,mapId:id};
 if(walkSegment(from,to))return [point(to)];
 const start=g.nearest(from),goal=g.nearest(to,!snapGoal);
 if(!start||!goal)return [];
 const open=new Heap(),cost=new Map([[start.key,0]]),previous=new Map(),closed=new Set();
 const heuristic=p=>Math.hypot(p.x-goal.x,p.z-goal.z,p.y-goal.y);
 open.push({p:start,f:heuristic(start)});
 let found=false;
 for(let n=0;open.a.length&&n<4500;n++){
  const {p}=open.pop();if(closed.has(p.key))continue;closed.add(p.key);
  if(p.key===goal.key){found=true;break;}
  for(const q of g.adjacent(p)){
   const c=cost.get(p.key)+Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y);
   if(c>=(cost.get(q.key)??Infinity))continue;
   cost.set(q.key,c);previous.set(q.key,p);open.push({p:q,f:c+heuristic(q)});
  }
 }
 if(!found)return [];
 const path=[goal];while(path.at(-1).key!==start.key)path.push(previous.get(path.at(-1).key));
 path.reverse();
 if(!snapGoal&&walkSegment(goal,to))path.push(to);
 // Reduce straight, unobstructed sections to keep route following smooth.
 const result=[];let anchor=from,i=0;
 while(i<path.length){
  let j=i;
  while(j+1<path.length&&j-i<6&&walkSegment(anchor,path[j+1]))j++;
  result.push(point(path[j]));anchor=path[j];i=j+1;
 }
 return result;
}
// A ladder is an explicit movement action, not an imaginary walk edge.
function ladderRoute(a,b){
 const map=getMap(a.mapId||b.mapId);
 if(map.id!=='steel-maze'||y(b)<=y(a)+.8)return [];
 const choices=map.ladders.filter(l=>Math.abs(l.low-y(a))<.55&&Math.abs(l.high-y(b))<.85)
 .sort((l,r)=>dist(l,b)-dist(r,b));
 for(const l of choices.slice(0,2)){
  const end={mapId:map.id,x:l.x,z:l.exitZ??l.z,y:l.high};
  if(blockedAt(end.x,end.z,end.y,1.83,map.id)||Math.abs(supportAt(end.x,end.z,end.y,map.id)-end.y)>.03)continue;
  const tail=find(end,b,false);
  if(!tail.length&&dist(end,b)>.4)continue;
  const offsets=[[0,0],[0,.4],[0,-.4],[.4,0],[-.4,0]];
  for(const [dx,dz] of offsets){
   const start={mapId:map.id,x:l.x+dx,z:l.z+dz,y:l.low};
   if(blockedAt(start.x,start.z,start.y,1.83,map.id)||Math.abs(supportAt(start.x,start.z,start.y,map.id)-start.y)>.03)continue;
   const lead=find(a,start,false);if(!lead.length&&dist(a,start)>.4)continue;
   return [...lead,{...end,action:'climb',ladder:{x:l.x,z:l.z,low:l.low,high:l.high}},...tail];
  }
 }
 return [];
}
// A drop is a simulated jump/step off an actual edge, never a vertical teleport.
const dropCache=new Map();
export const DROP_SPEED=3.5;
function simulateDrop(start,end,jump){
 const p={...start,vy:0,grounded:true,jumpHeld:false,crouch:false};
 for(let i=0;i<100;i++){
  const dx=end.x-p.x,dz=end.z-p.z,d=Math.hypot(dx,dz),step=Math.min(d,DROP_SPEED*.05);
  advancePlatform(p,d?dx/d*step:0,d?dz/d*step:0,.05,jump&&i===0,false);
  if(i>2&&isGrounded(p)&&p.y<start.y-.7){
   if(Math.hypot(p.x-end.x,p.z-end.z)<.35&&Math.abs(p.y-end.y)<.035)return true;
   return false;
  }
 }
 return false;
}
function dropOptions(bot){
 const map=getMap(bot.mapId);if(map.id!=='steel-maze'||y(bot)<.8)return [];
 const surfaces=map.parts.filter(({kind,box:b})=>['floor','cargo','craneDeck','landing'].includes(kind)&&Math.abs(b[4]-y(bot))<.035&&Math.abs(bot.x-b[0])<b[2]/2+1&&Math.abs(bot.z-b[1])<b[3]/2+1);
 const result=[];
 for(const {box:b} of surfaces){
  const key=b.join(',');
  if(!dropCache.has(key)){
   const candidates=[];
   for(const axis of ['x','z'])for(const sign of [-1,1])for(const offset of [0,-.25,.25]){
    const along=axis==='x'?b[2]:b[3],across=axis==='x'?b[3]:b[2],inset=Math.min(1.05,along*.35);
    const start={mapId:map.id,x:b[0],z:b[1],y:b[4]};
    start[axis]+=sign*(along/2-inset);
    start[axis==='x'?'z':'x']+=offset*across;
    if(blockedAt(start.x,start.z,start.y,1.83,map.id)||Math.abs(supportAt(start.x,start.z,start.y,map.id)-start.y)>.035)continue;
    for(const reach of [1.4,2.4,3.4]){
     const end={...start};end[axis]+=sign*(inset+reach);
     end.y=supportAt(end.x,end.z,start.y-.7,map.id);
     if(end.y<-0.1||end.y>=start.y-.7||blockedAt(end.x,end.z,end.y,1.83,map.id))continue;
     // Keep a full player footprint away from the destination edge.
     if(![[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([dx,dz])=>!blockedAt(end.x+dx,end.z+dz,end.y,1.83,map.id)&&Math.abs(supportAt(end.x+dx,end.z+dz,end.y,map.id)-end.y)<.035))continue;
     const jump=simulateDrop(start,end,false)?false:simulateDrop(start,end,true)?true:null;
     if(jump===null)continue;
     candidates.push({start,end,jump});break;
    }
   }
   dropCache.set(key,candidates);
  }
  result.push(...dropCache.get(key));
 }
 return result;
}
function dropRoute(a,b,exitOnly=false){
 if(y(a)<.8||y(b)>y(a)-.7)return [];
 const candidates=dropOptions(a).sort((l,r)=>dist(a,l.start)+dist(l.end,b)*.5-dist(a,r.start)-dist(r.end,b)*.5);
 for(const {start,end,jump} of candidates.slice(0,8)){
  const lead=find(a,start,false);
  if(!lead.length&&dist(a,start)>.25)continue;
  const tail=exitOnly?[]:find(end,b,false);
  if(!exitOnly&&!tail.length&&(dist(end,b)>.4||Math.abs(y(end)-y(b))>.035))continue;
  return [...lead,{...end,action:'drop',jump,takeoff:start},...tail];
 }
 return [];
}
// The crane has a narrow centerline and a mandatory jump from the tower bridge.
// A 1 m grid cannot represent the rail corridor; use validated special links.
const cranePoint=(x,z,y)=>({mapId:'steel-maze',x,z,y});
export function isCraneArea(p){return (p.mapId||'steel-maze')==='steel-maze'&&y(p)>=12.7&&p.x>=15&&p.x<=32.6&&Math.abs(p.z+16)<3;}
const craneWaypoints=[
 cranePoint(16.5,-16,12.8),cranePoint(18.05,-16,13.55),
 cranePoint(18.0,-14.0,13.55),cranePoint(22.0,-14.0,13.55),
 cranePoint(22.2,-16,13.55),cranePoint(28.45,-16,13.55),
 cranePoint(29.55,-16,13.83),cranePoint(31.3,-16,14.15)
];
export function craneClue(p){
 if(!isCraneArea(p))return null;
 const same=craneWaypoints.filter(q=>Math.abs(q.y-y(p))<.08);
 if(!same.length)return null;
 // Only snap an observed/noisy position onto the known structure, not a live enemy.
 const onBoom=p.x>=22.2&&p.x<=28.8&&Math.abs(y(p)-13.55)<.08;
 return onBoom?cranePoint(Math.max(22.2,Math.min(28.8,p.x)),-16,13.55):same.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0];
}
function jumpLink(a,b){
 const p={...a,vy:0,grounded:true,jumpHeld:false,crouch:false};
 for(let i=0;i<60;i++){
  const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz),step=Math.min(d,DROP_SPEED*.05);
  advancePlatform(p,d?dx/d*step:0,d?dz/d*step:0,.05,i===0,false);
  if(i>4&&isGrounded(p)&&Math.abs(p.y-b.y)<.035&&dist(p,b)<.15)return {...b,action:'jump',jump:true,takeoff:a};
 }
 return null;
}
function craneRoute(a,b){
 if(!isCraneArea(b))return [];
 const goal=craneClue(b);if(!goal)return [];
 const path=[],append=p=>{if(!path.length||dist(path.at(-1),p)>.01||Math.abs(y(path.at(-1))-y(p))>.01)path.push(p);};
 // Find a reachable point on the centerline or approach from the tower staircase.
 let from={...a,mapId:'steel-maze'},idx=-1;
 for(let i=craneWaypoints.length-1;i>=0;i--){
  const q=craneWaypoints[i];
  if(q.x>goal.x+.1&&goal.x>=22.2)continue;
  if(Math.abs(y(from)-y(q))<.1&&walkSegment(from,q)){append(q);from=q;idx=i;break;}
 }
 if(idx<0){
  const entry=craneWaypoints[0];
  const direct=find(from,entry,false);
  if(direct.length){for(const p of direct)append(p);from=entry;idx=0;}
  else{
   const tower=getMap('steel-maze').buildings.find(b=>b.levels===4);
   const land=(x,z,y)=>cranePoint(tower.x+x,tower.z+z,y);
   // Try the closest floor entrance; stairs run in the same direction each storey.
   const levels=[0,1,2,3].sort((l,r)=>Math.abs(l*3.2-y(a))-Math.abs(r*3.2-y(a)));
   let start=-1;
   for(const level of levels){
    const p=land(-5,-6.8,level*3.2),lead=find(from,p,false);
    if(lead.length||dist(from,p)<.15&&Math.abs(y(from)-y(p))<.04){for(const q of lead)append(q);append(p);start=level;break;}
   }
   if(start<0)return [];
   for(let level=start;level<4;level++){
    const h=(level+1)*3.2;
    append(land(-5,6.8,h));
    append(land(1.5,6.8,h));
    if(level<3){append(land(1.5,-6.8,h));append(land(-5,-6.8,h));}
    else{append(land(1.5,0,h));append(entry);}
   }
   from=entry;idx=0;
  }
 }
 // The last waypoint before each jump is reached precisely, then physics handles the jump.
 let end=craneWaypoints.indexOf(goal);
 if(end<0)end=5;
 if(goal.x>=22.2&&goal.x<28.45)end=4;
 if(idx>end){
  if(walkSegment(from,goal)){append(goal);return path;}
  return [];
 }
 for(let i=idx+1;i<=end;i++){
  const q=craneWaypoints[i];
  if(i===1||i===6||i===7){const link=jumpLink(from,q);if(!link)return [];append(link);}
  else {if(!walkSegment(from,q))return [];append(q);}
  from=q;
 }
 if(dist(from,goal)>.05||Math.abs(y(from)-y(goal))>.035){
  if(!walkSegment(from,goal))return [];
  append(goal);
 }
 if(walkSegment(goal,b))append(point(b));
 return path;
}
export function route(a,b){
 if(isCraneArea(b)){const special=craneRoute(a,b);if(special.length)return special;}
 if(y(a)>2.8&&y(b)<1){const drop=dropRoute(a,b);if(drop.length)return drop;}
 const ladder=ladderRoute(a,b);if(ladder.length)return ladder;
 const walk=find(a,b,false);return walk.length?walk:dropRoute(a,b);
}
export function roamRoute(bot,random=Math.random){
 const map=getMap(bot.mapId);
 // High positions must not become permanent camping islands.
 if(map.id==='steel-maze'&&y(bot)>.8&&random()<.65){
  const goal={...bot,y:0,x:bot.x+Math.cos(random()*Math.PI*2)*8,z:bot.z+Math.sin(random()*Math.PI*2)*8};
  const exit=dropRoute(bot,goal,true);if(exit.length)return exit;
 }
 // Independent patrols occasionally choose a different level or sector, even without enemies.
 if(map.id==='steel-maze'&&random()<.38){
  const anchors=[
   ...map.tunnels.filter((_,i)=>i%5===0).map(([x,z])=>({x,z,y:-4})),
   ...map.stairs.filter(s=>s.low<0).map(s=>({x:s.x,z:s.z+s.dir*s.length*.42,y:0})),
   ...map.buildings.flatMap(b=>[{x:b.x,z:b.z,y:0},...Array.from({length:b.levels},(_,i)=>({x:b.x+1.65,z:b.z,y:(i+1)*3.2}))]),
   ...map.roofAccess.map(a=>({x:a.x+2,z:a.z,y:a.y})),
   ...map.ladders.filter(l=>l.roof).map(l=>({x:l.x,z:(l.exitZ??l.z)-.8,y:l.high}))
  ].filter(a=>Math.abs(y(a)-y(bot))>.8||dist(a,bot)>12);
  for(let i=0;i<3&&anchors.length;i++){
   const k=Math.min(anchors.length-1,Math.floor(random()*anchors.length)),goal={...anchors.splice(k,1)[0],mapId:map.id};
   if(blockedAt(goal.x,goal.z,goal.y,1.83,map.id)||Math.abs(supportAt(goal.x,goal.z,goal.y,map.id)-goal.y)>.03)continue;
   const path=route(bot,goal);if(path.length&&(dist(bot,path.at(-1))>2||Math.abs(y(bot)-y(path.at(-1)))>.8))return path;
  }
 }
 for(let i=0;i<5;i++){
  const angle=random()*Math.PI*2+(bot.slot||0)*.71+i*2.399963,d=5+random()*12;
  const bound=map.half-1;
  const to={mapId:map.id,x:Math.max(-bound,Math.min(bound,bot.x+Math.cos(angle)*d)),z:Math.max(-bound,Math.min(bound,bot.z+Math.sin(angle)*d)),y:y(bot)};
  const path=find(bot,to,true);
  if(path.length&&dist(bot,path.at(-1))>2)return path;
 }
 return [];
}
