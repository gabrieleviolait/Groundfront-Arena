// Cosmetic keyframes for the fictional game's knife viewmodel.
export const KNIFE_ANIMATION_MS=420;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
const frames=[
 {t:0,x:0,y:0,z:0,pitch:1.36,yaw:0,roll:-.18},
 {t:.23,x:-.41,y:.12,z:-.045,pitch:1.08,yaw:.52,roll:.38},
 {t:.60,x:.14,y:-.19,z:-.12,pitch:.16,yaw:-.58,roll:-.70},
 {t:1,x:0,y:0,z:0,pitch:1.36,yaw:0,roll:-.18}
];
export function knifeKeyframe(progress=0){
 const t=clamp(progress);
 let i=0;while(i<frames.length-2&&t>frames[i+1].t)i++;
 const a=frames[i],b=frames[i+1],w=ease((t-a.t)/(b.t-a.t)),out={};
 // Preserve exact keyframe values at either end (avoid floating-point drift).
 if(t===a.t||t===b.t){const {t:time,...pose}=t===a.t?a:b;return pose;}
 for(const k of ['x','y','z','pitch','yaw','roll'])out[k]=a[k]+(b[k]-a[k])*w;
 return out;
}
export function knifeProgress(remainingMs){return remainingMs>0?clamp(1-remainingMs/KNIFE_ANIMATION_MS):0;}
export function poseKnife(T,gun,{slash=0,phase=0,moving=false,sprint=false,reduced=false,switchKick=0,swayX=0,swayY=0}={}){
 const k=knifeKeyframe(slash),motion=reduced?0:Number(moving),pace=sprint?1:.6;
 gun.position.set(.255+k.x+motion*Math.sin(phase*.5)*.010*pace+swayX*.35,-.30+k.y-switchKick+motion*Math.sin(phase)*.012*pace+swayY*.35,-.56+k.z);
 gun.quaternion.setFromEuler(new T.Euler(k.pitch,k.yaw,k.roll,'YXZ'));
}
