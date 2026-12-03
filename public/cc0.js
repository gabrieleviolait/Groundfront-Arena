import {effectOutput} from './audio-settings.js?v=748';
// Imported CC0 art. See assets/cc0/CREDITS.md for provenance.
const base=new URL('./assets/cc0/',import.meta.url);
const models={};let cloneRig=null,loading=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export function loadAssets(T){if(loading)return loading;loading=(async()=>{
 try{const mods=await Promise.race([Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/SkeletonUtils.js')]),sleep(4500).then(()=>null)]);if(!mods)return;const loader=new mods[0].GLTFLoader();cloneRig=mods[1].clone;
 const tasks=Object.entries({carbine:new URL('carbine.glb',base).href,tank:new URL('tank.glb',base).href,knife:new URL('knife.glb?v=711',base).href,gloves:new URL('groundfront-gloves.glb?v=713',base).href}).map(async ([name,url])=>{try{let asset=await loader.loadAsync(url);if(asset?.scene){if(name==='knife')asset.scene.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){m.transparent=false;m.opacity=1;m.alphaTest=0;m.depthWrite=true;m.needsUpdate=true;}});models[name]=asset;}}catch(e){console.warn('Groundfront asset fallback:',name,e);}});
 await Promise.race([Promise.allSettled(tasks),sleep(6500)]);
 }catch(e){console.warn('Groundfront procedural fallback',e);}
})();return loading;}
function instance(name){if(!models[name]||!cloneRig)return null;const root=cloneRig(models[name].scene);root.traverse(o=>{o.userData.sharedAsset=true;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=!o.isSkinnedMesh;}});return root;}
function bounds(T,o){o.updateMatrixWorld(true);return new T.Box3().setFromObject(o);}
function validBox(b){return !b.isEmpty()&&[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].every(Number.isFinite);}
function bonePos(T,o,n){const b=o.getObjectByName(n);return b?b.getWorldPosition(new T.Vector3()):null;}
export function applyWeapon(T,group,id){if(id===1)return applyImportedKnife(T,group);const model=instance('carbine');if(!model)return false;const pivot=new T.Group();pivot.add(model);try{
 let box=bounds(T,pivot);if(!validBox(box))return false;
 let size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),muzzle=bonePos(T,model,'Attach_Muzzle');
 if(muzzle){let d=muzzle.clone().sub(center);if(Math.hypot(d.x,d.z)>.001)pivot.rotation.y=Math.atan2(d.x,-d.z);}else if(size.x>size.z)pivot.rotation.y=Math.PI/2;
 box=bounds(T,pivot);size=box.getSize(new T.Vector3());if(!validBox(box)||size.z<.001)return false;
 pivot.scale.setScalar(.91/size.z);box=bounds(T,pivot);center=box.getCenter(new T.Vector3());muzzle=bonePos(T,model,'Attach_Muzzle');let rear=bonePos(T,model,'Rear Sights');
 pivot.position.set(-center.x,rear?.y!==undefined?.145-rear.y:.13-box.max.y,-.78-(muzzle?.z??box.min.z));pivot.updateMatrixWorld(true);
 // Find the rig anchors in the actual asset, before attaching it to a moving parent.
 const local=(name,fallback)=>bonePos(T,model,name)||new T.Vector3(...fallback);
 const trigger=local('Trigger',[0,-.015,-.09]),rail=local('Attach_Rail.Bottom',[0,-.04,-.48]),mag=local('Magazine',[0,-.08,-.24]);
 const magBone=model.getObjectByName('Magazine');
 const points={right:trigger.clone().add(new T.Vector3(.016,-.058,.048)),left:rail.clone().add(new T.Vector3(-.020,-.030,-.035)),mag:mag.clone().add(new T.Vector3(0,-.07,0))};
 for(const part of group.userData.weaponParts||[])part.visible=false;
 group.add(pivot);group.userData.grips=points;
 // Separate model-space sockets for the anatomical mesh; legacy grips remain for fallback.
 group.userData.gloveSockets={right:trigger.clone().add(new T.Vector3(-.010,-.050,.064)),left:rail.clone().add(new T.Vector3(0,.058,-.030))};
 // Model-specific visual hand spacing, derived from the authored rail anchors.
 const railL=bonePos(T,model,'Attach_Rail.SideLeft'),railR=bonePos(T,model,'Attach_Rail.SideRight');
 const railTop=bonePos(T,model,'Attach_Rail.Top');
 group.userData.gloveRailWidth=railL&&railR?railL.distanceTo(railR):.056;
 group.userData.gloveRailHeight=railTop?railTop.distanceTo(rail):.065;group.userData.magazine=magBone||null;group.userData.magRest=magBone?.position.clone();group.userData.imported=true;
 // Use both authored sight anchors rather than guessing the ADS screen position.
 const rs=bonePos(T,model,'Rear Sights'),fs=bonePos(T,model,'Front Sights');
 if(rs&&fs){rs.y+=.018;fs.y+=.018;const hull=bounds(T,pivot);group.userData.sights={rear:rs,front:fs,back:hull.max.z};}
 muzzle=bonePos(T,model,'Attach_Muzzle');if(muzzle){group.updateMatrixWorld(true);group.userData.flash.position.copy(group.worldToLocal(muzzle));}
 return true;
 }catch(e){console.warn('Weapon alignment fallback',e);return false;}}
