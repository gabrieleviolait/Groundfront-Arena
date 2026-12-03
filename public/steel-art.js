import {STEEL} from './maps.js?v=734';
import {buildIndustrialSky} from './sky-industrial.js?v=712';
export function decorateSteel(T,scene){
 const mats={},colors={earth:0x777970,ceiling:0x777970,foundation:0x525b56,wall:0x8e9288,lintel:0x717c75,partition:0x9b9e8e,floor:0x888d82,landing:0x626e68,step:0x515e58,tunnelStep:0x676f68,cabinet:0x424f49,desk:0x8b7757,parapet:0x5c6860,wood:0x9a7850,crane:0xc2a14d,craneDeck:0x82754e,cargo:0x6d7860,craneRail:0xbba052,boundary:0x555e56,trim:0x303c35,glass:0x506971,paint:0xc8ae62,pipe:0x657a78,lamp:0xd9e8d2};

 // Scale texture coordinates by the actual face dimensions, not the unit cube.
 function material(k){
  if(mats[k])return mats[k];
  const plain=['glass','lamp','paint','trim','pipe','crane','craneRail'].includes(k);
  let map=null;
  if(!plain){
   const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
   let seed=17291;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>8)/16777216;
   ctx.fillStyle='#b9b9b9';ctx.fillRect(0,0,256,256);
   for(let i=0;i<8500;i++){const x=rand()*256,y=rand()*256,r=.6+rand()*2;ctx.fillStyle=rand()<.5?'#ffffff0d':'#00000012';ctx.fillRect(x,y,r,r);}
   if(['earth','ceiling','foundation','wall','partition','boundary','floor','lintel'].includes(k)){
    for(let i=0;i<120;i++){const x=rand()*256,y=rand()*256,r=3+rand()*24;const grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,rand()<.5?'#ffffff0a':'#00000010');grad.addColorStop(1,'#00000000');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);}
   }else if(k==='wood'){for(let i=0;i<100;i++){ctx.strokeStyle=i%2?'#38383815':'#f0f0f014';ctx.beginPath();const y=rand()*256;ctx.moveTo(0,y);ctx.bezierCurveTo(85,y+rand()*5,170,y-rand()*5,256,y);ctx.stroke();}}
   else if(k==='cargo'){for(let y=0;y<256;y+=32){ctx.fillStyle='#38383824';ctx.fillRect(0,y,256,2);ctx.fillStyle='#e0e0e017';ctx.fillRect(0,y+2,256,1);}}
   map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
  }
  const glass=k==='glass',metal=['crane','step','craneDeck','craneRail','trim','pipe','cargo'].includes(k);
  const mat=new T.MeshStandardMaterial({color:colors[k]??0x777d70,map,roughness:glass?.22:metal?.67:.94,metalness:glass?.12:metal?.32:.02,transparent:glass,opacity:glass?.48:1,depthWrite:!glass,emissive:k==='lamp'?0xbaccc0:0,emissiveIntensity:k==='lamp'?.8:0});
  if(map){mat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
#ifdef USE_MAP
#ifdef USE_INSTANCING
vec3 faceSize=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
vec2 faceUv=abs(normal.x)>.5?faceSize.zy:abs(normal.y)>.5?faceSize.xz:faceSize.xy;
vMapUv=(mapTransform*vec3(uv*faceUv/2.5,1.)).xy;
#endif
#endif`);};mat.customProgramCacheKey=()=> 'steel-world-scale-v1';}
  return mats[k]=mat;
 }

 const batches=new Map(),tmp=new T.Object3D();
 function box(k,x,y,z,w,h,d,rx=0,rz=0){if(h<=0)return;tmp.position.set(x,y,z);tmp.rotation.set(rx,0,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();if(!batches.has(k))batches.set(k,[]);batches.get(k).push(tmp.matrix.clone());}
 for(const {kind,box:b} of STEEL.parts){const [x,z,w,d,top,bottom]=b;if(kind==='craneCore'||kind==='craneRail'||kind==='stairGuard')continue;box(kind,x,(top+bottom)/2,z,w,top-bottom,d);
  if(kind==='cargo'){for(let i=-w/2+.24;i<w/2;i+=.38)for(const s of [-1,1])box('trim',x+i,top/2,z+s*(d/2+.026),.045,Math.max(.05,top-.12),.04);for(const s of [-1,1]){box('trim',x,top-.075,z+s*(d/2+.024),w,.08,.04);box('trim',x+s*(w/2+.024),top-.075,z,.04,.08,d);}}
  if(kind==='step'||kind==='tunnelStep')box('paint',x,top+.018,z,w-.08,.008,.045);
 }
 // Signs use original, generated lettering; no external image assets.
 function sign(text,x,y,z,w=2.8,h=.5,ry=0){
  const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');
  ctx.fillStyle='#222b27';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#c9be99';ctx.lineWidth=5;ctx.strokeRect(4,4,504,88);
  ctx.fillStyle='#e2d9bf';ctx.font='bold 34px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,48,472);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.y=ry;scene.add(mesh);
 }
 for(const b of STEEL.buildings){const {x,z,w,d,h,levels,annex}=b,half=d/2;
  for(const s of [-1,1]){
   sign(b.id,x+(annex?0:-.9),2.77,z+s*(half+.14),3.25,.42,s===1?0:Math.PI);
   for(const q of [-w/2+.28,w/2-.28])box('trim',x+q,h/2,z+s*(half+.145),.13,h-.08,.07);
   box('trim',x,h-.10,z+s*(half+.145),w,.13,.07);
  }
  for(let i=0;i<levels;i++){const y=i*3.2;
   for(const s of [-1,1]){box('trim',x,y+3.10,z+s*(half+.145),w,.10,.07);}
   if(!annex)sign('LEVEL '+String(i+1).padStart(2,'0'),x+5.25,y+1.85,z+3.1-.095,1.8,.34,Math.PI);
   for(const dz of annex?[0]:[-5,0,5])box('lamp',x+1.5,y+2.90,z+dz,1.10,.075,.22);
  }
 }
 for(const v of STEEL.windows){
  const {x,z,w,y,h,axis}=v;
  // Frames are four narrow rails and one mullion, never a solid panel over the glass.
  if(axis==='z'){for(const s of [-1,1]){box('trim',x+s*(w/2-.035),y,z,.07,h,.12);box('trim',x,y+s*(h/2-.035),z,w,.07,.12);}box('trim',x,y,z,.045,h,.105);}
  else{for(const s of [-1,1]){box('trim',x,y,z+s*(w/2-.035),.12,h,.07);box('trim',x,y+s*(h/2-.035),z,.12,.07,w);}box('trim',x,y,z,.105,h,.045);}
 }
 // Fixtures are installed only in covered tunnel cells, never in the open stair mouths.
 for(const [x,z] of STEEL.fixtures){box('pipe',x-1.6,-.63,z,.14,.14,3.75);if((Math.round((x+z)/4)&1)===0)box('lamp',x,-.44,z,.85,.09,.30);box('paint',x,-3.978,z,.08,.008,2.7);}
 for(const t of STEEL.stairs){const {x,z,width,length,low,high,dir}=t;const rise=high-low;
  // Handrails on the stairwell's wall side, leaving the access lane free.
  for(let n=.25;n<length-.25;n+=1.2){const u=n/length;box('trim',x-width/2+.065,low+rise*u+.45,z+dir*(n-length/2),.045,.90,.045);}
  box('trim',x-width/2+.065,(low+high)/2+.90,z,.065,.065,Math.hypot(length-.5,rise*(length-.5)/length),-dir*Math.atan2(rise,length));
 }
 for(const l of STEEL.ladders){sign('E / CLIMB',l.x,l.high*.62,l.z+.075,1.0,.22);for(const s of [-1,1])box('crane',l.x+s*.28,l.high/2,l.z,.065,l.high,.065);for(let y=.22;y<l.high;y+=.26)box('crane',l.x,y,l.z,.60,.045,.055);}
 for(let y=.75;y<13.4;y+=1.45){for(const s of [-1,1]){
  box('crane',20,y,-16+s*1.54,.09,3.12,.09,0,Math.PI/3);box('crane',20,y,-16+s*1.54,.09,3.12,.09,0,-Math.PI/3);
  box('crane',20+s*1.54,y,-16,.09,3.12,.09,Math.PI/3,0);box('crane',20+s*1.54,y,-16,.09,3.12,.09,-Math.PI/3,0);
 }}
 for(const s of [-1,1]){
  // Guardrail on the boom outside the walking lane, collision supplied by craneRail.
  box('crane',27.425,14.31,-16+s*.81,9.65,.08,.065);
  box('crane',27.425,13.60,-16+s*.81,9.65,.08,.065);
  for(let x=22;x<32.3;x+=1.15){box('crane',x,13.96,-16+s*.81,.065,.75,.065);box('crane',x,13.96,-16+s*.81,.055,1.28,.055,0,.68);}
 }
 for(const b of STEEL.bridges)for(let x=b.x1+.3;x<b.x2;x+=.55)box('trim',x,b.y+.016,b.z,.025,.008,b.width-.05);
 for(const [x,z] of [[-34,-36],[34,-36],[-34,36],[34,36]])sign('UNDERGROUND',x,1.55,z+(z<0?-.2:.2),2.65,.43,z<0?Math.PI:0);
 sign('CRANE / B-24',20,13.83,-18.62,3.1,.42,Math.PI);
 for(const z of [-39,39])for(let x=-40;x<41;x+=4)box('paint',x,.02,z,2,.008,.09);
 for(const [x,z] of [[-34,-36],[34,-36],[-34,36],[34,36]])for(const s of [-1,1])box('crane',x+s*2.1,.7,z,.14,1.4,.14);
 const geo=new T.BoxGeometry(1,1,1);for(const [k,list] of batches){const m=new T.InstancedMesh(geo,material(k),list.length);list.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.castShadow=!['earth','foundation','paint','lamp','ceiling','glass'].includes(k);m.receiveShadow=!['paint','lamp','glass'].includes(k);if(k==='glass')m.renderOrder=2;scene.add(m);}
 // Local lighting rather than dozens of realtime shadow-casting lights.
 for(const b of STEEL.buildings){const light=new T.PointLight(0xffedc9,15,12);light.position.set(b.x+2,2.6,b.z);scene.add(light);}
 for(const b of STEEL.buildings){const light=new T.PointLight(0xffeed2,5,8);light.position.set(b.x+2,b.h-.8,b.z);scene.add(light);}
 for(const [x,z] of [[-34,2],[34,2],[6,-10],[6,18],[-14,2],[22,2]]){const light=new T.PointLight(0xb9e8df,5,3.3);light.position.set(x,-2.1,z);scene.add(light);}
 buildIndustrialSky(T,scene);
}
