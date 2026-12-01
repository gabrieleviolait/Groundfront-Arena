// Adult-proportioned tactical operator, original geometry, no cartoon assets.
import {makeWeapon} from './visuals.js?v=6';
import {applyWeapon} from './cc0.js?v=6';
let clothTexture;
function camo(T){if(clothTexture)return clothTexture;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let seed=917;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;x.fillStyle='#777b60';x.fillRect(0,0,256,256);for(let i=0;i<110;i++){x.fillStyle=['#505741','#9a9272','#3f493e','#656a50'][i%4];let a=rand()*256,b=rand()*256;x.beginPath();for(let j=0;j<9;j++){let t=j/9*Math.PI*2,r=8+rand()*18;x.lineTo(a+Math.cos(t)*r,b+Math.sin(t)*r);}x.closePath();x.fill();}for(let i=0;i<7500;i++){x.fillStyle=rand()<.5?'#00000012':'#ffffff12';x.fillRect(rand()*256,rand()*256,1,1);}clothTexture=new T.CanvasTexture(c);clothTexture.colorSpace=T.SRGBColorSpace;return clothTexture;}
function build(T,root){const mats={cloth:new T.MeshStandardMaterial({map:camo(T),roughness:.96}),vest:new T.MeshStandardMaterial({color:0x4e5243,roughness:.95}),dark:new T.MeshStandardMaterial({color:0x242925,roughness:.9}),helmet:new T.MeshStandardMaterial({color:0x626959,roughness:.87}),glass:new T.MeshStandardMaterial({color:0x253035,roughness:.27,metalness:.22}),skin:new T.MeshStandardMaterial({color:0x9a8064,roughness:.94}),tan:new T.MeshStandardMaterial({color:0x807961,roughness:.95})};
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
 ell(0,.29,-.035,.195,.235,.13,'vest');box(0,.24,-.118,.33,.31,.095,'vest');
 for(let s of [-1,1]){box(s*.135,.36,-.105,.043,.21,.068,'tan');box(s*.17,.08,.045,.086,.11,.13,'vest');box(s*.20,.40,.005,.075,.09,.13,new T.MeshStandardMaterial({color,roughness:.9}));}
 for(let i=-1;i<=1;i++){box(i*.102,.15,-.186,.088,.145,.07,'vest');box(i*.102,.21,-.19,.093,.027,.073,'tan');}
 for(let j=0;j<4;j++)box(0,.12+j*.046,-.175,.32,.012,.018,'dark');
 ell(0,.25,.16,.15,.19,.09,'vest');box(0,.43,.20,.045,.13,.055,'dark');limb([.02,.46,.20],[.03,.65,.20],.008,.005,'dark');
 limb([0,.44,0],[0,.55,0],.065,.068,'cloth');ell(0,.625,-.005,.086,.113,.09,'skin');
 ell(0,.692,.008,.107,.099,.112,'helmet');ell(0,.621,-.068,.086,.035,.026,'glass');ell(0,.581,-.067,.079,.05,.047,'dark');
 for(let s of [-1,1]){ell(s*.094,.64,.008,.022,.045,.039,'dark');box(s*.087,.685,.005,.022,.028,.075,'dark');}
 box(0,.698,-.09,.076,.026,.025,'dark');
 const legs=[];for(let s of [-1,1]){const leg=new T.Group();leg.position.set(s*.102,.88,0);g.add(leg);let l=build(T,leg);
 l.limb([0,0,0],[s*.012,-.38,0],.10,.078,'cloth');l.ell(s*.012,-.38,-.045,.078,.09,.053,'dark');l.limb([s*.012,-.40,0],[s*.014,-.72,.005],.072,.053,'cloth');l.ell(s*.014,-.77,-.045,.073,.085,.133,'dark');l.box(s*.014,-.848,-.045,.14,.026,.24,'dark');l.box(s*.065,-.20,.015,.069,.14,.10,'vest');legs.push(leg);}
 const weaponRig=new T.Group();weaponRig.position.set(.13,.25,-.11);upper.add(weaponRig);g.userData.legs=legs;g.userData.weaponRig=weaponRig;g.userData.upper=upper;g.userData.armRoot=new T.Group();upper.add(g.userData.armRoot);return g;
}
function clear(root){for(const c of [...root.children]){c.traverse(o=>{if(o.userData.sharedAsset)return;o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});c.removeFromParent();}}
export function equipOperator(T,g,id){if(g.userData.equipped===id)return;const root=g.userData.weaponRig,arms=g.userData.armRoot;clear(root);clear(arms);
 const model=makeWeapon(T,id);applyWeapon(T,model,id);
 // Keep the weapon itself; the first-person gloves are replaced by the operator's own arms.
 const keep=new Set(model.userData.weaponParts||[]);for(const c of [...model.children])if(!keep.has(c)&&!c.children.some(o=>o.userData.sharedAsset)){if(c!==model.userData.flash&&!c.children.length)c.visible=false;}
 model.userData.flash.visible=false;model.scale.setScalar(id===1?.85:.86);root.add(model);
 let {ell,limb}=build(T,arms);const right=[.15,.22,-.16],left=id===1?[-.19,.10,-.18]:[.07,.24,-.43];
 for(let s of [-1,1]){let shoulder=[s*.205,.39,0],elbow=[s*.24,.13,-.08],hand=s===1?right:left;limb(shoulder,elbow,.067,.053,'cloth');limb(elbow,hand,.052,.039,'cloth');ell(...hand,.047,.044,.065,'dark');ell(...elbow,.052,.055,.054,'cloth');}
 g.userData.equipped=id;
}
