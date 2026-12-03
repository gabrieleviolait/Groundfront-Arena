import {STEEL} from './maps.js?v=747';
const R=.36,E=.00001,STEP=.22,G=13.5,J=6.9;
const overlap=(x,z,b,r=R)=>Math.abs(x-b[0])<b[2]/2+r&&Math.abs(z-b[1])<b[3]/2+r;
const index=new Map(),cell=4;
const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
for(const b of STEEL.boxes)for(let x=Math.floor((b[0]-b[2]/2-R)/cell);x<=Math.floor((b[0]+b[2]/2+R)/cell);x++)for(let z=Math.floor((b[1]-b[3]/2-R)/cell);z<=Math.floor((b[1]+b[3]/2+R)/cell);z++){const k=x+','+z;if(!index.has(k))index.set(k,[]);index.get(k).push(b);}
const near=(x,z)=>index.get(key(x,z))||[];
const narrow=new Set(STEEL.parts.filter(p=>p.kind==='cornice').map(p=>p.box));
export function steelSupport(x,z,y=Infinity){let floor=-4;for(const b of near(x,z))if(b[4]<=y+E&&overlap(x,z,b,narrow.has(b)?.12:R))floor=Math.max(floor,b[4]);return floor;}
export function steelBlocked(x,z,y=0,h=1.83){return Math.abs(x)>48-R||Math.abs(z)>48-R||near(x,z).some(b=>overlap(x,z,b)&&y<b[4]-E&&y+h>b[5]+E);}
export function steelGrounded(p){return Math.abs((p.y||0)-steelSupport(p.x,p.z,p.y||0))<E&&Math.abs(p.vy||0)<E;}
export function steelMove(p,dx,dz,dt,jump,climb=false){
 if(typeof p.y!=='number'){if(!steelBlocked(p.x+dx,p.z))p.x+=dx;if(!steelBlocked(p.x,p.z+dz))p.z+=dz;return;}
 const h=p.crouch?1.27:1.83;
 const ladder=climb&&STEEL.ladders.find(l=>Math.abs(p.x-l.x)<.65&&Math.abs(p.z-l.z)<.65&&p.y>=l.low-.1&&p.y<l.high-E);
 if(ladder){p.x=ladder.x;p.z=ladder.z;p.y=Math.min(ladder.high,p.y+2.7*dt);p.vy=0;p.grounded=false;p.jumpHeld=!!jump;if(p.y>=ladder.high-E&&Number.isFinite(ladder.exitZ)&&!steelBlocked(p.x,ladder.exitZ,ladder.high,h)){p.z=ladder.exitZ;p.grounded=steelGrounded(p);}return;}
 const grounded=steelGrounded(p);p.vy=p.vy||0;if(jump&&grounded&&!p.jumpHeld&&!p.crouch)p.vy=J;p.jumpHeld=!!jump;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10),Math.ceil(dt/.025)),d=dt/n;
 for(let i=0;i<n;i++){
  const y=p.y,on=steelGrounded(p);let next=y;
  if(!on||p.vy>0){next=y+p.vy*d-.5*G*d*d;p.vy-=G*d;}
  if(next>y)for(const b of near(p.x,p.z)){const cap=b[5]-h;if(overlap(p.x,p.z,b)&&y<=cap+E&&next>cap){next=Math.max(y,cap);p.vy=0;}}
  const clearance=Math.max(y,next);
  for(const axis of ['x','z']){
   const x=p.x+(axis==='x'?dx/n:0),z=p.z+(axis==='z'?dz/n:0);
   let level=clearance;
   if(on&&p.vy<=0){const candidate=steelSupport(x,z,y+STEP);if(candidate>level)level=candidate;}
   if(!steelBlocked(x,z,level,h)){p.x=x;p.z=z;if(level>clearance){next=level;p.vy=0;}}
  }
  const floor=steelSupport(p.x,p.z,Math.max(y,next)+(on&&p.vy<=0?STEP:0));
  if(p.vy<=0&&next<=floor+E){p.y=floor;p.vy=0;}else p.y=Math.max(-4,next);
 }
 p.grounded=steelGrounded(p);
}
