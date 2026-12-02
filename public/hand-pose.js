// Cosmetic morph weights. Closed and relaxed are mutually exclusive.
const clamp=t=>Math.max(0,Math.min(1,t));
export function glovePose({side,id=0,aim=0,reloadHand=0,world=false}={}){
 const reload=clamp(reloadHand),ads=clamp(aim);
 if(id===1)return side<0?[0,.85]:[1,0];
 if(side>0)return [.68,.28];
 const openBias=world?0:.08*(1-ads);
 const closed=(world?.64:.70-.04*ads-openBias)*(1-reload);
 return [closed,(.26+openBias)*(1-reload)+.75*reload];
}

// Mesh-local center of the curled finger aperture, estimated from the GLB.
// This is an art alignment offset, not a gameplay or collision parameter.
export function gloveSocket(side){return [side*.018,0,-.008];}
export function gripBlend(reloadHand=0){const t=clamp(reloadHand);return 1-t*t*(3-2*t);}

// Cosmetic carbine fit, separate from the knife and original magazine pose.
// Local Y is the finger stack axis; X/Z span the modeled glove opening.
export function rifleGloveFit({side,reloadHand=0,railWidth=.056,railHeight=.065,modelScale=1}={}){
 const blend=side>0?1:gripBlend(reloadHand);
 const factor=Number.isFinite(modelScale)?Math.max(.5,Math.min(1.5,modelScale)):1;
 const width=Number.isFinite(railWidth)?railWidth:.056,height=Number.isFinite(railHeight)?railHeight:.065;
 const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
 const target=side>0?[1.10,1,1.16]:[limit(height/.057,1.10,1.30),1.04,limit(width/.047,1.10,1.28)];
 const scale=target.map(v=>1+(v*factor-1)*blend);
 const socket=gloveSocket(side);
 const wrist=side>0?[.035,0,.074]:[-.035,0,.074];
 return {blend,scale,socket:socket.map((v,i)=>v*scale[i]),wrist:wrist.map((v,i)=>v*scale[i]),elbowLift:side<0?.035*blend:0};
}

// Left forearm refinement only. Fade completely into the previous reload pose.
export function supportArmTuning({side,id=0,reloadHand=0,world=false,aim=0}={}){
 const weight=side<0&&id===0?gripBlend(reloadHand):0;
 const posture=world?.40:1-.72*clamp(aim);
 const extra=world?0:1-clamp(aim);
 // Screen-right shoulder and elbow, with a shallower wrist angle.
 return {
  wrist:[0,(.006-.002*extra)*weight,(.004+.002*extra)*weight],
  shoulder:[(.055*posture+.120*extra)*weight,0,0],
  elbow:[(.009+.040*posture+.130*extra)*weight,.012*weight*(world?.65:1),(.018+.028*posture+.012*extra)*weight*(world?.65:1)],
  contact:side<0&&id===0?[.002*extra,.014*extra,.002*extra]:[0,0,0],
  // Applied in weapon-local coordinates before solving the palm contact.
  wristPitch:side<0&&id===0?-.15*posture+.065*extra:0,
  wristYaw:side<0&&id===0?.26*posture-.18*extra:0,
  // In the existing basis, a larger tilt turns the glove's wrist-to-palm
  // axis upward rather than sideways. Keep ADS and remote basis unchanged.
  palmTilt:side<0&&id===0?.42+.36*extra:.42
 };
}
