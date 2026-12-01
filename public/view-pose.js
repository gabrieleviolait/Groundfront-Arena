// Cosmetic viewmodel alignment. The authoritative gameplay ray is unchanged.
export function sightDepth(rearZ,backZ){return Math.max(.44,Math.max(0,backZ-rearZ)+.16);}
export function sightDirection(rear,front){const x=front.x-rear.x,y=front.y-rear.y,z=front.z-rear.z,n=Math.hypot(x,y,z);return n>.00001?[x/n,y/n,z/n]:[0,0,-1];}
export function alignSight(T,sights){
 const d=sightDirection(sights.rear,sights.front),rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(...d),new T.Vector3(0,0,-1));
 const depth=sightDepth(sights.rear.z,sights.back);
 const position=new T.Vector3(0,0,-depth).sub(sights.rear.clone().applyQuaternion(rotation));
 return {position,rotation};
}
export function poseViewmodel(T,gun,{id=0,aim=0,kick=0,switchKick=0,tilt=0,swayX=0,swayY=0,bob=0,sprint=false,phase=0,moving=false,reduced=false,slash=0}={}){
 const a=id===0?Math.max(0,Math.min(1,aim)):0,hip=1-a;
 const base=new T.Vector3(id===1?.25:.215,id===1?-.30:-.295,-.52);
 const q=new T.Quaternion().setFromEuler(new T.Euler(.025,id===1?-.08:.025,-.065));
 if(id===0&&gun.userData.sights){if(!gun.userData.ads)gun.userData.ads=alignSight(T,gun.userData.sights);base.lerp(gun.userData.ads.position,a);q.slerp(gun.userData.ads.rotation,a);}
 base.y-=switchKick+.075*tilt;base.z+=kick*(1-.65*a);
 if(!reduced){base.x+=(swayX*.65+Math.cos(phase*.5)*(moving?.006:0))*hip;base.y+=(swayY*.55+bob*.48)*hip;}
 const effect=new T.Quaternion().setFromEuler(new T.Euler(kick*(.48-.38*a)+.27*tilt,0,(reduced?0:(swayX*.6+(sprint?.045:0))*hip)-.32*tilt));
 q.multiply(effect);
 if(id===1){const swing=Math.sin(Math.PI*slash);q.multiply(new T.Quaternion().setFromEuler(new T.Euler(swing*.45,-swing*.85,-swing*.12)));base.z-=swing*.15;}
 gun.position.copy(base);gun.quaternion.copy(q);
}
