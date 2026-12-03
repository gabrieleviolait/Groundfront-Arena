import {RAY_BOXES,HALF,EYE,blocked,rayBox,cleanInput,move} from './sim.js?v=740';
import {eyeHeight} from './stance.js?v=737';
import {blockedAt,supportAt} from './platforms.js?v=737';
import {getMap} from './maps.js?v=737';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function visible(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,dy=eyeHeight(b)-eyeHeight(a),d=Math.hypot(dx,dz,dy);
  if(d<.001)return true;
  return !getMap(a.mapId||b.mapId).boxes.some(([x,z,w,l,h,bottom=0])=>rayBox([a.x,eyeHeight(a),a.z],[dx/d,dy/d,dz/d],[x-w/2,bottom,z-l/2],[x+w/2,h,z+l/2])<d);
}
const graphs=new Map(),S=2;
function graph(id){
 const map=getMap(id);if(graphs.has(map.id))return graphs.get(map.id);
 const N=map.half,coord=i=>-map.half+S/2+i*S;
 const walk=(x,z)=>!blockedAt(x,z,0,1.83,map.id)&&(map.id!=='steel-maze'||supportAt(x,z,0,map.id)>=-.001);
 const free=new Uint8Array(N*N);for(let z=0;z<N;z++)for(let x=0;x<N;x++)free[z*N+x]=Number(walk(coord(x),coord(z)));
 const valid=(x,z)=>x>=0&&z>=0&&x<N&&z<N&&free[z*N+x]===1;
 const edges=Array.from({length:N*N},(_,i)=>{const x=i%N,z=Math.floor(i/N);if(!valid(x,z))return [];return [[1,0],[-1,0],[0,1],[0,-1]].flatMap(([dx,dz])=>{const nx=x+dx,nz=z+dz;return valid(nx,nz)&&[.25,.5,.75].every(t=>walk(coord(x)+(coord(nx)-coord(x))*t,coord(z)+(coord(nz)-coord(z))*t))?[nz*N+nx]:[];});});
 const nearest=p=>{let best=-1,d=Infinity;for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(!valid(x,z))continue;const q=Math.hypot(p.x-coord(x),p.z-coord(z));if(q<d){best=z*N+x;d=q;}}return best;};
 const g={N,coord,edges,nearest};graphs.set(map.id,g);return g;
}
export function route(a,b){
 const {N,coord,edges,nearest}=graph(a.mapId||b.mapId);
 const start=nearest(a),goal=nearest(b);if(start<0||goal<0||start===goal)return [];
 const prev=new Int32Array(N*N).fill(-1),queue=[start];prev[start]=start;
 for(let h=0;h<queue.length;h++){const i=queue[h];if(i===goal)break;for(const j of edges[i]){if(prev[j]>=0)continue;prev[j]=i;queue.push(j);}}
 if(prev[goal]<0)return [];let out=[];for(let i=goal;i!==start;i=prev[i])out.push({x:coord(i%N),z:coord(Math.floor(i/N))});return out.reverse();
}
export function makeBotState(){return {path:[],nextRoute:0,nextStrafe:0,strafe:1,seenAt:Infinity,nextFire:0,burst:0,wasDead:false};}
export function updateBot(world,bot,target,state,dt,random=Math.random){
 if(!bot.hp||!target.hp){state.path=[];state.nextRoute=0;state.seenAt=Infinity;state.nextFire=0;state.burst=0;bot.input=cleanInput({yaw:bot.yaw});bot.lastInput=world.time;return;}
 const dx=target.x-bot.x,dz=target.z-bot.z,dist=Math.hypot(dx,dz),canSee=visible(bot,target);
 if(canSee){if(!Number.isFinite(state.seenAt))state.seenAt=world.time;state.path=[];}else{state.seenAt=Infinity;state.burst=0;if(world.time>=state.nextRoute){state.path=route(bot,target);state.nextRoute=world.time+.65;}}
 while(state.path.length&&Math.hypot(state.path[0].x-bot.x,state.path[0].z-bot.z)<.65)state.path.shift();
 const dest=canSee?target:state.path[0]||target;
 const aim=Math.atan2(bot.x-dest.x,bot.z-dest.z),delta=wrap(aim-bot.yaw),yaw=wrap(bot.yaw+clamp(delta,-2.25*dt,2.25*dt));
 if(world.time>=state.nextStrafe){state.strafe=random()>.5?1:-1;state.nextStrafe=world.time+.7+random()*.8;}
 if(world.mode==='infected'&&bot.zombie){if(!canSee&&bot.hp<bot.maxHp*.45&&dist>7){bot.input=cleanInput({yaw:bot.yaw,gun:1});bot.lastInput=world.time;return;}const chase=cleanInput({yaw,pitch:Math.atan2(eyeHeight(target)-eyeHeight(bot)-.32,Math.max(.01,dist)),z:Math.abs(delta)<.65&&dist>1.0?-1:0,sprint:dist>3.5&&Math.abs(delta)<.4,jump:canSee&&(target.y||0)>(bot.y||0)+.45&&dist<4&&bot.grounded!==false,fire:canSee&&dist<1.8&&Math.abs(delta)<.55,gun:1});bot.input=chase;bot.lastInput=world.time;return;}
 let z=canSee?(dist>11?-1:dist<5?.45:0):-1,x=canSee&&dist<22?state.strafe*.65:0;
 if(Math.abs(delta)>1.1){z=0;x=0;}
 const fire=canSee&&dist<27&&Math.abs(delta)<.09&&world.time-state.seenAt>.78&&!target.protected&&target.shield<=world.time&&world.time>=state.nextFire&&bot.cool<=.00001&&bot.reload<=0&&bot.ammo[0]>0;
 if(fire){state.burst++;if(state.burst>=3){state.burst=0;state.nextFire=world.time+.80+random()*.35;}else state.nextFire=world.time+.32+random()*.13;}
 const input=cleanInput({x:x*.72,z:z*.82,yaw,pitch:canSee?Math.atan2(eyeHeight(target)-eyeHeight(bot)-.46,Math.max(.01,dist))+(fire?(random()-.5)*.085:0):0,fire,reload:bot.ammo[0]<5&&!canSee,sprint:false,gun:0});
 let p={mapId:bot.mapId,x:bot.x,z:bot.z,y:bot.y||0,vy:bot.vy||0,jumpHeld:bot.jumpHeld};move(p,input,dt);if(Math.hypot(p.x-bot.x,p.z-bot.z)<.005&&(x||z)){state.nextRoute=0;input.x=-state.strafe*.65;input.z=0;}
 bot.input=input;bot.lastInput=world.time;
}

