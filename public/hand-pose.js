// Cosmetic morph weights. Closed and relaxed are mutually exclusive.
const clamp=t=>Math.max(0,Math.min(1,t));
export function glovePose({side,id=0,aim=0,reloadHand=0,world=false}={}){
 const reload=clamp(reloadHand),ads=clamp(aim);
 if(id===1)return side<0?[0,.85]:[1,0];
 if(side>0)return [.88,0];
 const closed=(world?.90:.98-.06*ads)*(1-reload);
 return [closed,.75*reload];
}

// Mesh-local center of the curled finger aperture, estimated from the GLB.
// This is an art alignment offset, not a gameplay or collision parameter.
export function gloveSocket(side){return [side*.018,0,-.008];}
export function gripBlend(reloadHand=0){const t=clamp(reloadHand);return 1-t*t*(3-2*t);}
