// Fictional arena posture, shared by simulation, prediction and presentation.
import {isGrounded} from './platforms.js?v=747';
export const STANDING_EYE=1.65,CROUCH_DROP=.56;
export const stanceDrop=p=>p?.crouch?CROUCH_DROP:0;
export const eyeHeight=p=>STANDING_EYE-stanceDrop(p)+(p?.y||0);
export const crouchAllowed=(p,i)=>i?.crouch===true&&isGrounded(p);
export function movementSpeed(i,crouch=false){
 const knife=i.gun===1;
 if(crouch)return knife?2.75:i.aim?1.65:2.2;
 return knife?(i.sprint&&!i.fire?9:5.875):(i.aim?2.65:i.sprint&&!i.fire?7.2:4.7);
}
export function stanceHitbox(p){const y=p.y||0,drop=stanceDrop(p);return {floor:y,neck:y+1.48-drop,top:y+1.83-drop};}
export function crouchPose(blend){const t=Math.max(0,Math.min(1,blend));return {drop:CROUCH_DROP*t,thigh:1.36*t,shin:-2.54*t};}
