// Adult-proportioned tactical operator, original geometry, no cartoon assets.
import {makeZombieArms,poseZombieArms,tintZombie} from './zombie-art.js?v=740';
import {gaitFoot,legAngles} from './locomotion.js?v=730';
import {crouchPose} from './stance.js?v=737';
import {makeWeapon} from './visuals.js?v=725';
import {applyWeapon} from './cc0.js?v=719';
import {makeFirstPersonArms,poseArmsForWeapon,reloadCurve} from './fp-arms.js?v=723';
import {knifeKeyframe,knifeProgress,KNIFE_ANIMATION_MS} from './knife-pose.js?v=718';
let clothTexture;
function camo(T){if(clothTexture)return clothTexture;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let seed=917;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;x.fillStyle='#777b60';x.fillRect(0,0,256,256);for(let i=0;i<110;i++){x.fillStyle=['#505741','#9a9272','#3f493e','#656a50'][i%4];let a=rand()*256,b=rand()*256;x.beginPath();for(let j=0;j<9;j++){let t=j/9*Math.PI*2,r=8+rand()*18;x.lineTo(a+Math.cos(t)*r,b+Math.sin(t)*r);}x.closePath();x.fill();}for(let i=0;i<7500;i++){x.fillStyle=rand()<.5?'#00000012':'#ffffff12';x.fillRect(rand()*256,rand()*256,1,1);}clothTexture=new T.CanvasTexture(c);clothTexture.colorSpace=T.SRGBColorSpace;return clothTexture;}
function build(T,root){const mats={cloth:new T.MeshStandardMaterial({map:camo(T),roughness:.96}),vest:new T.MeshStandardMaterial({color:0x535846,roughness:.95}),dark:new T.MeshStandardMaterial({color:0x242925,roughness:.9}),helmet:new T.MeshStandardMaterial({color:0x545c4b,roughness:.87}),glass:new T.MeshStandardMaterial({color:0x202a2d,roughness:.27,metalness:.22}),skin:new T.MeshStandardMaterial({color:0x9a8064,roughness:.94}),tan:new T.MeshStandardMaterial({color:0x807961,roughness:.95})};
 const put=(geo,m,x,y,z,parent=root)=>{let o=new T.Mesh(geo,mats[m]||m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const ell=(x,y,z,rx,ry,rz,m,p=root)=>{let o=put(new T.SphereGeometry(1,16,12),m,x,y,z,p);o.scale.set(rx,ry,rz);if(rx>=.06&&ry>=.04)o.userData.allyOutline=true;return o;};
 const box=(x,y,z,w,h,d,m,p=root)=>put(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const limb=(from,to,r1,r2,m,p=root)=>{let a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),center=a.clone().add(b).multiplyScalar(.5);let o=put(new T.CylinderGeometry(r2,r1,d.length(),12,2),m,center.x,center.y,center.z,p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());if(Math.max(r1,r2)>=.045)o.userData.allyOutline=true;return o;};
 return {mats,ell,box,limb};
}
export function makeOperator(T,color,zombie=false){let g=new T.Group(),upper=new T.Group();upper.position.y=1.03;g.add(upper);let {mats,ell,box,limb}=build(T,upper);
 // OPERATOR_REFINEMENT_075: rounded soft equipment, layered helmet and face.
 const rounded=(x,y,z,w,h,d,r,m)=>{
  const shape=new T.Shape(),a=w/2-r,b=h/2-r;
  shape.moveTo(-a,-h/2);shape.lineTo(a,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-b);
  shape.lineTo(w/2,b);shape.quadraticCurveTo(w/2,h/2,a,h/2);shape.lineTo(-a,h/2);
  shape.quadraticCurveTo(-w/2,h/2,-w/2,b);shape.lineTo(-w/2,-b);shape.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
  const bevel=Math.min(.004,d*.12,r*.25),geo=new T.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,steps:1,curveSegments:4});
  geo.translate(0,0,-d/2+bevel);const ob=new T.Mesh(geo,mats[m]||m);ob.position.set(x,y,z);ob.castShadow=ob.receiveShadow=true;upper.add(ob);if(w>=.18&&h>=.12)ob.userData.allyOutline=true;return ob;
 };
 // Keep the 1.82-unit character envelope and existing arm/leg animation origins.
 const web=new T.MeshStandardMaterial({color:0x393e33,roughness:.98});
 const edge=new T.MeshStandardMaterial({color:0x666653,roughness:.97});
 const mask=new T.MeshStandardMaterial({color:0x343b32,roughness:1});
 limb([0,-.08,0],[0,.43,0],.158,.205,'cloth').scale.z=.68;
 ell(0,-.07,0,.178,.13,.115,'cloth');rounded(0,-.095,0,.34,.055,.235,.013,'dark');
 rounded(0,-.095,-.123,.07,.045,.02,.008,'tan');
 // Curved carrier body with layered front panel rather than a single flat slab.
 ell(0,.27,-.015,.198,.225,.139,'vest');
 rounded(0,.25,-.118,.302,.288,.095,.028,'vest');
 rounded(0,.321,-.170,.228,.085,.023,.012,web);
 rounded(0,.255,.121,.275,.267,.082,.026,'vest');
 for(let s of [-1,1]){
  ell(s*.192,.369,.014,.073,.082,.080,'cloth');
  const shoulderPad=rounded(s*.201,.385,-.028,.105,.095,.074,.022,'vest');shoulderPad.rotation.z=-s*.18;
  const strap=rounded(s*.115,.354,-.123,.044,.185,.032,.009,edge);strap.rotation.z=s*.16;
  rounded(s*.173,.09,.039,.079,.13,.105,.013,'vest');
  rounded(s*.249,.378,.015,.015,.057,.073,.006,new T.MeshStandardMaterial({color,roughness:.96}));
 }
 for(let j=-1;j<=1;j++){
  rounded(j*.092,.15,-.183,.079,.129,.072,.013,'vest');
  rounded(j*.092,.21,-.202,.078,.036,.027,.008,edge);
  rounded(j*.092,.17,-.223,.012,.08,.008,.003,web);
 }
 for(let j=0;j<3;j++){rounded(0,.258+j*.021,-.177,.22,.009,.012,.003,web);for(let k=-2;k<=2;k++)rounded(k*.042,.258+j*.021,-.184,.006,.014,.006,.002,edge);}
 rounded(-.132,.29,-.163,.057,.103,.059,.01,'dark');
 limb([-.132,.335,-.163],[-.139,.47,-.15],.005,.003,'dark');
 rounded(0,.25,.175,.245,.31,.135,.033,'vest');
 for(let s of [-1,1])rounded(s*.082,.22,.249,.023,.23,.012,.006,web);
 // Anatomical head underneath the fabric mask, separate cheek and chin volume.
 limb([0,.44,0],[0,.55,0],.063,.059,'cloth');
 ell(0,.610,.002,.083,.118,.088,'skin');
 ell(0,.573,-.022,.073,.067,.068,mask);
 ell(0,.549,-.016,.061,.041,.06,mask);
 // Rounded goggles, two distinct lenses and a slim bridge.
 ell(0,.625,-.057,.091,.044,.043,'dark');
 for(let s of [-1,1]){
  const lens=ell(s*.041,.628,-.091,.039,.026,.014,'glass');lens.rotation.y=-s*.12;
  ell(s*.082,.622,.005,.014,.019,.053,'dark');
 }
 rounded(0,.628,-.095,.019,.018,.016,.005,'dark');
 // Helmet is a curved shell with a rim, rather than a solid oval over the face.
 const helmet=new T.Mesh(new T.SphereGeometry(1,24,16,0,Math.PI*2,0,1.66),mats.helmet);
 helmet.position.set(0,.656,.009);helmet.scale.set(.108,.132,.122);helmet.castShadow=helmet.receiveShadow=true;helmet.userData.allyOutline=true;upper.add(helmet);
 const rim=new T.Mesh(new T.TorusGeometry(1,.044,6,36),mats.helmet);rim.rotation.x=Math.PI/2;rim.scale.set(.108,.122,.11);rim.position.set(0,.644,.009);rim.castShadow=rim.receiveShadow=true;upper.add(rim);
 rounded(0,.696,-.104,.057,.034,.027,.006,'dark');
 for(const s of [-1,1]){rounded(s*.091,.699,.038,.019,.036,.053,.006,edge);rounded(s*.089,.624,.026,.008,.035,.038,.003,'dark');}
 for(let s of [-1,1]){
  rounded(s*.104,.672,.02,.017,.024,.092,.006,'dark');
  ell(s*.092,.608,.016,.024,.044,.036,'dark');
  const chin=rounded(s*.069,.567,-.015,.013,.067,.012,.003,web);chin.rotation.z=-s*.32;
 }
 const legs=[];for(let s of [-1,1]){const leg=new T.Group();leg.position.set(s*.102,.88,0);g.add(leg);let l=build(T,leg);
 l.limb([0,0,0],[s*.012,-.38,0],.112,.083,'cloth');l.ell(s*.012,-.38,-.045,.078,.09,.053,'dark');const shin=new T.Group();shin.position.set(s*.012,-.38,0);leg.add(shin);let lower=build(T,shin);lower.limb([0,-.02,0],[s*.002,-.34,.005],.078,.057,'cloth');const foot=new T.Group();foot.position.set(0,-.38,0);shin.add(foot);lower.ell(s*.002,-.01,-.045,.073,.085,.133,'dark',foot);lower.box(s*.002,-.088,-.045,.14,.026,.24,'dark',foot);leg.userData.foot=foot;l.box(s*.065,-.20,.015,.079,.15,.11,'vest');l.ell(s*.015,-.20,.005,.104,.18,.094,'cloth');leg.userData.shin=shin;legs.push(leg);}
 const weaponRig=new T.Group();weaponRig.position.set(.13,.25,-.11);upper.add(weaponRig);g.userData.legs=legs;g.userData.weaponRig=weaponRig;g.userData.upper=upper;g.userData.armRoot=makeFirstPersonArms(T,{world:true,clothMap:camo(T)});upper.add(g.userData.armRoot);for(const arm of g.userData.armRoot.userData.pair)for(const part of [arm.upper,arm.lower,arm.elbow,arm.cuff])part.userData.allyOutline=true;g.userData.phase=0;g.userData.motion=0;g.userData.zombieRun=0;g.userData.crouchBlend=0;g.userData.shotAt=-Infinity;g.userData.zombie=zombie;if(zombie){tintZombie(T,g);g.userData.zombieArms=makeZombieArms(T,{world:true});upper.add(g.userData.zombieArms);g.userData.armRoot.visible=false;weaponRig.visible=false;}return g;
}
function clear(root){for(const c of [...root.children]){c.traverse(o=>{if(o.userData.sharedAsset)return;o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});c.removeFromParent();}}
export function equipOperator(T,g,id){if(g.userData.zombie){g.userData.equipped=1;return;}if(g.userData.equipped===id)return;const root=g.userData.weaponRig;clear(root);
 const model=makeWeapon(T,id);applyWeapon(T,model,id);model.userData.flash.visible=false;model.scale.setScalar(id===1?.92:.75);root.add(model);g.userData.weapon=model;g.userData.equipped=id;
 poseArmsForWeapon(T,g.userData.armRoot,model,{id});
}
export function animateOperator(T,g,p,{dt,t,distance,reload=0}){
 const u=g.userData,gun=u.weapon;if(!gun&&!u.zombie)return;const id=u.equipped,air=p.grounded===false||(p.grounded==null&&(p.y||0)>.05);
 const speed=Math.min(1,distance/Math.max(.001,dt)/4.7),smooth=1-Math.exp(-dt*14);u.motion+=(speed-u.motion)*smooth;u.zombieRun+=(Number(!!u.zombie&&!!p.sprinting)-u.zombieRun)*smooth;u.phase+=dt*(4+7*u.motion+2*u.zombieRun*u.motion)*(u.motion>.025?1:0);
 u.crouchBlend+=(Number(!!p.crouch)-u.crouchBlend)*(1-Math.exp(-dt*18));const pose=crouchPose(u.crouchBlend);
 const walking=air?0:u.motion*(1-.65*u.crouchBlend);
 for(let j=0;j<u.legs.length;j++){const leg=u.legs[j],foot=gaitFoot(u.phase+j*Math.PI,walking,u.crouchBlend,air,p.vy||0),angles=legAngles(foot.hip,foot.z,foot.lift);leg.position.y=foot.hip;leg.rotation.x=angles.thigh;leg.userData.shin.rotation.x=angles.shin;leg.userData.foot.rotation.x=angles.foot;}
 const lean=(id===1?.13:.045)*walking,aim=p.aim&&id===0?1:0,c=reloadCurve(reload),shot=Math.max(0,1-(t-u.shotAt)/160);
 u.upper.rotation.x+=(Math.max(-.30,Math.min(.30,-p.pitch*.28+lean))-u.upper.rotation.x)*smooth;
 u.upper.position.y=1.03-pose.drop+Math.sin(u.phase*2)*.012*walking;if(u.zombie){poseZombieArms(T,u.zombieArms,{phase:u.phase,moving:walking,sprint:u.zombieRun,strike:Math.max(0,1-(t-u.shotAt)/380)});return;}
 const readyX=id===1?.20:.11,readyY=id===1?.10:.285+aim*.04;
 u.weaponRig.position.set(readyX,readyY-.055*c.tilt,-.095+.035*shot);
 u.weaponRig.rotation.set(id===1?.27*walking:.09*(1-aim)+.24*c.tilt-shot*.055,0,id===1?-.22:-.32*c.tilt);
 if(id===1){const k=knifeKeyframe(knifeProgress(KNIFE_ANIMATION_MS-(t-u.shotAt)));u.weaponRig.position.set(.20+k.x*.67,.13+k.y*.65,-.19+k.z*.65);u.weaponRig.rotation.set(k.pitch,k.yaw,k.roll,'YXZ');}
 gun.userData.flash.visible=id===0&&t-u.shotAt<40;poseArmsForWeapon(T,u.armRoot,gun,{id,reload,aim,sprint:walking,phase:u.phase});
}
