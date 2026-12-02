// Cosmetic morph weights. Closed and relaxed are mutually exclusive.
const clamp=t=>Math.max(0,Math.min(1,t));
export function glovePose({side,id=0,aim=0,reloadHand=0,world=false}={}){
 const reload=clamp(reloadHand),ads=clamp(aim);
 if(id===1)return side<0?[0,.85]:[.85,0];
 if(side>0)return [.45,0];
 const closed=(world?.64:.80-.22*ads)*(1-reload);
 return [closed,.75*reload];
}
