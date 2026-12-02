import {cloneGlove} from './cc0.js?v=719';
import {glovePose,gloveSocket,gripBlend,rifleGloveFit,supportArmTuning} from './hand-pose.js?v=721';
import {makeFittedKnifeHand,FITTED_WRIST} from './knife-grip-fit.js?v=718';
// Shared visual arm rig, no gameplay or server changes.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
// Only the first-person carbine support hand changes in hipfire.
export function hipSupportWeight({world=false,id=0,aim=0,reloadHand=0}={}){return world||id!==0?0:(1-smooth(aim))*(1-smooth(reloadHand));}
export function reloadCurve(p){p=clamp(p);const reach=smooth(p/.24),returnTo=smooth((p-.78)/.22);const pull=smooth((p-.24)/.23)*(1-smooth((p-.56)/.20));return {hand:reach*(1-returnTo),mag:pull,tilt:smooth(p/.18)*(1-smooth((p-.78)/.22))};}
function mesh(T,geo,mat,parent){const m=new T.Mesh(geo,mat);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;}
// Compact rounded glove built around a grip axis. Fingers curl into the palm
// instead of projecting upwards through the weapon.
function glove(T,parent,side,mats){const g=new T.Group();parent.add(g);
 const ell=(x,y,z,rx,ry,rz,m)=>{let o=mesh(T,new T.SphereGeometry(1,16,10),m,g);o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o;};
 ell(side*.025,-.002,.016,.027,.043,.023,mats.glove);
 ell(side*.037,.001,.017,.016,.033,.020,mats.pad);
 const fingers=[];for(let i=0;i<4;i++){let y=.025-i*.016;const base=ell(side*.007,y,-.018,.024,.009,.011,mats.glove),tip=ell(-side*.012,y,-.008,.011,.009,.015,mats.glove);const pad=ell(side*.026,y,-.012,.013,.008,.008,mats.pad);for(const [part,dx,dz,rz] of [[base,side*.003,.004,side*.13],[tip,side*.009,.008,side*.35],[pad,side*.002,.002,0]])fingers.push({part,rest:part.position.clone(),hip:part.position.clone().add(new T.Vector3(dx,0,dz)),rz});}g.userData.fingers=fingers;
 let thumb=ell(side*.015,.028,.002,.013,.022,.014,mats.glove);thumb.rotation.z=-side*.6;
 ell(side*.020,-.040,.022,.025,.013,.022,mats.cuff);g.userData.fallback=g.children.slice();installAnatomicalGlove(g,side);return g;
}
function installAnatomicalGlove(g,side){if(g.userData.anatomical)return;const m=cloneGlove(side);if(!m)return;for(const p of g.userData.fallback)p.visible=false;g.add(m);g.userData.anatomical=m;}
let fabric=null;
function fabricMap(T){if(fabric)return fabric;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let seed=331;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;x.fillStyle='#777b68';x.fillRect(0,0,256,256);for(let i=0;i<95;i++){let a=r()*256,b=r()*256;x.fillStyle=['#545c4b','#8b8b73','#444c40','#686e59'][i%4];x.beginPath();for(let j=0;j<7;j++){let t=j/7*Math.PI*2,k=10+r()*21;x.lineTo(a+Math.cos(t)*k,b+Math.sin(t)*k);}x.closePath();x.fill();}for(let i=0;i<13000;i++){x.fillStyle=r()<.5?'#00000018':'#ffffff14';x.fillRect(r()*256,r()*256,1,1);}fabric=new T.CanvasTexture(c);fabric.colorSpace=T.SRGBColorSpace;return fabric;}
function sleeve(T,profile,mat,root){return mesh(T,new T.LatheGeometry([[0,0],...profile,[0,1]].map(([r,y])=>new T.Vector2(r,y-.5)),16),mat,root);}
export function makeFirstPersonArms(T,{world=false,clothMap=null}={}){
 const root=new T.Group(),mats={cloth:new T.MeshStandardMaterial({color:world?0x999c8e:0xa0a293,map:clothMap||fabricMap(T),roughness:.98}),glove:new T.MeshStandardMaterial({color:0x30352f,roughness:.96}),pad:new T.MeshStandardMaterial({color:0x42483d,roughness:.93}),cuff:new T.MeshStandardMaterial({color:0x333b30,roughness:.97})};
 const pair=[];for(const side of [-1,1]){
 const upper=sleeve(T,[[.045,0],[.058,.08],[.065,.27],[.067,.47],[.061,.68],[.054,.87],[.049,1]],mats.cloth,root);
 const lower=sleeve(T,[[.047,0],[.051,.07],[.049,.16],[.052,.23],[.048,.31],[.050,.37],[.046,.46],[.047,.54],[.043,.63],[.044,.72],[.039,.81],[.037,.90],[.034,1]],mats.cloth,root);
 const elbow=mesh(T,new T.SphereGeometry(.049,14,10),mats.cloth,root),cuff=sleeve(T,[[.034,0],[.037,.12],[.037,.20],[.034,.24],[.036,.32],[.036,.82],[.034,1]],mats.cuff,root),hand=glove(T,root,side,mats);
 if(!world){upper.castShadow=false;elbow.castShadow=false;}pair.push({side,upper,lower,elbow,cuff,hand});}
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
 const hipSupport=hipSupportWeight({world,id,aim,reloadHand:c.curve.hand});
 const leftTarget=left.clone();leftTarget.addScaledVector(new T.Vector3(.010,.026,-.055),hipSupport);if(id===0)leftTarget.lerp(mag.clone().add(c.offset),c.curve.hand);
 const q=arms.getWorldQuaternion(new T.Quaternion()).invert().multiply(weapon.getWorldQuaternion(new T.Quaternion()));
 for(const arm of arms.userData.pair){const s=arm.side,isRight=s===1;installAnatomicalGlove(arm.hand,s);const anatomical=arm.hand.userData.anatomical;
 const wantsKnifeFit=!!(isRight&&id===1&&weapon.userData.importedKnife&&weapon.userData.gloveSockets?.right&&anatomical);
 if(wantsKnifeFit&&!arm.hand.userData.knifeFit){const m=makeFittedKnifeHand(T,anatomical);if(m){arm.hand.add(m);arm.hand.userData.knifeFit=m;}}
 const knifeFit=arm.hand.userData.knifeFit,useKnifeFit=!!(wantsKnifeFit&&knifeFit);
 let knifeScale=1;
 if(knifeFit){knifeFit.visible=useKnifeFit;if(anatomical)anatomical.visible=!useKnifeFit;}
 if(useKnifeFit){knifeScale=weapon.getWorldScale(new T.Vector3()).x/Math.max(.001,arms.getWorldScale(new T.Vector3()).x);knifeFit.scale.setScalar(knifeScale);}
 // Do not leak carbine mesh scale into the knife or the fallback pose.
 const isRifleFit=!!(anatomical&&id===0&&weapon.userData.imported&&weapon.userData.gloveSockets);
 const rifleFit=isRifleFit?rifleGloveFit({side:s,reloadHand:c.curve.hand,railWidth:weapon.userData.gloveRailWidth,railHeight:weapon.userData.gloveRailHeight,modelScale:weapon.getWorldScale(new T.Vector3()).x/Math.max(.001,arms.getWorldScale(new T.Vector3()).x)}):null;
 if(anatomical){if(rifleFit)anatomical.scale.set(...rifleFit.scale);else anatomical.scale.setScalar(1);}
 let target=rel(T,weapon,arms,isRight?right:leftTarget);
 if(id===1&&!isRight){target=world?new T.Vector3(-.22,.13,-.14):new T.Vector3(-.29,-.29,-.36);target.y+=Math.sin(phase)*.018*sprint;}
 const ads=world?0:clamp(aim);const shoulder=world?new T.Vector3(s*.22,.38,.015):new T.Vector3(s*(.29-.025*ads),-.46+.025*ads,.12);
 const supportTune=rifleFit&&!isRight?supportArmTuning({side:s,id,reloadHand:c.curve.hand,world,aim}):null;
 if(supportTune)shoulder.add(new T.Vector3(...supportTune.shoulder));
 const handQ=q.clone();if(!isRight){const support=new T.Quaternion().setFromEuler(new T.Euler(id===0?-1.03:-.30, id===0?-.12:0,id===0?.56:.30));const hipGrip=new T.Quaternion().setFromEuler(new T.Euler(-1.58,-.18,1.02));support.slerp(hipGrip,hipSupport);const reloadGrip=new T.Quaternion().setFromEuler(new T.Euler(-.38,0,.24));support.slerp(reloadGrip,id===0?c.curve.hand:0);handQ.multiply(support);}else if(id===1)handQ.multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)));
 // For anatomical hands align the modeled aperture rather than the old palm origin.
 // The support pose rotates with the weapon, not with the camera.
 if(anatomical&&weapon.userData.gloveSockets&&(id===0||isRight)){
  const socket=isRight?weapon.userData.gloveSockets.right:weapon.userData.gloveSockets.left;
  if(socket){
   const blend=isRight?1:gripBlend(c.curve.hand);
   const fitQ=q.clone();
   if(id===1)fitQ.multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)));
   else if(!isRight){
    const tilt=supportTune?.palmTilt??.42;
    const x=new T.Vector3(-tilt,Math.sqrt(1-tilt*tilt),0).normalize(),y=new T.Vector3(0,0,-1),z=new T.Vector3().crossVectors(x,y).normalize();
    if(supportTune)fitQ.multiply(new T.Quaternion().setFromEuler(new T.Euler(supportTune.wristPitch,supportTune.wristYaw,0,'YXZ')));
    fitQ.multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)));
   }
   const visualSocket=supportTune?socket.clone().add(new T.Vector3(...supportTune.contact)):socket;
   const contact=rel(T,weapon,arms,visualSocket);
   const fitTarget=useKnifeFit?contact:contact.sub(new T.Vector3(...(rifleFit?.socket||gloveSocket(s))).applyQuaternion(fitQ));
   target.lerp(fitTarget,blend);handQ.slerp(fitQ,blend);
  }
 }
 const wristOffset=useKnifeFit?new T.Vector3(...FITTED_WRIST).multiplyScalar(knifeScale):rifleFit?new T.Vector3(...rifleFit.wrist):anatomical?new T.Vector3(s*.035,0,.069):new T.Vector3(s*.018,-.042,.020);
 if(supportTune)wristOffset.add(new T.Vector3(...supportTune.wrist));
 const wrist=target.clone().add(wristOffset.applyQuaternion(handQ));
 const elbow=world?shoulder.clone().lerp(wrist,.52).add(new T.Vector3(s*.045,-.095,.035)):shoulder.clone().lerp(wrist,.49).add(new T.Vector3(s*(.055-.018*ads),-.10-.025*ads,.035));
 if(rifleFit&&!isRight){elbow.y+=rifleFit.elbowLift*(world?.65:1);elbow.x-=.008*rifleFit.blend;if(supportTune)elbow.add(new T.Vector3(...supportTune.elbow));}
 segment(T,arm.upper,shoulder,elbow);segment(T,arm.lower,elbow,wrist);if(!world){arm.upper.scale.x=arm.upper.scale.z=.92;arm.lower.scale.x=arm.lower.scale.z=.90;}arm.elbow.position.copy(elbow);segment(T,arm.cuff,wrist.clone().lerp(elbow,.15),wrist);
 arm.hand.position.copy(target);arm.hand.quaternion.copy(handQ);
 if(anatomical){const weights=glovePose({side:s,id,aim,reloadHand:c.curve.hand,world});anatomical.morphTargetInfluences[0]=weights[0];anatomical.morphTargetInfluences[1]=weights[1];continue;}
 const curl=isRight?(id===1?.75:0):hipSupport;for(const finger of arm.hand.userData.fingers){finger.part.position.copy(finger.rest).lerp(finger.hip,Math.min(1,curl*1.25));finger.part.rotation.z=finger.rz*curl*1.35;}
 }
}