export function updatePrepBot(world,bot,state,dt,random=Math.random){
 if(!bot.hp)return;
 const time=world.time;
 if(!state.roam||time>=state.roamUntil||Math.hypot(state.roam.x-bot.x,state.roam.z-bot.z)<1){
  const {N,coord,nearest}=graph(bot.mapId),start=nearest(bot);state.path=[];state.roam=null;
  for(let tries=0;tries<12;tries++){
   const angle=random()*Math.PI*2+bot.slot*.71+tries*2.399963,dist=6+random()*15;
   const candidate={mapId:bot.mapId,x:Math.max(-45,Math.min(45,bot.x+Math.cos(angle)*dist)),z:Math.max(-45,Math.min(45,bot.z+Math.sin(angle)*dist))};
   const path=route(bot,candidate);
   if(path.length>1){state.path=path;state.roam=path[path.length-1];break;}
  }
  state.roamUntil=time+5+random()*5;
 }
 while(state.path.length&&Math.hypot(state.path[0].x-bot.x,state.path[0].z-bot.z)<.55)state.path.shift();
 const dest=state.path[0]||state.roam;
 let input=cleanInput({yaw:bot.yaw,gun:0});
 if(dest){
  const aim=Math.atan2(bot.x-dest.x,bot.z-dest.z),delta=wrap(aim-bot.yaw);
  input=cleanInput({yaw:wrap(bot.yaw+clamp(delta,-4*dt,4*dt)),z:Math.abs(delta)<.6?-.78:0,gun:0});
  const probe={...bot};move(probe,input,dt);
  if(input.z&&Math.hypot(probe.x-bot.x,probe.z-bot.z)<.005)state.roamUntil=time;
 }
 bot.input=input;bot.lastInput=time;
}
