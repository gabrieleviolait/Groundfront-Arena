// Server-owned population of fictional arena matches. No client can create bots.
import {makeWorld,spawn,reset,step,snapshot,LIMIT,TICK} from './sim.js?v=753';
import {makeBotState,updateBot,updatePrepBot,selectVisibleEnemy,canPerceive} from './bot.js?v=757';
export function makeOnlineMatch(mode='tdm',slots=LIMIT,mapId='industrial-yard'){
 if(!Number.isInteger(slots)||slots<(mode==='infected'?4:2)||slots>LIMIT||slots%2)throw new Error('Invalid slot count');
 return {...makeWorld(mode,mapId),slots,botSerial:0,brains:new Map(),joinSerial:0};
}
export function humanCounts(w){const n=[0,0];for(const p of w.players.values())if(!p.bot)n[p.team]++;return n;}
const humans=w=>[...w.players.values()].filter(p=>!p.bot);
const names=['Alpha','Bravo','Charlie','Delta','Echo','Foxtrot','Ghost','Hunter','Iron','Jade','Kilo','Lima','Mako','Nova','Orion','Raven'];
function addBot(w,slot){
 const p=spawn(w,'bot-'+(++w.botSerial),'BOT '+names[slot%names.length],{team:slot%2,bot:true,slot});
 if(p)w.brains.set(p.id,{state:makeBotState(),target:null,nextTarget:0});
 return p;
}
function inheritInfected(w,p,old){if(w.mode!=='infected'||!old)return;for(const k of ['team','hp','maxHp','zombie','alpha','gun','ammo','spawnZone','x','y','z','vy','grounded','yaw','pitch','dead','shield','slow','slowUntil','impact','stillSince','convertedAt','cool','reload','bloom','crouch'])p[k]=Array.isArray(old[k])?[...old[k]]:old[k];p.input={...p.input,gun:p.gun,yaw:p.yaw,pitch:p.pitch};}
function remove(w,id){w.players.delete(id);w.brains.delete(id);}
export function joinOnline(w,id,name){
 if(w.players.has(id)||humans(w).length>=w.slots)return null;
 let slot,old=null;
 if(!w.players.size)slot=0;
 else{
  const counts=humanCounts(w);
  const candidates=[...w.players.values()].filter(p=>p.bot).sort((a,b)=>w.mode==='tdm'?counts[a.team]-counts[b.team]||a.slot-b.slot:a.slot-b.slot);
  const bot=candidates[0];if(!bot)return null;old=bot;slot=bot.slot;remove(w,bot.id);
 }
 const p=spawn(w,id,name,{team:slot%2,slot});if(!p)return null;
 inheritInfected(w,p,old);p.joinOrder=++w.joinSerial;
 if(w.players.size===1){for(let i=0;i<w.slots;i++)if(i!==slot)addBot(w,i);}
 return p;
}
export function leaveOnline(w,id){
 const p=w.players.get(id);if(!p||p.bot)return false;
 remove(w,id);
 if(!humans(w).length){w.players.clear();w.brains.clear();w.time=0;w.round=0;w.roundId=0;w.ended=0;w.result=null;w.infected=null;w.score=[0,0];w.feed=[];w.shots=[];w.noises=[];return true;}
 const replacement=addBot(w,p.slot);inheritInfected(w,replacement,p);
 // Keep real-player team counts within one even after uneven departures.
 // Move only as many humans as needed, newest first; retain their personal score.
 if(w.mode==='tdm'){
  let counts=humanCounts(w);
  while(Math.abs(counts[0]-counts[1])>1){
   const from=counts[0]>counts[1]?0:1,to=1-from;
   const player=humans(w).filter(p=>p.team===from).sort((a,b)=>b.joinOrder-a.joinOrder)[0];
   const bot=[...w.players.values()].find(p=>p.bot&&p.team===to);
   if(!player||!bot)break;
   const oldSlot=player.slot,newSlot=bot.slot;
   remove(w,bot.id);player.slot=newSlot;player.team=to;reset(w,player);addBot(w,oldSlot);
   counts=humanCounts(w);
  }
 }
 return true;
}
export function stepOnline(w,dt=TICK,random=Math.random){
 if(!humans(w).length)return;
 if(w.ended||!w.round){const before=w.roundId;step(w,dt,random);if(w.roundId!==before)for(const brain of w.brains.values()){brain.state=makeBotState();brain.target=null;brain.nextTarget=0;}return;}
 const roster=[...w.players.values()];
 for(const p of roster){
  if(!p.bot)continue;
  const brain=w.brains.get(p.id);if(!brain)continue;
  if(w.mode==='infected'&&w.infected?.phase==='prep'){updatePrepBot(w,p,brain.state,dt,random);continue;}
  let target=w.players.get(brain.target);
  if(!target||target.id===p.id||!target.hp||(w.mode!=='ffa'&&target.team===p.team)||!canPerceive(p,target)){
   target=null;brain.target=null;
  }
  if(w.time>=brain.nextTarget){
   const candidate=selectVisibleEnemy(w,p,roster);
   if(p.zombie||!target)target=candidate;
   else if(candidate&&candidate!==target){
    const d=q=>Math.hypot(q.x-p.x,(q.y||0)-(p.y||0),q.z-p.z);
    if(d(candidate)<d(target)*.74)target=candidate;
   }
   brain.target=target?.id||null;
   brain.nextTarget=w.time+(p.zombie?.25+(p.slot%5)*.035:.10+(p.slot%5)*.018);
  }
  updateBot(w,p,target||{hp:0},brain.state,dt,random);
 }
 step(w,dt,random);
}
export function onlineSnapshot(w){
 const s=snapshot(w),human=humans(w).length;
 return {...s,humans:human,bots:s.players.length-human,slots:w.slots,humanTeams:humanCounts(w)};
}
