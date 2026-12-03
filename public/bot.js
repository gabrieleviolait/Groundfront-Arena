import {rayBox,cleanInput,move} from './sim.js?v=742';
import {eyeHeight} from './stance.js?v=737';
import {blockedAt,supportAt,isGrounded} from './platforms.js?v=737';
import {getMap} from './maps.js?v=737';
import {route,walkSegment,roamRoute} from './bot-navigation.js?v=742';
export {route};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const height=p=>p.y||0;
const angle=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
export function visible(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,dy=eyeHeight(b)-eyeHeight(a),d=Math.hypot(dx,dz,dy);
  if(d<.001)return true;
  return !getMap(a.mapId||b.mapId).boxes.some(([x,z,w,l,h,bottom=0])=>rayBox([a.x,eyeHeight(a),a.z],[dx/d,dy/d,dz/d],[x-w/2,bottom,z-l/2],[x+w/2,h,z+l/2])<d-.015);
}
export function canPerceive(a,b){
 if(!a?.hp||!b?.hp||a===b)return false;
 const d=distance(a,b),dy=eyeHeight(b)-eyeHeight(a);
 if(Math.hypot(d,dy)>(a.zombie?32:42))return false;
 if(d>.15&&Math.abs(wrap(angle(a,b)-a.yaw))>Math.PI*70/180)return false;
 if(Math.abs(Math.atan2(dy,Math.max(.15,d))-(a.pitch||0))>Math.PI*65/180)return false;
 return visible(a,b);
}
export function selectVisibleEnemy(world,bot,roster=world.players.values()){
 let best=null,score=Infinity;
 for(const p of roster){
  if(p===bot||p.id===bot.id||!p.hp||(world.mode!=='ffa'&&p.team===bot.team))continue;
  const d=Math.hypot(p.x-bot.x,height(p)-height(bot),p.z-bot.z);
  if(d<score&&canPerceive(bot,p)){score=d;best=p;}
 }
 return best;
}
export function makeBotState(){return {path:[],kind:null,nextRoute:0,nextStrafe:0,strafe:1,seenAt:Infinity,nextFire:0,burst:0,roamUntil:0,avoidUntil:0,stuck:0,last:null,targetId:null,role:null};}
function clearPath(s){s.path=[];s.kind=null;s.nextRoute=0;s.roamUntil=0;}
function stop(world,bot){bot.input=cleanInput({yaw:bot.yaw,gun:bot.zombie?1:0});bot.lastInput=world.time;}
function advancePath(bot,s){while(s.path.length&&distance(bot,s.path[0])<.34&&Math.abs(height(bot)-height(s.path[0]))<.42)s.path.shift();}
function progress(world,bot,s,dt){
 if(s.last&&s.last.requested&&distance(bot,s.last)<.025&&Math.abs(height(bot)-s.last.y)<.06)s.stuck+=dt;
 else s.stuck=Math.max(0,s.stuck-dt*2);
 if(s.stuck>.65){clearPath(s);s.avoidUntil=world.time+1.6+(bot.slot||0)%5*.17;s.stuck=0;}
 s.last={x:bot.x,z:bot.z,y:height(bot),requested:false};
}
function wander(world,bot,s,random){
 advancePath(bot,s);
 if(s.kind!=='roam'||!s.path.length||world.time>=s.roamUntil){
  if(s.kind==='roam'&&world.time<s.nextRoute&&!s.path.length)return null;
  s.kind='roam';s.path=roamRoute(bot,random);s.nextRoute=world.time+.55;s.roamUntil=world.time+8+random()*5;
  advancePath(bot,s);
 }
 return s.path[0]||null;
}
function crowdAhead(world,bot,probe){
 for(const p of world.players.values()){
  if(p===bot||!p.hp||Math.abs(height(p)-height(bot))>.8)continue;
  if(distance(probe,p)<.73&&distance(probe,p)<distance(bot,p)-.015)return true;
 }
 return false;
}
function drive(world,bot,s,input,dt,random){
 if(Math.hypot(input.x,input.z)>.05){
  s.last.requested=true;
  const safe=i=>{
   const probe={...bot};move(probe,i,dt);
   if(distance(bot,probe)<.01)return false;
   if(isGrounded(bot)&&!walkSegment(bot,{...probe,y:supportAt(probe.x,probe.z,height(bot)+.22,bot.mapId)}))return false;
   return world.mode!=='infected'||!crowdAhead(world,bot,probe);
  };
  if(!safe(input)){
   let found=false;
   for(const side of [s.strafe,-s.strafe]){
    const alternative=cleanInput({...input,x:side*.55,z:0,sprint:false,fire:false});
    if(safe(alternative)){input=alternative;found=true;break;}
   }
   if(!found){input.x=0;input.z=0;input.sprint=false;}
  }
 }
 bot.input=input;bot.lastInput=world.time;
}
function steer(bot,dest,dt,sprint,scale=1){
 const desired=angle(bot,dest),delta=wrap(desired-bot.yaw);
 const yaw=wrap(bot.yaw+clamp(delta,-5*dt,5*dt)),remaining=wrap(desired-yaw);
 const speed=bot.zombie?(sprint?10.8:7.05):4.7;
 const amount=Math.min(scale,distance(bot,dest)/Math.max(.001,speed*dt));
 return {yaw,x:Math.abs(remaining)<.65?-Math.sin(remaining)*amount:0,z:Math.abs(remaining)<.65?-Math.cos(remaining)*amount:0,sprint};
}
export function updateBot(world,bot,target,state,dt,random=Math.random){
 if(!bot.hp){Object.assign(state,makeBotState());stop(world,bot);return;}
 if(state.role!==!!bot.zombie){Object.assign(state,makeBotState());state.role=!!bot.zombie;}
 progress(world,bot,state,dt);
 const canSee=canPerceive(bot,target)&&(world.mode==='ffa'||target.team!==bot.team);
 const seenId=canSee?target.id:null;
 if(seenId!==state.targetId){
  clearPath(state);state.targetId=seenId;state.seenAt=canSee?world.time:Infinity;state.burst=0;state.nextFire=0;
 }
 if(canSee&&!Number.isFinite(state.seenAt))state.seenAt=world.time;
 if(!canSee){
  // Never use a hidden opponent's position, including as a fallback destination.
  if(state.kind==='chase')clearPath(state);
  state.seenAt=Infinity;state.burst=0;
 }
 if(world.time>=state.nextStrafe){state.strafe=random()>.5?1:-1;state.nextStrafe=world.time+.7+random()*.8;}
 let dest=null,combat=false,dist=Infinity,vertical=Infinity;
 if(canSee){
  dist=distance(bot,target);vertical=Math.abs(height(bot)-height(target));
  const close=bot.zombie?dist<1.35&&vertical<.8:dist<=11&&vertical<1;
  if(close){combat=true;state.kind='chase';state.path=[];}
  else if(world.time>=state.avoidUntil){
   if(state.kind!=='chase'||world.time>=state.nextRoute){
    state.kind='chase';state.path=route(bot,target);state.nextRoute=world.time+.75+(bot.slot||0)%5*.09;
    if(!state.path.length){clearPath(state);state.avoidUntil=world.time+2.5+(bot.slot||0)%5*.21;}
   }
   advancePath(bot,state);dest=state.path[0]||null;
  }
 }
 if(!dest&&!combat)dest=wander(world,bot,state,random);
 let input=cleanInput({yaw:bot.yaw,gun:bot.zombie?1:0});
 if(dest){
  const sprint=!!bot.zombie&&(canSee&&state.kind==='chase'&&dist>3.5||!canSee&&distance(bot,state.path.at(-1)||dest)>5);
  input=cleanInput({...steer(bot,dest,dt,sprint,bot.zombie?1:.82),gun:bot.zombie?1:0});
 }else if(!combat){input.yaw=wrap(bot.yaw+dt*(state.strafe||1)*1.6);}
 if(combat){
  const delta=wrap(angle(bot,target)-bot.yaw);
  input.yaw=wrap(bot.yaw+clamp(delta,-5*dt,5*dt));
  if(!bot.zombie&&Math.abs(delta)<.6){input.x=state.strafe*.42;input.z=dist<5?.35:0;}
 }
 if(canSee){
  const delta=wrap(angle(bot,target)-input.yaw);
  const aimPitch=Math.atan2(eyeHeight(target)-eyeHeight(bot)-(bot.zombie?.32:.46),Math.max(.01,dist));
  if(Math.abs(delta)<.65)input.pitch=clamp(aimPitch,-1.42,1.42);
  if(bot.zombie){
   input.fire=dist<1.8&&vertical<=1&&Math.abs(delta)<.55;
  }else{
   const fire=dist<27&&Math.abs(delta)<.09&&world.time-state.seenAt>.78&&!target.protected&&target.shield<=world.time&&world.time>=state.nextFire&&bot.cool<=.00001&&bot.reload<=0&&bot.ammo[0]>0;
   input.fire=fire;
   if(fire){input.pitch=clamp(input.pitch+(random()-.5)*.085,-1.42,1.42);state.burst++;if(state.burst>=3){state.burst=0;state.nextFire=world.time+.80+random()*.35;}else state.nextFire=world.time+.32+random()*.13;}
  }
 }
 input.reload=!bot.zombie&&bot.ammo[0]<5&&!canSee;
 drive(world,bot,state,input,dt,random);
}
export function updatePrepBot(world,bot,state,dt,random=Math.random){
 if(!bot.hp){stop(world,bot);return;}
 progress(world,bot,state,dt);
 const dest=wander(world,bot,state,random);
 const input=cleanInput(dest?{...steer(bot,dest,dt,false,.78),gun:0}:{yaw:wrap(bot.yaw+dt*1.6),gun:0});
 drive(world,bot,state,input,dt,random);
}
