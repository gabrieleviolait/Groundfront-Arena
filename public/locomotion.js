// Procedural two-link foot trajectory for the original operator rig.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const TAU=Math.PI*2;
export function gaitFoot(phase,motion,crouch=0,air=false,vy=0){
 const m=clamp(motion,0,1),c=clamp(crouch,0,1);
 if(air)return {z:-.09-.07*clamp(vy/5,-1,1),lift:.15,hip:.88};
 const t=((phase/TAU)%1+1)%1, stride=.23*m*(1-.45*c);
 // Stance phase travels backward; swing returns forward with raised toes.
 const swing=t>.60,u=swing?(t-.60)/.40:t/.60;
 const z=swing?stride*Math.cos(Math.PI*u):-stride+2*stride*u;
 const lift=swing?Math.sin(Math.PI*u)*.13*m*(1-.35*c):0;
 return {z,lift,hip:.88-.56*c};
}
export function legAngles(hip,z,lift){
 const upper=.38,lower=.38,ankle=.12+lift;
 const dy=Math.max(.035,hip-ankle),forward=-z;
 const d=clamp(Math.hypot(dy,forward),.08,upper+lower-.0001);
 const bend=Math.acos(clamp((d*d-upper*upper-lower*lower)/(2*upper*lower),-1,1));
 const thigh=Math.atan2(forward,dy)+Math.acos(clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1));
 return {thigh,shin:-bend,foot:bend-thigh};
}
