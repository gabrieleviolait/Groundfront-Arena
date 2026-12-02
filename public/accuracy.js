// Fictional arena balance and HUD projection; no real-world ballistics model.
export const ACCURACY_VERSION=2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function gameSpread({gun=0,aim=false,crouch=false,moving=false,airborne=false,bloom=0}={}){
 if(gun!==0)return 0;
 const b=clamp(Number.isFinite(bloom)?bloom:0,0,1);
 if(aim)return crouch&&!airborne?0:.005+(moving?.004:0)+(airborne?.008:0)+b*.006;
 return (.022+(moving?.012:0)+(airborne?.014:0)+b*.025)*(crouch&&!airborne?.55:1);
}
export function shotBloom(bloom=0,aim=false){return clamp(bloom+(aim?.12:.30),0,1);}
export function recoverBloom(bloom=0,dt=0){return Math.max(0,bloom-1.10*Math.max(0,dt));}
export function spreadDirection(yaw,pitch,radius,random=Math.random){
 const c=Math.cos(pitch),s=Math.sin(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
 const forward=[-sy*c,s,-cy*c];
 if(radius<=0)return forward;
 const a=random()*Math.PI*2,r=Math.sqrt(random())*radius,x=Math.cos(a)*r,y=Math.sin(a)*r;
 const v=[forward[0]+cy*x+sy*s*y,forward[1]+c*y,forward[2]-sy*x+cy*s*y],n=Math.hypot(...v);
 return v.map(t=>t/n);
}
export function crosshairGap(radius,verticalFov,height){const pixels=Math.tan(radius)*height/(2*Math.tan(verticalFov*Math.PI/360));return clamp(pixels,3,Math.max(3,height*.14));}
export function visualKick(aim,crouch=false){return (aim?.030:.075)*(crouch?.65:1);}
