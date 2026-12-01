// Imported CC0 art. See assets/cc0/CREDITS.md for provenance.
const base=new URL('./assets/cc0/',import.meta.url);
const soldierURL='https://cdn.jsdelivr.net/gh/Touhid-HZ/shooter-asset-library@1009454e3be1490de7e25a14191a3f3248b06a6d/assets/characters/q-toonshooter-character-soldier.glb';
const models={};let cloneRig=null,loading=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export function loadAssets(T){if(loading)return loading;loading=(async()=>{
 try{const mods=await Promise.race([Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/SkeletonUtils.js')]),sleep(4500).then(()=>null)]);if(!mods)return;const loader=new mods[0].GLTFLoader();cloneRig=mods[1].clone;
 const tasks=Object.entries({carbine:new URL('carbine.glb',base).href,sidearm:new URL('sidearm.glb',base).href,tank:new URL('tank.glb',base).href,soldier:soldierURL}).map(async ([name,url])=>{try{let asset=await loader.loadAsync(url);if(asset?.scene)models[name]=asset;}catch(e){console.warn('Groundfront asset fallback:',name,e);}});
 await Promise.race([Promise.allSettled(tasks),sleep(6500)]);
 }catch(e){console.warn('Groundfront procedural fallback',e);}
})();return loading;}
function instance(name){if(!models[name]||!cloneRig)return null;const root=cloneRig(models[name].scene);root.traverse(o=>{o.userData.sharedAsset=true;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=!o.isSkinnedMesh;}});return root;}
function bounds(T,o){o.updateMatrixWorld(true);return new T.Box3().setFromObject(o);}
function validBox(b){return !b.isEmpty()&&[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].every(Number.isFinite);}
function bonePos(T,o,n){const b=o.getObjectByName(n);return b?b.getWorldPosition(new T.Vector3()):null;}
export function applyWeapon(T,group,id){const model=instance(id?'sidearm':'carbine');if(!model)return false;const pivot=new T.Group();pivot.add(model);try{
 let box=bounds(T,pivot);if(!validBox(box))return false;
 let size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),muzzle=bonePos(T,model,'Attach_Muzzle');
 // GLTF is Y-up; rotate about Y so the named muzzle faces camera-forward (-Z).
 if(muzzle){let d=muzzle.clone().sub(center);if(Math.hypot(d.x,d.z)>.001)pivot.rotation.y=Math.atan2(d.x,-d.z);}else if(size.x>size.z)pivot.rotation.y=Math.PI/2;
 box=bounds(T,pivot);size=box.getSize(new T.Vector3());if(!validBox(box)||size.z<.001)return false;
 pivot.scale.setScalar((id?.43:.94)/size.z);box=bounds(T,pivot);center=box.getCenter(new T.Vector3());muzzle=bonePos(T,model,'Attach_Muzzle');let rear=bonePos(T,model,'Rear Sights');
 pivot.position.set(-center.x,rear?.y!==undefined?.16-rear.y:.145-box.max.y,(id?-.43:-.82)-(muzzle?.z??box.min.z));pivot.updateMatrixWorld(true);
 // Hide only the original weapon geometry, preserving the existing gloves and animated flash.
 for(const part of group.userData.weaponParts||[])part.visible=false;group.add(pivot);
 muzzle=bonePos(T,model,'Attach_Muzzle');if(muzzle){group.updateMatrixWorld(true);group.userData.flash.position.copy(group.worldToLocal(muzzle));}
 return true;
 }catch(e){console.warn('Weapon alignment fallback',e);return false;}}
export function applySoldier(T,group,color){const model=instance('soldier');if(!model)return false;const pivot=new T.Group();pivot.add(model);try{
 // Quaternius humanoids use the common +Z forward convention; the arena uses -Z.
 pivot.rotation.y=Math.PI;let box=bounds(T,pivot);let size=box.getSize(new T.Vector3());if(!validBox(box)||size.y<.001)return false;
 pivot.scale.setScalar(1.82/size.y);box=bounds(T,pivot);let c=box.getCenter(new T.Vector3());pivot.position.set(-c.x,-box.min.y,-c.z);
 for(const child of group.children)child.visible=false;group.add(pivot);group.userData.legs=[];
 // Keep team identification readable independently of the imported costume.
 const band=new T.Mesh(new T.TorusGeometry(.23,.021,6,20),new T.MeshBasicMaterial({color}));band.rotation.x=Math.PI/2;band.position.y=.045;group.add(band);
 const clips=models.soldier.animations||[],mixer=new T.AnimationMixer(model),find=re=>clips.find(c=>re.test(c.name));const idle=find(/idle|stand/i),walk=find(/walk|run|jog/i),jump=find(/jump/i);
 group.userData.mixer=mixer;group.userData.actions={idle:idle?mixer.clipAction(idle):null,walk:walk?mixer.clipAction(walk):null,jump:jump?mixer.clipAction(jump):null};group.userData.importedPivot=pivot;group.userData.baseY=pivot.position.y;return true;
 }catch(e){console.warn('Soldier alignment fallback',e);return false;}}
export function animateSoldier(group,dt,distance,airborne){const a=group.userData.actions;if(!a)return false;const moving=distance>.055;let next=(airborne&&a.jump)|| (moving&&a.walk)||a.idle||a.walk;if(next!==group.userData.currentAction){group.userData.currentAction?.fadeOut(.15);next?.reset().fadeIn(.15).play();group.userData.currentAction=next;}if(next)group.userData.mixer.update(dt);else{group.userData.phase=(group.userData.phase||0)+dt*9;group.userData.importedPivot.position.y=group.userData.baseY+(moving&&!airborne?Math.abs(Math.sin(group.userData.phase))*.025:0);}return true;}
export function addIndustrialAssets(T,scene){for(const x of [-43,43]){const m=instance('tank');if(!m)continue;const b=bounds(T,m),size=b.getSize(new T.Vector3());if(!validBox(b)||size.y<.001)continue;m.scale.multiplyScalar(7/size.y);const bb=bounds(T,m),c=bb.getCenter(new T.Vector3());m.position.set(x-c.x,-bb.min.y,27-c.z);scene.add(m);}}
let stepIndex=0,stepBuffers=null,stepLoading=null;
export function playStep(ctx){if(!stepLoading){stepLoading=Promise.all(['step-l.ogg','step-r.ogg'].map(async name=>{const r=await fetch(new URL(name,base));if(!r.ok)throw Error('step HTTP '+r.status);return ctx.decodeAudioData(await r.arrayBuffer());})).then(x=>stepBuffers=x).catch(()=>{});}if(!stepBuffers)return false;try{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=stepBuffers[stepIndex++%stepBuffers.length];s.playbackRate=.92+Math.random()*.16;g.gain.value=.20;s.connect(g).connect(ctx.destination);s.start();return true;}catch{return false;}}
