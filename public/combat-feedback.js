// COMBAT_FEEDBACK: client-only corpses and lifetime streak announcements.
import {supportAt} from './platforms.js?v=747';
export const corpseSurface=p=>supportAt(p.x,p.z,p.y||0,p.mapId);
export const streakText = n => n<2?'':n===2?'Double kill!':n===3?'Triple kill!':n===4?'Quadra kill!':n===5?'Penta kill!':n===6?'Death Reapers!':'Death Reapers!+';
export const newStreak = () => ({kills:null,deaths:null,count:0});
export function advanceStreak(state,p,{waiting=false,ended=false}={}){
 const kills=Number(p.kills)||0,deaths=Number(p.deaths)||0;
 const reset=waiting||ended||p.hp<=0||state.kills===null||kills<state.kills||deaths!==state.deaths;
 const count=reset?0:state.count+Math.max(0,kills-state.kills);
 const announce=!reset&&count>state.count?streakText(count):'';
 return {state:{kills,deaths,count},announce,reset};
}
export const hasReaperSkull=count=>count>=6;
function reaperSkull(){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','reaper-skull');const paths=[['M32 3C15 3 6 14 6 28c0 11 6 16 13 19v11h26V47c7-3 13-8 13-19C58 14 49 3 32 3Z','currentColor'],['M13 25l5-6 10 5-2 10-10 1-3-10Zm38 0-5-6-10 5 2 10 10 1 3-10ZM32 35l-5 8h10l-5-8ZM23 48h4v10h-4Zm7 0h4v10h-4Zm7 0h4v10h-4Z','#151916']];for(const [d,fill] of paths){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill',fill);svg.append(p);}return svg;}
let banner=null,timer=null,animation=null;
export function clearStreakBanner(){clearTimeout(timer);animation?.cancel();animation=null;if(banner)banner.hidden=true;}
export function showStreakBanner(parent,message,count){
 if(!message)return;
 if(!banner||!banner.isConnected){
  banner=document.createElement('div');banner.id='killstreak-announcement';banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');
  Object.assign(banner.style,{position:'fixed',top:'23%',left:'50%',transform:'translateX(-50%)',zIndex:'100',pointerEvents:'none',textAlign:'center',fontFamily:'inherit',fontWeight:'900',fontSize:'clamp(23px,4.2vw,52px)',letterSpacing:'.06em',whiteSpace:'nowrap',textShadow:'0 2px 6px #000, 0 0 20px #000',lineHeight:'1.2'});parent.append(banner);
 }
 clearStreakBanner();banner.hidden=false;banner.style.color=count>=6?'#ff785f':count>=4?'#ffd18a':'#f6f7ee';banner.replaceChildren();if(hasReaperSkull(count))banner.append(reaperSkull());const label=document.createElement('span');label.textContent=message;banner.append(label);
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&banner.animate)animation=banner.animate([{opacity:0,transform:'translateX(-50%) scale(.94)'},{opacity:1,transform:'translateX(-50%) scale(1)',offset:.15},{opacity:1,offset:.77},{opacity:0}],{duration:2100,easing:'ease-out'});
 timer=setTimeout(clearStreakBanner,2100);
}
export function corpseProgress(elapsed){const t=Math.max(0,Math.min(1,elapsed/360));return t*t*(3-2*t);}
// Freeze the visible operator on the death snapshot until the server respawns it.
export function syncCorpse(actor,p,now){
 const u=actor.userData;
 if(p.hp>0){
  if(u.zombieArms)u.zombieArms.rotation.x=0;
  if(u.corpse){delete u.corpse;actor.position.set(p.x,p.y||0,p.z);actor.rotation.set(0,p.yaw,0,'YXZ');}
  actor.visible=true;return;
 }
 if(!u.corpse){u.corpse={at:now,x:p.x,z:p.z,y:p.y||0,floor:corpseSurface(p),yaw:p.yaw||0};actor.position.set(p.x,p.y||0,p.z);}
 actor.visible=true;if(u.weapon?.userData?.flash)u.weapon.userData.flash.visible=false;
}
export function poseCorpse(actor,now){
 const d=actor.userData.corpse;if(!d)return false;
 const k=corpseProgress(now-d.at);
 actor.position.set(d.x,d.y*(1-k)+(d.floor+.23)*k,d.z);
 actor.rotation.set(1.48*k,d.yaw,.07*k,'YXZ');if(actor.userData.zombieArms)actor.userData.zombieArms.rotation.x=-1.42*k;
 return true;
}
