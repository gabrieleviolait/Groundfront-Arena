// Shared visual arm rig, no gameplay or server changes.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export function reloadCurve(p){p=clamp(p);const reach=smooth(p/.24),returnTo=smooth((p-.78)/.22);const pull=smooth((p-.24)/.23)*(1-smooth((p-.56)/.20));return {hand:reach*(1-returnTo),mag:pull,tilt:smooth(p/.18)*(1-smooth((p-.78)/.22))};}
function mesh(T,geo,mat,parent){const m=new T.Mesh(geo,mat);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;}
function glove(T,parent,side,mats){const g=new T.Group();parent.add(g);
 const ell=(x,y,z,rx,ry,rz,m)=>{let o=mesh(T,new T.SphereGeometry(1,12,8),m,g);o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o;};
 // Flattened palm, individual curled fingers, thumb and knuckle protection.
 ell(side*.019,-.002,.013,.032,.047,.021,mats.glove);
 for(let i=0;i<4;i++){const y=.027-i*.018;let f=ell(-side*.004,y,-.022,.029,.010,.013,mats.glove);f.rotation.y=side*.28;ell(-side*.029,y,-.006,.010,.010,.020,mats.glove);ell(side*.041,y,.003,.008,.007,.012,mats.pad);}
 let thumb=ell(side*.025,.032,-.023,.014,.026,.014,mats.glove);thumb.rotation.z=-side*.60;
 ell(side*.043,.008,.012,.008,.028,.022,mats.pad);ell(side*.018,-.042,.016,.028,.013,.024,mats.cuff);return g;
}
export function makeFirstPersonArms(T,{world=false,clothMap=null}={}){
 const root=new T.Group(),mats={cloth:new T.MeshStandardMaterial({color:0x626956,map:clothMap,roughness:.95}),glove:new T.MeshStandardMaterial({color:0x353a34,roughness:.95}),pad:new T.MeshStandardMaterial({color:0x50574c,roughness:.88}),cuff:new T.MeshStandardMaterial({color:0x41483c,roughness:.95})};
 const pair=[];for(const side of [-1,1]){const upper=mesh(T,new T.CylinderGeometry(.056,.067,1,14,3),mats.cloth,root),lower=mesh(T,new T.CylinderGeometry(.040,.054,1,14,3),mats.cloth,root),elbow=mesh(T,new T.SphereGeometry(.052,12,8),mats.cloth,root),cuff=mesh(T,new T.CylinderGeometry(.043,.047,1,12),mats.cuff,root),hand=glove(T,root,side,mats);pair.push({side,upper,lower,elbow,cuff,hand});}
 root.userData.pair=pair;root.userData.world=world;return root;
}
function segment(T,obj,a,b){const dir=b.clone().sub(a);obj.position.copy(a).lerp(b,.5);obj.scale.set(1,Math.max(.001,dir.length()),1);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());}
function rel(T,from,to,v){return to.worldToLocal(from.localToWorld(v.clone()));}
export function animateMagazine(T,gun,progress){
 const c=reloadCurve(progress),mag=gun.userData.magazine,rest=gun.userData.magRest;
 const offset=new T.Vector3(0,-.21*c.mag,.055*c.mag);
 if(mag&&rest){mag.position.copy(rest);mag.updateMatrixWorld(true);gun.updateMatrixWorld(true);const p=mag.getWorldPosition(new T.Vector3());const local=gun.worldToLocal(p.clone()).add(offset);mag.position.copy(mag.parent.worldToLocal(gun.localToWorld(local)));mag.updateMatrixWorld(true);}
 return {curve:c,offset};
}
export function poseArmsForWeapon(T,arms,weapon,{id=0,reload=0,aim=0,sprint=0,phase=0}={}){
 if(!weapon.userData.grips)return;const {right,left,mag}=weapon.userData.grips;
 const c=animateMagazine(T,weapon,reload),world=arms.userData.world;
 const leftTarget=left.clone();if(id===0)leftTarget.lerp(mag.clone().add(c.offset),c.curve.hand);
 const q=arms.getWorldQuaternion(new T.Quaternion()).invert().multiply(weapon.getWorldQuaternion(new T.Quaternion()));
 for(const arm of arms.userData.pair){const s=arm.side,isRight=s===1;let target=rel(T,weapon,arms,isRight?right:leftTarget);
 if(id===1&&!isRight){target=world?new T.Vector3(-.22,.13,-.14):new T.Vector3(-.29,-.29,-.36);target.y+=Math.sin(phase)*.018*sprint;}
 const shoulder=world?new T.Vector3(s*.225,.39,0):new T.Vector3(s*.22,-.38,.13);
 const wrist=target.clone().add(new T.Vector3(s*.026,-.034,.052).applyQuaternion(q));
 const elbow=shoulder.clone().lerp(wrist,.49).add(new T.Vector3(s*(world?.078:.10),world?-.12:-.14,.055));
 segment(T,arm.upper,shoulder,elbow);segment(T,arm.lower,elbow,wrist);arm.elbow.position.copy(elbow);segment(T,arm.cuff,wrist.clone().lerp(elbow,.15),wrist);
 arm.hand.position.copy(target);arm.hand.quaternion.copy(q);if(!isRight)arm.hand.rotateZ(Math.PI/2*(id===0?.85:.30));if(id===1&&isRight)arm.hand.rotateX(-.30);
 }
}
