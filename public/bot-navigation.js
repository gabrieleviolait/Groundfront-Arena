// Multi-layer walk graph. Every edge follows the same collision/support rules as movement.
// No edge crosses a wall, an unsupported ledge or an arbitrary vertical gap.
import {blockedAt,supportAt} from './platforms.js?v=737';
import {getMap} from './maps.js?v=737';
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
export function route(a,b){return find(a,b,false);}
export function roamRoute(bot,random=Math.random){
 const map=getMap(bot.mapId);
 for(let i=0;i<5;i++){
  const angle=random()*Math.PI*2+(bot.slot||0)*.71+i*2.399963,d=5+random()*12;
  const bound=map.half-1;
  const to={mapId:map.id,x:Math.max(-bound,Math.min(bound,bot.x+Math.cos(angle)*d)),z:Math.max(-bound,Math.min(bound,bot.z+Math.sin(angle)*d)),y:y(bot)};
  const path=find(bot,to,true);
  if(path.length&&dist(bot,path.at(-1))>2)return path;
 }
 return [];
}
