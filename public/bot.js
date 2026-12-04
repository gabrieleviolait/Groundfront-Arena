import {rayBox,cleanInput,move} from './sim.js?v=753';
import {eyeHeight} from './stance.js?v=747';
import {blockedAt,supportAt,isGrounded} from './platforms.js?v=747';
import {getMap} from './maps.js?v=747';
import {route,walkSegment,roamRoute,DROP_SPEED,isCraneArea,craneClue} from './bot-navigation.js?v=749';
export {route};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const height=p=>p.y||0;
const distance3=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,height(a)-height(b));
const location=p=>({x:p.x,y:height(p),z:p.z,mapId:p.mapId});
const angle=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
export function visible(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,dy=eyeHeight(b)-eyeHeight(a),d=Math.hypot(dx,dz,dy);
  if(d<.001)return true;
  return !getMap(a.mapId||b.mapId).boxes.some(([x,z,w,l,h,bottom=0])=>rayBox([a.x,eyeHeight(a),a.z],[dx/d,dy/d,dz/d],[x-w/2,bottom,z-l/2],[x+w/2,h,z+l/2])<d-.015);
}
export function canPerceive(a,b){
 if(!a?.hp||!b?.hp||a===b)return false;
 const d=distance(a,b),dy=eyeHeight(b)-eyeHeight(a);
 if(Math.hypot(d,dy)>(a.zombie?40:75))return false;
 if(d>.15&&Math.abs(wrap(angle(a,b)-a.yaw))>Math.PI*(a.zombie?80:105)/180)return false;
 if(Math.abs(Math.atan2(dy,Math.max(.15,d))-(a.pitch||0))>Math.PI*80/180)return false;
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
export function makeBotState(){return {path:[],kind:null,nextRoute:0,nextStrafe:0,strafe:1,seenAt:Infinity,nextFire:0,burst:0,roamUntil:0,avoidUntil:0,stuck:0,last:null,targetId:null,role:null,memory:null,lastNoise:-Infinity,lastHit:null,routeGoal:null,scanUntil:0,scanPitch:0,nextScan:0,patrolLong:false,dropAction:null,lastSeenId:null,lastSeenTime:-Infinity,alertUntil:0,alertCooldown:0,searchYaw:null};}
function clearPath(s){s.path=[];s.kind=null;s.nextRoute=0;s.roamUntil=0;s.routeGoal=null;s.dropAction=null;}
function stop(world,bot){bot.input=cleanInput({yaw:bot.yaw,gun:bot.zombie?1:0});bot.lastInput=world.time;}
function advancePath(bot,s){
 while(s.path.length){
  const p=s.path[0];
  if(p.action==='drop'||p.action==='jump'){if(isGrounded(bot)&&Math.abs(height(bot)-p.y)<.035&&distance(bot,p)<.20){s.path.shift();s.dropAction=null;}else break;}
  else if(p.action==='climb'){if(height(bot)>=p.y-.025&&distance(bot,p)<.65)s.path.shift();else break;}
  else if(distance(bot,p)<(['drop','jump'].includes(s.path[1]?.action)?.12:.24)&&Math.abs(height(bot)-height(p))<.42)s.path.shift();
  else break;
 }
}
function remember(s,p,time,kind,ttl){
 const next=location(p);
 if(isCraneArea(next))ttl=Math.max(ttl,75);
 if(!s.memory||distance3(s.memory,next)>2||s.memory.kind!==kind){s.scanUntil=0;s.searchYaw=null;if(s.kind==='roam')clearPath(s);}
 s.memory={...next,kind,sourceId:p.id??p.sourceId??null,at:time,until:time+ttl};
}
function estimateNoise(bot,event,random,spread){
 // Auditory clues are approximate, not a live target reference.
 const a=random()*Math.PI*2,r=spread*(.35+random()*.65);
 const guess={...event,x:event.x+Math.cos(a)*r,z:event.z+Math.sin(a)*r};
 const clue=isCraneArea(event)?craneClue({...guess,x:clamp(guess.x,15.2,32.2),z:clamp(guess.z,-18.5,-13.5)}):null;
 return clue?{...guess,...clue}:guess;
}
function sense(world,bot,s,random,seeing){
 const hit=bot.botHit;
 if(hit&&hit!==s.lastHit){
  s.lastHit=hit;
  if((!seeing||bot.zombie&&isCraneArea(hit))&&world.time-hit.time<2){
   const clue=estimateNoise(bot,hit,random,1.4);
   const same=s.memory&&s.memory.sourceId===hit.id&&(isCraneArea(clue)&&isCraneArea(s.memory)||!bot.zombie&&distance3(clue,s.memory)<4);
   remember(s,clue,world.time,'damage',18);
   if(!same){clearPath(s);s.avoidUntil=0;}
   if(!bot.zombie&&world.time>=s.alertCooldown){s.alertUntil=world.time+.65;s.alertCooldown=world.time+1.6;}
  }
 }
 const since=s.lastNoise;let best=null,bestScore=Infinity;
 for(const n of world.noises||[]){
  if(n.time<=since||world.time-n.time>1.8||n.id===bot.id||(world.mode!=='ffa'&&n.team===bot.team))continue;
  const d=distance3(bot,n),clear=visible(bot,n);
  const reach=bot.zombie?(clear?55:29):(clear?70:36);
  if(d>reach)continue;
  const score=d+(clear?0:12);
  if(score<bestScore){bestScore=score;best={event:n,clear,d};}
 }
 s.lastNoise=world.time-1e-6;
 if(!seeing&&best&&(!s.memory||world.time>=s.memory.until||s.memory.kind==='sound'||world.time-s.memory.at>5)){
  const {event,clear,d}=best;
  remember(s,estimateNoise(bot,event,random,clear?1.5+d*.035:3+d*.09),world.time,'sound',13);
  if(!bot.zombie&&world.time>=s.alertCooldown&&Math.abs(wrap(angle(bot,s.memory)-bot.yaw))>Math.PI/3){s.alertUntil=world.time+.55;s.alertCooldown=world.time+2.2;}
 }
 if(s.memory&&world.time>=s.memory.until){s.memory=null;if(s.kind==='investigate')clearPath(s);}
}
function investigate(world,bot,s,goal,random){
 const time=world.time;
 if(time<s.avoidUntil)return null;
 advancePath(bot,s);
 if(s.kind!=='investigate'||!s.routeGoal||distance3(s.routeGoal,goal)>2&&time>=s.nextRoute&&!(isCraneArea(s.routeGoal)&&isCraneArea(goal)&&s.path.length)){
  s.kind='investigate';s.routeGoal=location(goal);
  s.path=route(bot,goal);
  // A noisy estimate may fall inside a wall or off a roof. Try nearby reachable positions.
  if(!s.path.length)for(let i=0;i<3;i++){
   const a=random()*Math.PI*2+i*2.399963;
   const p={...goal,x:goal.x+Math.cos(a)*(2+i),z:goal.z+Math.sin(a)*(2+i)};
   if(blockedAt(p.x,p.z,height(p),1.83,bot.mapId))continue;
   if(Math.abs(supportAt(p.x,p.z,height(p),bot.mapId)-height(p))>.035)continue;
   s.path=route(bot,p);if(s.path.length)break;
  }
  s.nextRoute=time+1.2+(bot.slot||0)%5*.14;
  advancePath(bot,s);
  if(!s.path.length){s.avoidUntil=time+3+(bot.slot||0)%5*.2;return null;}
 }
 return s.path[0]||null;
}
function climbInput(bot,dest,dt){
 const l=dest.ladder;
 if(Math.abs(bot.x-l.x)<.64&&Math.abs(bot.z-l.z)<.64&&height(bot)<l.high-.001)
  return cleanInput({yaw:bot.yaw,pitch:.6,climb:true,gun:bot.zombie?1:0});
 return cleanInput({...steer(bot,{x:l.x,z:l.z},dt,false,.6),gun:bot.zombie?1:0});
}
function dropInput(bot,dest,s,dt){
 // Preserve a planned descent across ticks and use real movement inputs.
 if(s.dropAction?.dest!==dest)s.dropAction={dest,started:false};
 const action=s.dropAction;
 if(!action.started&&distance(bot,dest.takeoff)>.16)return cleanInput({...steer(bot,dest.takeoff,dt,false,.6),gun:bot.zombie?1:0});
 const first=!action.started;action.started=true;
 const dx=dest.x-bot.x,dz=dest.z-bot.z,d=Math.hypot(dx,dz);
 const speed=bot.zombie?7.05*Math.max(.35,Math.min(1,bot.slow??1)):4.7;
 const amount=Math.min(1,DROP_SPEED/speed,d/Math.max(.001,speed*dt));
 const yaw=d>.02?angle(bot,dest):bot.yaw;
 return cleanInput({yaw,z:d>.025?-amount:0,jump:first&&dest.jump,gun:bot.zombie?1:0,pitch:-.5});
}
function executeDrop(world,bot,s,dest,dt){
 const input=dropInput(bot,dest,s,dt);
 if(!s.dropAction?.started){drive(world,bot,s,input,dt,Math.random);return;}
 // The navigation module has already simulated the edge with collision physics.
 s.last.requested=true;bot.input=input;bot.lastInput=world.time;
}
function progress(world,bot,s,dt){
 if(s.last&&s.last.requested&&distance(bot,s.last)<.025&&Math.abs(height(bot)-s.last.y)<.06)s.stuck+=dt;
 else s.stuck=Math.max(0,s.stuck-dt*2);
 if(s.stuck>(bot.zombie?1.05:.95)){clearPath(s);s.avoidUntil=world.time+(bot.zombie?1.6:.85)+(bot.slot||0)%5*.17;s.stuck=0;}
 s.last={x:bot.x,z:bot.z,y:height(bot),requested:false};
}
function wander(world,bot,s,random){
 advancePath(bot,s);
 if(s.kind!=='roam'||!s.path.length||world.time>=s.roamUntil){
  if(s.kind==='roam'&&world.time<s.nextRoute&&!s.path.length)return null;
  s.kind='roam';s.path=roamRoute(bot,random);s.nextRoute=world.time+.55;s.roamUntil=world.time+Math.max(10,s.path.reduce((d,p,i)=>d+distance3(i?s.path[i-1]:bot,p),0)/3)+random()*6;
  advancePath(bot,s);
 }
 return s.path[0]||null;
}
function crowdAhead(world,bot,probe){
 for(const p of world.players.values()){
  if(p===bot||p.id===bot.id||!p.hp||Math.abs(height(p)-height(bot))>.8)continue;
  if(distance(probe,p)<.73&&distance(probe,p)<distance(bot,p)-.015)return true;
 }
 return false;
}
function drive(world,bot,s,input,dt,random){
 if(input.climb){s.last.requested=true;bot.input=input;bot.lastInput=world.time;return;}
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
    const alternative=cleanInput({...input,x:side*.55,z:0,sprint:false,fire:bot.zombie?false:input.fire});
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
 if(state.dropAction?.started&&['drop','jump'].includes(state.path[0]?.action)){advancePath(bot,state);if(['drop','jump'].includes(state.path[0]?.action)){executeDrop(world,bot,state,state.path[0],dt);return;}}
 const cranePriority=bot.zombie&&state.memory&&isCraneArea(state.memory)&&height(bot)<12.7&&state.memory.until>world.time;
 const canSee=canPerceive(bot,target)&&(world.mode==='ffa'||target.team!==bot.team)&&(!cranePriority||target.id===state.memory.sourceId);
 const seenId=canSee?target.id:null;
 const soldier=!bot.zombie,fullMatch=soldier&&!!world.brains;
 if(soldier){
  // A brief obstruction does not erase reaction progress. Actual fire still requires current LOS.
  if(canSee){
   if(state.lastSeenId!==seenId||(state.targetId!==seenId&&world.time-state.lastSeenTime>.65)){
    state.seenAt=world.time;state.burst=0;state.nextFire=0;
   }
   state.lastSeenId=seenId;state.lastSeenTime=world.time;
  }else if(world.time-state.lastSeenTime>.65){state.seenAt=Infinity;state.burst=0;}
  state.targetId=seenId;
 }else{
  if(seenId!==state.targetId){state.targetId=seenId;state.seenAt=canSee?world.time:Infinity;state.burst=0;state.nextFire=0;}
  if(!canSee){state.seenAt=Infinity;state.burst=0;}
 }
 if(canSee){
  if(!Number.isFinite(state.seenAt))state.seenAt=world.time;
  if(soldier){state.scanUntil=0;state.searchYaw=null;state.avoidUntil=0;}
  remember(state,target,world.time,'visual',28);
 }
 sense(world,bot,state,random,canSee);
 if(soldier&&!canSee&&state.memory&&world.time<state.alertUntil){
  const delta=wrap(angle(bot,state.memory)-bot.yaw);
  if(Math.abs(delta)>.15){
   const yaw=wrap(bot.yaw+clamp(delta,-8*dt,8*dt));
   drive(world,bot,state,cleanInput({yaw,pitch:clamp(Math.atan2(height(state.memory)-height(bot),Math.max(.1,distance(bot,state.memory))),-1.42,1.42),gun:0}),dt,random);return;
  }
  state.alertUntil=0;
 }
 if(world.time>=state.nextStrafe){state.strafe=random()>.5?1:-1;state.nextStrafe=world.time+.7+random()*.8;}
 let dest=null,combat=false,dist=Infinity,vertical=Infinity;
 if(canSee){
  dist=distance(bot,target);vertical=Math.abs(height(bot)-height(target));
  // Humans can return fire across elevation changes; zombies must actually reach the victim.
  combat=bot.zombie?dist<1.65&&vertical<.9:(!isCraneArea(target)||height(bot)>=12.7)&&(distance3(bot,target)<=(fullMatch?40:11)||vertical>1&&distance3(bot,target)<=(fullMatch?45:27));
  if(combat){if(state.kind!=='combat')clearPath(state);state.kind='combat';}
 }
 if(!combat&&state.memory){
  if(state.kind==='combat')clearPath(state);
  if(soldier&&!canSee&&distance3(bot,state.memory)<3.2){
   // Search the last observed area before selecting a new patrol; never follow hidden coordinates.
   if(!state.scanUntil){clearPath(state);state.scanUntil=world.time+1.8;state.searchYaw=bot.yaw;}
   if(world.time<state.scanUntil){
    const sweep=wrap(state.searchYaw+state.strafe*(1.8-(state.scanUntil-world.time))*2.2);
    drive(world,bot,state,cleanInput({yaw:sweep,pitch:Math.sin(world.time*2)*.22,gun:0,reload:bot.ammo[0]<10}),dt,random);return;
   }
   state.memory=null;state.scanUntil=0;state.searchYaw=null;clearPath(state);
  }
  if(state.memory)dest=investigate(world,bot,state,state.memory,random);
  if(state.memory&&!dest&&state.kind==='investigate'&&!state.path.length&&world.time>=state.avoidUntil){
   if(distance3(bot,state.memory)<4){
    if(!state.scanUntil)state.scanUntil=world.time+2.5;
    if(world.time>=state.scanUntil){state.memory=null;clearPath(state);state.scanUntil=0;}
   }else{clearPath(state);state.avoidUntil=world.time+2;}
  }
 }
 if(!dest&&!combat&&!(state.scanUntil>world.time))dest=wander(world,bot,state,random);
 let input=cleanInput({yaw:bot.yaw,gun:bot.zombie?1:0});
 if(['drop','jump'].includes(dest?.action)){executeDrop(world,bot,state,dest,dt);return;}
 if(dest?.action==='climb'){
  input=climbInput(bot,dest,dt);drive(world,bot,state,input,dt,random);return;
 }
 if(dest){
  const sprint=!!bot.zombie&&distance3(bot,state.path.at(-1)||dest)>3.5;
  input=cleanInput({...steer(bot,dest,dt,sprint,bot.zombie?1:.82),gun:bot.zombie?1:0});
  if(world.time>=state.nextScan){state.nextScan=world.time+1.5+random()*2;state.scanPitch=(random()-.5)*.8;}
  const focus=state.memory;
  if(focus&&Math.abs(wrap(angle(bot,focus)-input.yaw))<.9)input.pitch=clamp(Math.atan2(height(focus)-height(bot),Math.max(.1,distance(bot,focus))),-1.42,1.42);
  else input.pitch=state.scanPitch;
 }else if(!combat){
  input.yaw=wrap(bot.yaw+dt*(state.strafe||1)*1.6);
  input.pitch=clamp(Math.sin(world.time*1.6+(bot.slot||0))*.65,-1.42,1.42);
 }
 if(combat){
  const delta=wrap(angle(bot,target)-bot.yaw);
  const turn=fullMatch?8.5:5;
  input.yaw=wrap(bot.yaw+clamp(delta,-turn*dt,turn*dt));
  if(!bot.zombie&&Math.abs(delta)<.6){input.x=state.strafe*.42;input.z=dist<5&&vertical<1?.35:fullMatch&&dist>18&&vertical<1?-.65:0;
   // Avoid standing still in front of a nearby opponent during a reload.
   if(fullMatch&&vertical<1&&dist<9&&(bot.reload>0||bot.ammo[0]===0)){input.z=.55;input.x=state.strafe*.5;}
  }
 }
 if(canSee){
  const delta=wrap(angle(bot,target)-input.yaw);
  const aimPitch=Math.atan2(eyeHeight(target)-eyeHeight(bot)-(bot.zombie?.32:.46),Math.max(.01,dist));
  if(Math.abs(delta)<.65)input.pitch=clamp(aimPitch,-1.42,1.42);
  if(bot.zombie){
   input.fire=dist<2.2&&vertical<=1.15&&Math.abs(delta)<.58;
  }else{
   const fire=distance3(bot,target)<(fullMatch?48:38)&&Math.abs(delta)<(fullMatch?.065:.09)&&world.time-state.seenAt>(fullMatch?.34:.78)&&!target.protected&&target.shield<=world.time&&world.time>=state.nextFire&&bot.cool<=.00001&&bot.reload<=0&&bot.ammo[0]>0;
   input.fire=fire;
   if(fullMatch&&combat&&Math.abs(delta)<.18&&dist>12)input.aim=true;
   if(fire){input.pitch=clamp(input.pitch+(random()-.5)*(fullMatch?.045:.085),-1.42,1.42);state.burst++;if(state.burst>=3){state.burst=0;state.nextFire=world.time+(fullMatch?.52:.80)+random()*.35;}else state.nextFire=world.time+(fullMatch?.24:.32)+random()*.13;}
  }
 }
 input.reload=!bot.zombie&&bot.ammo[0]<(fullMatch?9:5)&&!canSee;
 drive(world,bot,state,input,dt,random);
}
export function updatePrepBot(world,bot,state,dt,random=Math.random){
 if(!bot.hp){stop(world,bot);return;}
 progress(world,bot,state,dt);
 const dest=wander(world,bot,state,random);
 if(['drop','jump'].includes(dest?.action)){executeDrop(world,bot,state,dest,dt);return;}
 const input=dest?.action==='climb'?climbInput(bot,dest,dt):cleanInput(dest?{...steer(bot,dest,dt,false,.78),gun:0}:{yaw:wrap(bot.yaw+dt*1.6),gun:0});
 drive(world,bot,state,input,dt,random);
}
