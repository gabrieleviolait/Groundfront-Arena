// Adult-proportioned tactical operator, original geometry, no cartoon assets.
import {makeWeapon} from './visuals.js?v=72';
import {applyWeapon} from './cc0.js?v=72';
import {makeFirstPersonArms,poseArmsForWeapon,reloadCurve} from './fp-arms.js?v=74';
import {knifeKeyframe,knifeProgress,KNIFE_ANIMATION_MS} from './knife-pose.js?v=741';
let clothTexture;
function camo(T){if(clothTexture)return clothTexture;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let seed=917;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;x.fillStyle='#777b60';x.fillRect(0,0,256,256);for(let i=0;i<110;i++){x.fillStyle=['#505741','#9a9272','#3f493e','#656a50'][i%4];let a=rand()*256,b=rand()*256;x.beginPath();for(let j=0;j<9;j++){let t=j/9*Math.PI*2,r=8+rand()*18;x.lineTo(a+Math.cos(t)*r,b+Math.sin(t)*r);}x.closePath();x.fill();}for(let i=0;i<7500;i++){x.fillStyle=rand()<.5?'#00000012':'#ffffff12';x.fillRect(rand()*256,rand()*256,1,1);}clothTexture=new T.CanvasTexture(c);clothTexture.colorSpace=T.SRGBColorSpace;return clothTexture;}
function build(T,root){const mats={cloth:new T.MeshStandardMaterial({map:camo(T),roughness:.96}),vest:new T.MeshStandardMaterial({color:0x535846,roughness:.95}),dark:new T.MeshStandardMaterial({color:0x242925,roughness:.9}),helmet:new T.MeshStandardMaterial({color:0x545c4b,roughness:.87}),glass:new T.MeshStandardMaterial({color:0x202a2d,roughness:.27,metalness:.22}),skin:new T.MeshStandardMaterial({color:0x9a8064,roughness:.94}),tan:new T.MeshStandardMaterial({color:0x807961,roughness:.95})};
 const put=(geo,m,x,y,z,parent=root)=>{let o=new T.Mesh(geo,mats[m]||m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const ell=(x,y,z,rx,ry,rz,m,p=root)=>{let o=put(new T.SphereGeometry(1,16,12),m,x,y,z,p);o.scale.set(rx,ry,rz);return o;};
 const box=(x,y,z,w,h,d,m,p=root)=>put(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const limb=(from,to,r1,r2,m,p=root)=>{let a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),center=a.clone().add(b).multiplyScalar(.5);let o=put(new T.CylinderGeometry(r2,r1,d.length(),12,2),m,center.x,center.y,center.z,p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;};
 return {mats,ell,box,limb};
}
export function makeOperator(T,color){let g=new T.Group(),upper=new T.Group();upper.position.y=1.03;g.add(upper);let {ell,box,limb}=build(T,upper);
 // Local torso origin is at the waist. Helmet top is at 1.82 world units.
 limb([0,-.08,0],[0,.43,0],.158,.205,'cloth').scale.z=.68;
 ell(0,-.07,0,.18,.13,.115,'cloth');box(0,-.09,0,.35,.055,.25,'dark');
 ell(0,.29,-.018,.205,.235,.146,'vest');box(0,.245,-.115,.35,.32,.115,'vest');
 box(0,.36,-.18,.26,.09,.024,'tan');box(0,.23,.145,.32,.31,.10,'vest');
 for(let s of [-1,1]){ell(s*.193,.375,.012,.088,.103,.096,'cloth');box(s*.145,.29,-.167,.034,.25,.02,'tan');box(s*.18,.17,.04,.055,.16,.12,'vest');box(s*.195,.08,.08,.05,.08,.095,'dark');}
 for(let s of [-1,1]){box(s*.135,.36,-.105,.043,.21,.068,'tan');box(s*.17,.08,.045,.086,.11,.13,'vest');box(s*.254,.383,.003,.022,.065,.09,new T.MeshStandardMaterial({color,roughness:.9}));}
 for(let i=-1;i<=1;i++){box(i*.102,.15,-.186,.088,.145,.07,'vest');box(i*.102,.21,-.19,.093,.027,.073,'tan');}
 for(let j=0;j<4;j++)box(0,.12+j*.046,-.175,.32,.012,.018,'dark');
 ell(0,.25,.16,.15,.19,.09,'vest');box(0,.43,.20,.045,.13,.055,'dark');limb([.02,.46,.20],[.03,.65,.20],.008,.005,'dark');
 limb([0,.44,0],[0,.55,0],.065,.068,'cloth');ell(0,.625,-.005,.086,.113,.09,'skin');
 ell(0,.686,.012,.119,.105,.128,'helmet');ell(0,.621,-.080,.087,.033,.028,'glass');ell(0,.574,-.055,.081,.061,.053,'dark');
 for(let s of [-1,1]){ell(s*.094,.64,.008,.022,.045,.039,'dark');box(s*.087,.685,.005,.022,.028,.075,'dark');}
 box(0,.698,-.09,.076,.026,.025,'dark');
 for(let s of [-1,1]){box(s*.091,.695,.018,.025,.026,.105,'dark');ell(s*.079,.60,-.04,.013,.043,.013,'tan');box(s*.06,.31,-.183,.05,.025,.012,'dark');}box(0,.35,-.181,.095,.032,.014,'tan');box(0,.10,.19,.19,.035,.06,'dark');
 const legs=[];for(let s of [-1,1]){const leg=new T.Group();leg.position.set(s*.102,.88,0);g.add(leg);let l=build(T,leg);
 l.limb([0,0,0],[s*.012,-.38,0],.112,.083,'cloth');l.ell(s*.012,-.38,-.045,.078,.09,.053,'dark');const shin=new T.Group();shin.position.set(s*.012,-.38,0);leg.add(shin);let lower=build(T,shin);lower.limb([0,-.02,0],[s*.002,-.34,.005],.078,.057,'cloth');lower.ell(s*.002,-.39,-.045,.073,.085,.133,'dark');lower.box(s*.002,-.468,-.045,.14,.026,.24,'dark');l.box(s*.065,-.20,.015,.079,.15,.11,'vest');l.ell(s*.015,-.20,.005,.104,.18,.094,'cloth');leg.userData.shin=shin;legs.push(leg);}
 const weaponRig=new T.Group();weaponRig.position.set(.13,.25,-.11);upper.add(weaponRig);g.userData.legs=legs;g.userData.weaponRig=weaponRig;g.userData.upper=upper;g.userData.armRoot=makeFirstPersonArms(T,{world:true,clothMap:camo(T)});upper.add(g.userData.armRoot);g.userData.phase=0;g.userData.motion=0;g.userData.shotAt=-Infinity;return g;
}
function clear(root){for(const c of [...root.children]){c.traverse(o=>{if(o.userData.sharedAsset)return;o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});c.removeFromParent();}}
export function equipOperator(T,g,id){if(g.userData.equipped===id)return;const root=g.userData.weaponRig;clear(root);
 const model=makeWeapon(T,id);applyWeapon(T,model,id);model.userData.flash.visible=false;model.scale.setScalar(id===1?.92:.75);root.add(model);g.userData.weapon=model;g.userData.equipped=id;
 poseArmsForWeapon(T,g.userData.armRoot,model,{id});
}
export function animateOperator(T,g,p,{dt,t,distance,reload=0}){
 const u=g.userData,gun=u.weapon;if(!gun)return;const id=u.equipped,air=(p.y||0)>.05;
 const speed=Math.min(1,distance*6),smooth=1-Math.exp(-dt*12);u.motion+=(speed-u.motion)*smooth;u.phase+=dt*(id===1?10:8)*(u.motion+.1);
 const walking=air?0:u.motion;
 for(let j=0;j<u.legs.length;j++){let leg=u.legs[j],phase=u.phase+j*Math.PI;let stride=Math.sin(phase)*walking;leg.rotation.x+=(stride*.30-leg.rotation.x)*smooth;leg.userData.shin.rotation.x+=(Math.max(0,-stride)*.43-leg.userData.shin.rotation.x)*smooth;}
 const lean=(id===1?.13:.045)*walking,aim=p.aim&&id===0?1:0,c=reloadCurve(reload),shot=Math.max(0,1-(t-u.shotAt)/160);
 u.upper.rotation.x+=(Math.max(-.30,Math.min(.30,-p.pitch*.28+lean))-u.upper.rotation.x)*smooth;
 u.upper.position.y=1.03+Math.sin(u.phase*2)*.012*walking;
 const readyX=id===1?.20:.11,readyY=id===1?.10:.285+aim*.04;
 u.weaponRig.position.set(readyX,readyY-.055*c.tilt,-.095+.035*shot);
 u.weaponRig.rotation.set(id===1?.27*walking:.09*(1-aim)+.24*c.tilt-shot*.055,0,id===1?-.22:-.32*c.tilt);
 if(id===1){const k=knifeKeyframe(knifeProgress(KNIFE_ANIMATION_MS-(t-u.shotAt)));u.weaponRig.position.set(.20+k.x*.67,.13+k.y*.65,-.19+k.z*.65);u.weaponRig.rotation.set(k.pitch,k.yaw,k.roll,'YXZ');}
 gun.userData.flash.visible=id===0&&t-u.shotAt<65;poseArmsForWeapon(T,u.armRoot,gun,{id,reload,aim,sprint:walking,phase:u.phase});
}
