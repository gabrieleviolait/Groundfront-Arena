// Shared arcade platform physics. Outdoor solid blocks are reachable by elevation, not a fixed height cutoff.
import {steelSupport,steelBlocked,steelGrounded,steelMove} from './steel-physics.js?v=737';
import {WALK_BOXES,SOLID_BOXES,RAY_BOXES} from './arena-layout.js?v=725';
export const PLAYER_RADIUS=.36,MAP_HALF=32,JUMP_SPEED=6.9,GRAVITY=13.5;
export const CLIMBABLE=WALK_BOXES.filter(b=>SOLID_BOXES.includes(b)||(b[4]<=1.30&&(b[5]||0)===0));
const overhead=RAY_BOXES.filter(b=>(b[5]||0)>0);
const surfaces=new Set(CLIMBABLE),EPS=1e-5;
const overlap=(x,z,[a,b,w,d],margin=PLAYER_RADIUS)=>Math.abs(x-a)<w/2+margin&&Math.abs(z-b)<d/2+margin;
export function supportAt(x,z,feet=Infinity,mapId){
 if(mapId==='steel-maze')return steelSupport(x,z,feet);
 let h=0;for(const b of CLIMBABLE)if(b[4]<=feet+EPS&&overlap(x,z,b,PLAYER_RADIUS))h=Math.max(h,b[4]);return h;
}
export function blockedAt(x,z,feet=0,height=1.83,mapId){
 if(mapId==='steel-maze')return steelBlocked(x,z,feet,height);
 if(Math.abs(x)>MAP_HALF-PLAYER_RADIUS||Math.abs(z)>MAP_HALF-PLAYER_RADIUS)return true;
 return WALK_BOXES.some(b=>overlap(x,z,b)&&(!surfaces.has(b)||feet<b[4]-EPS))||overhead.some(b=>overlap(x,z,b)&&feet<b[4]-EPS&&feet+height>b[5]+EPS);
}
export function isGrounded(p){if(p.mapId==='steel-maze')return steelGrounded(p);const y=p.y||0;return Math.abs(y-supportAt(p.x,p.z,y))<EPS&&Math.abs(p.vy||0)<EPS;}
export function advancePlatform(p,dx,dz,dt,jump,climb=false){
 if(p.mapId==='steel-maze')return steelMove(p,dx,dz,dt,jump,climb);
 const hasY=typeof p.y==='number';
 if(!hasY){if(!blockedAt(p.x+dx,p.z))p.x+=dx;if(!blockedAt(p.x,p.z+dz))p.z+=dz;return;}
 const oldY=p.y,grounded=isGrounded(p);
 p.vy=p.vy||0;
 if(jump&&grounded&&!p.jumpHeld&&!p.crouch)p.vy=JUMP_SPEED;
 p.jumpHeld=!!jump;
 const rising=p.vy>0;
 // Advance upward before horizontal motion, then resolve descending contact at the new footprint.
 let nextY=oldY;
 if(p.vy!==0||!grounded){nextY=oldY+p.vy*dt-.5*GRAVITY*dt*dt;p.vy-=GRAVITY*dt;}
 const height=p.crouch?1.27:1.83;
 // A roof or lintel stops upward travel from below, even when starting on cargo.
 if(nextY>oldY){for(const b of overhead){const cap=b[5]-height;if(overlap(p.x,p.z,b)&&oldY<=cap+EPS&&nextY>cap){nextY=Math.max(oldY,cap);p.vy=0;}}}
 const clearance=Math.max(oldY,nextY);
 if(!blockedAt(p.x+dx,p.z,clearance,height))p.x+=dx;
 if(!blockedAt(p.x,p.z+dz,clearance,height))p.z+=dz;
 const floor=supportAt(p.x,p.z,clearance);
 if(nextY<=floor+EPS&&!rising){p.y=floor;p.vy=0;}
 else if(nextY<=floor+EPS&&p.vy<=0){p.y=floor;p.vy=0;}
 else{p.y=Math.max(floor,nextY,0);if(p.y===floor&&p.vy<0)p.vy=0;}
 // Stepping beyond an edge starts a fall on the following simulation tick.
 p.grounded=isGrounded(p);
}