export function addIndustrialAssets(T,scene){for(const x of [-43,43]){const m=instance('tank');if(!m)continue;const b=bounds(T,m),size=b.getSize(new T.Vector3());if(!validBox(b)||size.y<.001)continue;m.scale.multiplyScalar(7/size.y);const bb=bounds(T,m),c=bb.getCenter(new T.Vector3());m.position.set(x-c.x,-bb.min.y,27-c.z);scene.add(m);}}
let stepIndex=0,stepBuffers=null,stepLoading=null;
export function playStep(ctx){if(!stepLoading){stepLoading=Promise.all(['step-l.ogg','step-r.ogg'].map(async name=>{const r=await fetch(new URL(name,base));if(!r.ok)throw Error('step HTTP '+r.status);return ctx.decodeAudioData(await r.arrayBuffer());})).then(x=>stepBuffers=x).catch(()=>{});}if(!stepBuffers)return false;try{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=stepBuffers[stepIndex++%stepBuffers.length];s.playbackRate=.92+Math.random()*.16;g.gain.value=.20;s.connect(g).connect(effectOutput(ctx));s.start();return true;}catch{return false;}}

 // Specific adapter for the supplied four-mesh knife.glb. The model's long
 // axis is +X, face width +Y. Convert it to the existing viewmodel axes.
export function applyImportedKnife(T,group){
 const model=instance('knife');if(!model)return false;
 try{
  const handle=model.getObjectByName('Sphere'),blade=model.getObjectByName('Cube');
  if(!handle||!blade)return false;
  const pivot=new T.Group();pivot.add(model);
  pivot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(1,0,0),new T.Vector3(0,-1,0)));
  let hull=bounds(T,pivot),size=hull.getSize(new T.Vector3());if(!validBox(hull)||size.z<.001)return false;
  pivot.scale.setScalar(.40/size.z);pivot.updateMatrixWorld(true);
  const gripBox=bounds(T,handle),bladeBox=bounds(T,blade);if(!validBox(gripBox)||!validBox(bladeBox))return false;
  const center=gripBox.getCenter(new T.Vector3()),tip=bladeBox.getCenter(new T.Vector3());if(tip.z>=center.z)return false;
  pivot.position.set(-center.x,.012-center.y,-center.z);pivot.updateMatrixWorld(true);
  for(const part of group.userData.weaponParts||[])part.visible=false;
  group.add(pivot);group.userData.grips.right.set(.012,-.014,0);
  group.userData.gloveSockets={right:new T.Vector3(0,.012,0)};group.userData.importedKnife=true;return true;
 }catch(e){console.warn('Knife alignment fallback',e);return false;}
}

 // Adapted source hand meshes, shared geometry/material; independent morph weights.
export function cloneGlove(side){
 const src=models.gloves?.scene?.getObjectByName(side<0?'Glove_L':'Glove_R');
 if(!src?.isMesh||src.morphTargetInfluences?.length!==2)return null;
 const mesh=src.clone();mesh.userData.sharedAsset=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 mesh.morphTargetInfluences=[0,0];return mesh;
}
