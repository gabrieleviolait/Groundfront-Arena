import {ACCURACY_VERSION,gameSpread,shotBloom,recoverBloom,spreadDirection} from './accuracy.js?v=729';
import {advancePlatform,blockedAt,isGrounded} from './platforms.js?v=747';
import {STANDING_EYE,eyeHeight,crouchAllowed,movementSpeed,stanceHitbox} from './stance.js?v=747';
import {WALK_BOXES,RAY_BOXES} from './arena-layout.js?v=725';
import {PREP_SECONDS,SURVIVAL_SECONDS,ZOMBIE_DAMAGE_MULTIPLIER,ZOMBIE_MELEE_RANGE,ZOMBIE_MELEE_HALF_ANGLE,validModeMap,resetInfectedPlayer,beginInfected,startInfection,turnZombie,infectedCounts,infectedOutcome,infectedRemaining,infectedState,zombieSpeed,zombieImpact,tickZombie,zombieLowPosture,separateInfected} from './infected.js?v=749';
import {getMap,isMap} from './maps.js?v=747';
import {chooseInfectedSpawn} from './infected-spawns.js?v=747';
export {RAY_BOXES,getMap,isMap};
export const PROTOCOL=18, TICK=0.05, LIMIT=16, HALF=32, RADIUS=.36, EYE=STANDING_EYE;
export const BOXES=WALK_BOXES;
export const ROUND_SECONDS=480,TDM_LIMIT=35,FFA_LIMIT=20,INTERMISSION_SECONDS=8;
export const killLimit=mode=>mode==='infected'?null:mode==='tdm'?TDM_LIMIT:FFA_LIMIT;
export const GUNS=[{name:'CARBINE',damage:25,interval:.18,mag:30,reload:1.55,range:75},{name:'KNIFE',damage:100,interval:.55,mag:0,reload:0,range:1.8,melee:true}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)); const num=(v,d=0)=>typeof v==='number'&&Number.isFinite(v)?v:d;
export function cleanInput(i={}){i=i&&typeof i==='object'?i:{};return {x:clamp(num(i.x),-1,1),z:clamp(num(i.z),-1,1),yaw:Math.atan2(Math.sin(num(i.yaw)),Math.cos(num(i.yaw))),pitch:clamp(num(i.pitch),-1.42,1.42),fire:i.fire===true,reload:i.reload===true,sprint:i.sprint===true,aim:i.aim===true,jump:i.jump===true,climb:i.climb===true,crouch:i.crouch===true,gun:i.gun===1?1:0};}
export function blocked(x,z){return blockedAt(x,z,0);}
export function move(p,i,dt){let x=i.x,z=i.z,l=Math.hypot(x,z)||1;if(l>1){x/=l;z/=l}p.crouch=p.zombie?zombieLowPosture(p):crouchAllowed(p,i);p.sprinting=!!(p.zombie&&i.sprint&&!p.crouch&&Math.hypot(x,z)>.1);let speed=p.zombie?zombieSpeed(p,p.sprinting):movementSpeed(i,p.crouch);let dx=(Math.cos(i.yaw)*x+Math.sin(i.yaw)*z)*speed*dt,dz=(-Math.sin(i.yaw)*x+Math.cos(i.yaw)*z)*speed*dt;if(p.zombie){const px=p.pushX||0,pz=p.pushZ||0,scale=Math.min(1,.85/Math.max(.001,Math.hypot(px,pz)));dx+=px*scale;dz+=pz*scale;p.pushX=p.pushZ=0;}advancePlatform(p,dx,dz,dt,i.jump,i.climb);}
export function makeWorld(mode='tdm',mapId='industrial-yard'){if(!validModeMap(mode,getMap(mapId).id))throw new Error('Invalid mode/map');return {mode,mapId:getMap(mapId).id,players:new Map(),time:0,round:0,roundId:0,score:[0,0],feed:[],shots:[],noises:[],ended:0,result:null,infected:null};}
function startPos(w,p){if(w.mapId==='steel-maze'){const opts=getMap(w.mapId).spawns[w.mode==='infected'?(p.slot??w.players.size)%2:p.team];return opts.reduce((best,a)=>{const d=v=>Math.min(1000,...[...w.players.values()].filter(q=>q!==p&&q.hp>0).map(q=>Math.hypot(q.x-v[0],q.z-v[1])));return d(a)>d(best)?a:best;},opts[0]);}let opts=p.team===0?[[-27,-15],[-27,15],[-25,27],[-25,-27],[-28,-7],[-28,7],[-29,-22],[-29,22]]:[[27,15],[27,-15],[25,-27],[25,27],[28,7],[28,-7],[29,22],[29,-22]];if(w.mode==='ffa')opts=[...opts,[-27,15],[27,15],[0,28],[0,-28],[-27,-15],[27,-15]];return opts.reduce((best,a)=>{const distance=a=>Math.min(1000,...[...w.players.values()].filter(q=>q!==p&&q.hp>0).map(q=>Math.hypot(q.x-a[0],q.z-a[1])));return distance(a)>distance(best)?a:best},opts[0]);}
export function reset(w,p,random=Math.random,occupied=null){p.mapId=w.mapId||'industrial-yard';if(w.mode==='infected'){const s=chooseInfectedSpawn(occupied??[...w.players.values()].filter(q=>q!==p&&q.hp>0),random);Object.assign(p,{x:s.x,z:s.z,y:s.y,spawnZone:s.zone});}else{[p.x,p.z]=startPos(w,p);p.y=0;}p.vy=0;p.grounded=true;p.jumpHeld=false;p.crouch=false;p.aim=false;p.bloom=0;p.hp=100;p.gun=0;p.ammo=GUNS.map(g=>g.mag);p.cool=0;p.reload=0;p.dead=0;p.shield=w.time+2;p.input=cleanInput();p.lastInput=w.time;p.yaw=(w.mode==='infected'?(p.slot??w.players.size)%2:p.team)===0?-Math.PI/2:Math.PI/2;p.pitch=0;p.botHit=null;resetInfectedPlayer(p);if(w.mode==='infected'){p.team=0;p.shield=0;p.yaw=random()*Math.PI*2-Math.PI;p.input=cleanInput({yaw:p.yaw});}}
export function spawn(w,id,name,{team,bot=false,slot=null}={}){if(w.players.size>=LIMIT||w.players.has(id))return null;let counts=[0,0];for(let q of w.players.values())counts[q.team]++;let p={id,name:String(name??'Player').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,20)||'Player',team:team===0||team===1?team:counts[0]<=counts[1]?0:1,bot:!!bot,slot,kills:0,deaths:0,seq:-1};reset(w,p);w.players.set(id,p);return p;}
export function setInput(w,p,input,seq){if(!Number.isSafeInteger(seq)||seq<=p.seq)return false;p.seq=seq;p.input=cleanInput(input);p.lastInput=w.time;return true;}
export function rayBox(o,d,min,max){let lo=0,hi=Infinity;for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-8){if(o[k]<min[k]||o[k]>max[k])return Infinity;continue}let a=(min[k]-o[k])/d[k],b=(max[k]-o[k])/d[k];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(hi<lo)return Infinity;}return lo;}
// Infected uses a short frontal overlap query for the virtual hands, not the knife's single ray.
function zombieMelee(w,p){
 if(p.cool>0||p.reload>0)return;
 p.cool=GUNS[1].interval;p.shield=0;
 const o=[p.x,eyeHeight(p),p.z],forward=spreadDirection(p.yaw,p.pitch,0);
 let target=null,best=Infinity,to=o.map((v,k)=>v+forward[k]*ZOMBIE_MELEE_RANGE);
 const boxes=getMap(w.mapId).boxes;
 for(const q of w.players.values()){
  if(q===p||q.zombie||q.hp<=0)continue;
  const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz);
  if(dist>ZOMBIE_MELEE_RANGE+.25||Math.abs((q.y||0)-(p.y||0))>1.15)continue;
  // Cone intersects the target's body radius, not just its exact center.
  const forwardDist=-Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz;
  if(dist>.12&&(forwardDist<=0||Math.acos(clamp(forwardDist/dist,-1,1))>ZOMBIE_MELEE_HALF_ANGLE+Math.asin(Math.min(.85,.28/dist))))continue;
  const hitbox=stanceHitbox(q);
  const sx=dist>.001?dz/dist*.23:0,sz=dist>.001?-dx/dist*.23:0;
  const chest=Math.max(hitbox.floor+.2,Math.min(hitbox.top-.12,hitbox.floor+.98));
  const points=[[q.x,chest,q.z],[q.x+sx,chest,q.z+sz],[q.x-sx,chest,q.z-sz],[q.x,hitbox.top-.16,q.z]];
  let end=null;
  for(const sample of points){
   const delta=sample.map((v,k)=>v-o[k]),len=Math.hypot(...delta),dir=delta.map(v=>v/Math.max(.00001,len));
   if(!boxes.some(([x,z,width,depth,h,bottom=0])=>rayBox(o,dir,[x-width/2,bottom,z-depth/2],[x+width/2,h,z+depth/2])<len-.03)){end=sample;break;}
  }
  if(end&&dist<best){best=dist;target=q;to=end;}
 }
 let damage=0;
 if(target){damage=target.hp;target.deaths++;p.kills++;turnZombie(w,target);w.feed.unshift({killer:p.name,victim:target.name,t:w.time,infection:true,weapon:1});w.feed=w.feed.slice(0,6);separateInfected(w);}
 w.shots.push({id:p.id,from:o,to,hit:!!target,headshot:false,damage,weapon:1,zombie:true,aim:false,crouch:!!p.crouch});
}
export function fire(w,p,random=Math.random){
 if(w.mode==='infected'&&(w.infected?.phase!=='active'||w.ended||!p.hp||p.convertedAt===w.time))return;
 if(w.mode==='infected'&&p.zombie){zombieMelee(w,p);return;}
 const g=GUNS[p.zombie?1:p.gun];if(p.cool>0||p.reload>0||(!g.melee&&p.ammo[p.gun]<=0))return;
 if(!g.melee){
  p.ammo[p.gun]--;
  // Internal sensory events survive snapshot drains; never broadcast bot memory.
  w.noises??=[];w.noises.push({id:p.id,team:p.team,x:p.x,y:p.y||0,z:p.z,crouch:!!p.crouch,mapId:w.mapId,time:w.time});
  if(w.noises.length>64)w.noises.shift();
 }p.cool=g.interval;p.shield=0;
 const aimed=!g.melee&&p.aim===true;
 const radius=gameSpread({gun:p.zombie?1:p.gun,aim:aimed,crouch:p.crouch,moving:Math.hypot(p.input?.x||0,p.input?.z||0)>.1,airborne:!isGrounded(p),bloom:p.bloom||0});
 const o=[p.x,eyeHeight(p),p.z],d=spreadDirection(p.yaw,p.pitch,radius,random);
 if(!g.melee)p.bloom=shotBloom(p.bloom||0,aimed);
 let dist=g.range,target=null,part='miss';
 for(const [x,z,width,depth,h,bottom=0] of getMap(w.mapId).boxes)dist=Math.min(dist,rayBox(o,d,[x-width/2,bottom,z-depth/2],[x+width/2,h,z+depth/2]));
 for(const q of w.players.values()){
  if(q===p||q.hp<=0)continue;const {floor,neck,top}=stanceHitbox(q);
  const head=rayBox(o,d,[q.x-.155,neck,q.z-.155],[q.x+.155,top,q.z+.155]);
  const body=rayBox(o,d,[q.x-.32,floor,q.z-.26],[q.x+.32,neck,q.z+.26]);
  const t=Math.min(head,body);if(t<dist){dist=t;target=q;part=head<body?'head':'body';}
 }
 let hit=false,headshot=false,damage=0;
 if(target&&(w.mode==='ffa'||target.team!==p.team)&&target.shield<=w.time){
  headshot=!g.melee&&part==='head';const rawDamage=headshot?100:g.damage;damage=w.mode==='infected'&&target.zombie?rawDamage*ZOMBIE_DAMAGE_MULTIPLIER:rawDamage;target.hp=Math.max(0,target.hp-damage);target.botHit={id:p.id,x:p.x,y:p.y||0,z:p.z,mapId:w.mapId,time:w.time};hit=true;if(w.mode==='infected'&&target.zombie&&target.hp)zombieImpact(target,w.time,rawDamage,d);
  if(!target.hp){target.dead=w.mode==='infected'?0:w.time+3;target.deaths++;p.kills++;if(w.mode==='tdm')w.score[p.team]++;w.feed.unshift({killer:p.name,victim:target.name,t:w.time,headshot,weapon:p.gun});w.feed=w.feed.slice(0,6);}
 }
 w.shots.push({id:p.id,from:o,to:o.map((v,k)=>v+d[k]*dist),hit,headshot,damage,weapon:p.zombie?1:p.gun,zombie:!!p.zombie,aim:aimed,crouch:!!p.crouch});
}
function reachedLimit(w){if(w.mode==='infected')return false;return w.mode==='tdm'?w.score.some(s=>s>=TDM_LIMIT):[...w.players.values()].some(p=>p.kills>=FFA_LIMIT);}
function beginRound(w,random=Math.random){
 w.round=w.time;w.roundId++;w.ended=0;w.result=null;w.score=[0,0];w.feed=[];w.shots=[];w.noises=[];
 const assigned=[];for(const p of w.players.values()){p.kills=0;p.deaths=0;reset(w,p,random,w.mode==='infected'?assigned:null);assigned.push(p);}if(w.mode==='infected')beginInfected(w);
}
function finishRound(w,reason,infectedWinner=null){
 if(w.ended)return;
 const standings=[...w.players.values()].map(({id,name,team,bot,kills,deaths})=>({id,name,team,bot,kills,deaths})).sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths||a.id.localeCompare(b.id));
 const best=standings[0]?.kills??0,leaders=standings.filter(p=>p.kills===best);
 const winnerTeam=w.mode==='infected'?infectedWinner:w.mode==='tdm'&&w.score[0]!==w.score[1]?Number(w.score[1]>w.score[0]):null;
 const winner=w.mode==='ffa'&&leaders.length===1?leaders[0]:null;
 w.result={reason,score:[...w.score],winnerTeam,winner,draw:w.mode==='infected'?false:w.mode==='tdm'?winnerTeam===null:winner===null,standings,remaining:w.mode==='infected'?infectedRemaining(w):Math.max(0,ROUND_SECONDS-(w.time-w.round)),infected:w.mode==='infected'?infectedState(w):null};
 w.ended=w.time+INTERMISSION_SECONDS;
}
export function step(w,dt=TICK,random=Math.random){
 w.time+=dt;
 if(w.players.size<(w.mode==='infected'?3:2)){w.round=0;w.ended=0;w.result=null;w.infected=null;return;}
 if(w.ended){if(w.time+1e-8>=w.ended)beginRound(w,random);return;}
 if(!w.round){beginRound(w,random);return;}
 if(w.mode==='infected'){if(w.infected?.phase==='prep'&&w.time+1e-8>=w.infected.prepUntil)startInfection(w,random);const result=infectedOutcome(w);if(result){finishRound(w,result.reason,result.team);return;}}else if(w.time-w.round+1e-8>=ROUND_SECONDS){finishRound(w,'time');return;}
 if(reachedLimit(w)){finishRound(w,'kills');return;}
 for(let p of w.players.values()){if(p.hp<=0){if(w.mode!=='infected'&&w.time>=p.dead)reset(w,p);continue;}if(w.mode==='infected'&&p.convertedAt===w.time)continue;let i=w.time-p.lastInput>.35?cleanInput({yaw:p.yaw,pitch:p.pitch,gun:p.gun,crouch:p.crouch}):p.input;if(p.zombie)i={...i,gun:1,aim:false,reload:false,crouch:false};p.yaw=i.yaw;p.pitch=i.pitch;p.aim=i.aim&&i.gun===0;p.bloom=recoverBloom(p.bloom||0,dt);p.cool=Math.max(0,p.cool-dt);if(p.gun!==i.gun){p.gun=i.gun;p.reload=0;p.cool=Math.max(p.cool,.25);}if(p.reload>0){p.reload=Math.max(0,p.reload-dt);if(!p.reload)p.ammo[p.gun]=GUNS[p.gun].mag;}if(!GUNS[p.gun].melee&&(i.reload||p.ammo[p.gun]===0)&&!p.reload&&p.ammo[p.gun]<GUNS[p.gun].mag)p.reload=GUNS[p.gun].reload;const oldX=p.x,oldY=p.y,oldZ=p.z;move(p,i,dt);if(p.zombie)tickZombie(p,w.time,dt,Math.hypot(p.x-oldX,p.y-oldY,p.z-oldZ)>.002||Math.hypot(i.x,i.z)>.1);if(i.fire)fire(w,p,random);if(w.mode==='infected'){const result=infectedOutcome(w);if(result){finishRound(w,result.reason,result.team);break;}}if(reachedLimit(w)){finishRound(w,'kills');break;}}
 if(!w.ended)separateInfected(w);
}
export function snapshot(w){let shots=w.shots.splice(0);return {type:'snapshot',accuracyVersion:ACCURACY_VERSION,mode:w.mode,mapId:w.mapId,time:w.time,roundId:w.roundId,killLimit:killLimit(w.mode),roundSeconds:w.mode==='infected'?SURVIVAL_SECONDS:ROUND_SECONDS,infected:w.mode==='infected'?(w.result?.infected||infectedState(w)):null,remaining:w.result?w.result.remaining:w.mode==='infected'?infectedRemaining(w):w.round?Math.max(0,ROUND_SECONDS-(w.time-w.round)):ROUND_SECONDS,waiting:w.players.size<(w.mode==='infected'?3:2),ended:!!w.ended,nextRoundIn:w.ended?Math.max(0,w.ended-w.time):0,result:w.result,score:w.score,feed:w.feed,shots,players:[...w.players.values()].map(({id,name,team,bot,slot,mapId,x,z,y,vy,grounded,jumpHeld,crouch,aim,bloom,yaw,pitch,hp,maxHp,zombie,alpha,slow,sprinting,kills,deaths,gun,ammo,reload,shield,dead,seq})=>({id,name,team,bot,slot,mapId,x,z,y,vy,grounded,jumpHeld,crouch,aim,bloom,yaw,pitch,hp,maxHp,zombie,alpha,slow,sprinting,kills,deaths,gun,ammo,reload,protected:shield>w.time,respawn:Math.max(0,dead-w.time),seq}))};}
