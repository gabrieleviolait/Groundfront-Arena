// Optional, one-shot in-engine lobby portrait. Static SVG remains if WebGL fails.
import {makeOperator,equipOperator,animateOperator} from './operator.js?v=738';
import {loadAssets} from './cc0.js?v=719';
async function renderPortrait(){
 const host=document.getElementById('operator-preview'),lobby=document.getElementById('lobby');
 if(!host||!lobby||lobby.hidden)return;
 let renderer;
 try{
  const T=await import('three');if(lobby.hidden)return;
  await loadAssets(T);if(lobby.hidden)return;
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
  renderer.setPixelRatio(1);renderer.setSize(1000,460,false);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  const scene=new T.Scene();scene.background=new T.Color(0x596257);scene.fog=new T.Fog(0x596257,6,24);
  const camera=new T.PerspectiveCamera(26,1000/460,.1,40);
  camera.position.set(1.7,1.40,-4.4);camera.lookAt(.65,1.20,0);
  scene.add(new T.HemisphereLight(0xe4e9e3,0x514b38,1.5));
  const key=new T.DirectionalLight(0xffe1ad,3.2);key.position.set(-3,4,-3);scene.add(key);
  const rim=new T.DirectionalLight(0xc5e0e4,2.6);rim.position.set(4,3,3);scene.add(rim);
  const actor=makeOperator(T,0xa99a69);actor.position.set(-.45,0,0);actor.rotation.y=.35;scene.add(actor);equipOperator(T,actor,0);animateOperator(T,actor,{aim:true,y:0,pitch:0},{dt:.1,t:1000,distance:0});
  const materials=[0x434a3c,0x6a6d58,0x3c453f,0x777363].map(color=>new T.MeshStandardMaterial({color,roughness:.93}));
  const geo=new T.BoxGeometry(1,1,1);
  const block=(x,y,z,w,h,d,m)=>{const b=new T.Mesh(geo,materials[m]);b.position.set(x,y,z);b.scale.set(w,h,d);scene.add(b);};
  block(0,-.08,1,40,.12,40,0);
  for(let i=0;i<4;i++){const x=-9+i*5;block(x,1.5,4,4.7,3,2,1);for(let j=-2.2;j<2.3;j+=.27)block(x+j,1.5,2.99,.05,2.8,.035,2);block(x,3.15,4,4.7,.1,2.1,2);}
  block(-5,1.8,-1,2,3.6,8,3);block(5,1.5,1,2.5,3,5,0);
  renderer.render(scene,camera);
  const image=document.createElement('img');image.alt='';image.src=renderer.domElement.toDataURL('image/webp',.9);
  await image.decode();if(!lobby.hidden)host.replaceChildren(image);
  // Only release portrait-owned resources; shared GLTF buffers belong to gameplay.
  scene.traverse(o=>{if(o.userData?.sharedAsset)return;if(o.geometry&&o.geometry!==geo)o.geometry.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});
  geo.dispose();
 }catch(e){console.debug('Groundfront portrait fallback',e);}finally{renderer?.dispose();renderer?.forceContextLoss();}
}
if('requestIdleCallback' in window)window.requestIdleCallback(()=>renderPortrait(),{timeout:1800});else setTimeout(renderPortrait,400);
