// Fictional Infected arena rules, shared by server and browser.
import {blockedAt,isGrounded,supportAt} from './platforms.js?v=747';
export const PREP_SECONDS=20,SURVIVAL_SECONDS=150,INFECTION_BONUS=30,ALPHA_HP=400,ZOMBIE_HP=250,ZOMBIE_DAMAGE_MULTIPLIER=.5,ZOMBIE_MELEE_RANGE=2.25,ZOMBIE_MELEE_HALF_ANGLE=55*Math.PI/180,REGEN_DELAY=5,REGEN_RATE=25;
export const validModeMap=(mode,map)=>['tdm','ffa'].includes(mode)||mode==='infected'&&map==='steel-maze';
export function resetInfectedPlayer(p){Object.assign(p,{zombie:false,alpha:false,maxHp:100,sprinting:false,stillSince:null,slow:1,slowUntil:0,impact:0,pushX:0,pushZ:0,convertedAt:-1});}
export function beginInfected(w){w.infected={phase:'prep',prepUntil:w.time+PREP_SECONDS,deadline:null,conversions:0};}
export function turnZombie(w,p,alpha=false){
 Object.assign(p,{zombie:true,alpha,team:1,hp:alpha?ALPHA_HP:ZOMBIE_HP,maxHp:alpha?ALPHA_HP:ZOMBIE_HP,sprinting:false,gun:1,aim:false,crouch:false,reload:0,cool:.35,shield:0,dead:0,bloom:0,stillSince:w.time,slow:1,slowUntil:0,impact:0,pushX:0,pushZ:0,convertedAt:w.time});
 // Retain a low posture under low geometry until the zombie can stand safely.
 p.crouch=blockedAt(p.x,p.z,p.y||0,1.83,p.mapId)&&!blockedAt(p.x,p.z,p.y||0,1.27,p.mapId);
 p.input={...p.input,fire:false,aim:false,reload:false,crouch:false,gun:1};
 if(!alpha){w.infected.deadline+=INFECTION_BONUS;w.infected.conversions++;}
}
export function startInfection(w,random=Math.random){
 if(w.infected?.phase!=='prep')return false;
 const pool=[...w.players.values()].filter(p=>p.hp>0);
 if(pool.length<3)return false;
 w.infected.phase='active';w.infected.deadline=w.time+SURVIVAL_SECONDS;
 for(const p of pool)p.shield=0;
 for(let i=0;i<2;i++){const n=Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)));turnZombie(w,pool.splice(n,1)[0],true);}
 return true;
}
export function infectedCounts(w){let survivors=0,zombies=0,eliminated=0;for(const p of w.players.values()){if(p.zombie){if(p.hp>0)zombies++;else eliminated++;}else if(p.hp>0)survivors++;}return {survivors,zombies,eliminated};}
export function infectedOutcome(w){if(w.infected?.phase!=='active')return null;const c=infectedCounts(w);if(!c.survivors)return {team:1,reason:'all-infected'};if(!c.zombies)return {team:0,reason:'zombies-eliminated'};if(w.time+1e-8>=w.infected.deadline)return {team:0,reason:'survived'};return null;}
export function infectedRemaining(w){return w.infected?.phase==='active'?Math.max(0,w.infected.deadline-w.time):SURVIVAL_SECONDS;}
export function infectedState(w){return {...infectedCounts(w),phase:w.infected?.phase||'prep',prepRemaining:w.infected?.phase==='prep'?Math.max(0,w.infected.prepUntil-w.time):0,conversions:w.infected?.conversions||0};}
export const ZOMBIE_WALK_SPEED=4.7*1.5,ZOMBIE_SPRINT_SPEED=7.2*1.5;
export function zombieSpeed(p,sprint=false){return (sprint?ZOMBIE_SPRINT_SPEED:ZOMBIE_WALK_SPEED)*Math.max(.35,Math.min(1,p.slow??1));}
export function zombieImpact(p,time,damage,dir){
 p.stillSince=time;p.slowUntil=time+.5;p.slow=Math.max(.35,(p.slow??1)-.15);p.impact=Math.min(150,(p.impact||0)+damage);
 if(p.impact>=75){const n=Math.hypot(dir[0],dir[2])||1;p.pushX=(p.pushX||0)+dir[0]/n*.42;p.pushZ=(p.pushZ||0)+dir[2]/n*.42;p.impact-=75;}
}
export function tickZombie(p,time,dt,moved){
 if(!p.zombie||!p.hp)return;
 if(moved)p.stillSince=time;
 if(time>=p.slowUntil)p.slow=Math.min(1,p.slow+dt*1.8);
 p.impact=Math.max(0,p.impact-dt*42);
 if(p.stillSince==null)p.stillSince=time;
 if(time-p.stillSince+1e-8>=REGEN_DELAY)p.hp=Math.min(p.maxHp,p.hp+REGEN_RATE*dt);
}

export function zombieLowPosture(p){return blockedAt(p.x,p.z,p.y||0,1.83,p.mapId)&&!blockedAt(p.x,p.z,p.y||0,1.27,p.mapId);}
export function separateInfected(w){
 if(w.mode!=='infected')return;
 const live=[...w.players.values()].filter(p=>p.hp>0);
 const nudge=(p,dx,dz)=>{
  const x=p.x+dx,z=p.z+dz,y=p.y||0;
  if(blockedAt(x,z,y,p.crouch?1.27:1.83,p.mapId))return false;
  if(isGrounded(p)&&Math.abs(supportAt(x,z,y,p.mapId)-y)>.23)return false;
  p.x=x;p.z=z;return true;
 };
 for(let pass=0;pass<3;pass++)for(let a=0;a<live.length;a++)for(let b=a+1;b<live.length;b++){
  const p=live[a],q=live[b];if(Math.abs((p.y||0)-(q.y||0))>.9)continue;
  let dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz);if(dist>=.72)continue;
  if(dist<1e-6){const angle=(a*7+b*13)*2.399963;dx=Math.cos(angle);dz=Math.sin(angle);}else{dx/=dist;dz/=dist;}
  const push=(.72-dist+.001)/2;
  const left=nudge(p,-dx*push,-dz*push),right=nudge(q,dx*push,dz*push);
  if(!left&&right)nudge(q,dx*push,dz*push);
  if(!right&&left)nudge(p,-dx*push,-dz*push);
  if(!left&&!right){nudge(p,-dz*push,dx*push);nudge(q,dz*push,-dx*push);}
 }
}
