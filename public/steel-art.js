import {STEEL} from './maps.js?v=732';
import {buildIndustrialSky} from './sky-industrial.js?v=712';
export function decorateSteel(T,scene){
 const mats={},colors={earth:0x777970,ceiling:0x777970,foundation:0x525b56,wall:0x8e9288,lintel:0x717c75,partition:0x9b9e8e,floor:0x888d82,landing:0x626e68,step:0x515e58,tunnelStep:0x676f68,cabinet:0x424f49,desk:0x8b7757,parapet:0x5c6860,wood:0x9a7850,crane:0xc2a14d,craneDeck:0x82754e,cargo:0x6d7860,boundary:0x555e56,trim:0x303c35,glass:0x506971,paint:0xc8ae62,pipe:0x657a78,lamp:0xd9e8d2};
 function material(k){if(mats[k])return mats[k];const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#b8b8b8';ctx.fillRect(0,0,128,128);let seed=17;for(let i=0;i<2400;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;const x=(seed>>>0)%128;seed=(Math.imul(seed,1664525)+1013904223)|0;const y=(seed>>>0)%128;ctx.fillStyle=i%2?'#ffffff17':'#00000018';ctx.fillRect(x,y,2,2);}if(k==='wood'||k==='cargo')for(let i=0;i<128;i+=16){ctx.fillStyle='#25252560';ctx.fillRect(0,i,128,2);}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return mats[k]=new T.MeshStandardMaterial({color:colors[k]??0x777d70,map:tex,roughness:.92,metalness:['crane','step','craneDeck','trim','pipe'].includes(k)?.30:.05,emissive:k==='lamp'?0xbaccc0:0,emissiveIntensity:k==='lamp'?.8:0});}
 const batches=new Map(),tmp=new T.Object3D();
 function box(k,x,y,z,w,h,d,rx=0,rz=0){if(h<=0)return;tmp.position.set(x,y,z);tmp.rotation.set(rx,0,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();if(!batches.has(k))batches.set(k,[]);batches.get(k).push(tmp.matrix.clone());}
 for(const {kind,box:b} of STEEL.parts){const [x,z,w,d,top,bottom]=b;box(kind,x,(top+bottom)/2,z,w,top-bottom,d);
  if(kind==='cargo'){for(let i=-w/2+.24;i<w/2;i+=.38)for(const s of [-1,1])box('trim',x+i,top/2,z+s*(d/2+.013),.045,top-.12,.04);box('trim',x,top-.04,z,w+.02,.08,d+.02);}
  if(kind==='step'||kind==='tunnelStep')box('paint',x,top+.004,z,w,.008,.045);
 }
 // Signs use original, generated lettering; no external image assets.
 function sign(text,x,y,z,w=2.8,h=.5,ry=0){
  const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');
  ctx.fillStyle='#222b27';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#c9be99';ctx.lineWidth=5;ctx.strokeRect(4,4,504,88);
  ctx.fillStyle='#e2d9bf';ctx.font='bold 34px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,48,472);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.y=ry;scene.add(mesh);
 }
 for(const b of STEEL.buildings){const {x,z,h,levels}=b;
  sign(b.id,x-.9,2.77,z+8.13,3.55,.50);sign(b.id,x-.9,2.77,z-8.13,3.55,.50,Math.PI);
  // Wall-mounted structural accents stay within the collision envelope.
  for(const s of [-1,1])for(const q of [-6.4,6.4])box('trim',x+q,h/2,z+s*8.13,.14,h,.08);
  for(let i=0;i<levels;i++){const y=i*3.2;for(const side of [-1,1]){box('trim',x,y+3.1,z+side*8.14,14.2,.14,.12);for(const q of [-5,4.8]){box('trim',x+q,y+1.8,z+side*8.13,2.5,1.0,.07);box('glass',x+q,y+1.8,z+side*8.18,2.25,.78,.05);}}
   sign('LEVEL '+String(i+1).padStart(2,'0'),x+5.25,y+1.85,z+3.1-.09,1.8,.34,Math.PI);
   for(const dz of [-5,0,5]){box('lamp',x+2,y+2.94,z+dz,1.25,.055,.25);box('pipe',x+6.6,y+2.7,z+dz,.11,.11,4.9);}
   box('trim',x+5.6,y+1.26,z-5.7,1.18,.08,2.18);
   for(let j=0;j<3;j++){box('trim',x+5.6,y+.31+j*.35,z-4.635,.94,.045,.02);box('pipe',x+5.85,y+.41+j*.35,z-4.61,.14,.035,.04);}
   for(const s of [-1,1])box('trim',x+3.7+s*.98,y+.41,z+5.5,.08,.75,.70);
   box('trim',x+3.7,y+.79,z+5.5,2.27,.075,.87);
   box('pipe',x+6.65,y+1.1,z,.04,.055,15.2);
  }
  for(const s of [-1,1]){box('trim',x+s*6.95,h+.43,z,.22,.11,16);box('trim',x,h+.43,z+s*7.95,14,.11,.22);}
 }
 for(const t of STEEL.tunnels){const [x,z]=t;box('pipe',x-1.6,-.63,z,.14,.14,3.8);box('lamp',x,-.39,z,.85,.07,.30);box('paint',x,-3.992,z,.08,.008,2.7);}
 for(const t of STEEL.stairs){const {x,z,width,length,low,high,dir}=t;const rise=high-low;
  // Handrails on the stairwell's wall side, leaving the access lane free.
  for(let n=0;n<length;n+=1.2){const u=n/length;box('trim',x-width/2+.065,low+rise*u+.45,z+dir*(n-length/2),.045,.90,.045);}
  box('trim',x-width/2+.065,(low+high)/2+.90,z,.065,.065,Math.hypot(length,rise),-dir*Math.atan2(rise,length));
 }
 for(const l of STEEL.ladders){sign('E / CLIMB',l.x,l.high*.62,l.z+.075,1.0,.22);for(const s of [-1,1])box('crane',l.x+s*.28,l.high/2,l.z,.065,l.high,.065);for(let y=.22;y<l.high;y+=.26)box('crane',l.x,y,l.z,.60,.045,.055);}
 for(let y=.7;y<14;y+=1.45){for(const s of [-1,1]){box('crane',20,y,-16+s*1.4,.11,3.12,.11,0,Math.PI/3);box('crane',20,y,-16+s*1.4,.11,3.12,.11,0,-Math.PI/3);}}
 for(let x=23;x<32;x+=1.4){box('crane',x,14.65,-16,.12,2.1,.12,0,.68);box('crane',x,14.65,-16,.12,2.1,.12,0,-.68);}box('crane',26,15.6,-16,12,.20,.20);
 for(const b of STEEL.bridges)for(let x=b.x1+.3;x<b.x2;x+=.55)box('trim',x,b.y+.004,b.z,.025,.008,b.width);
 for(const [x,z] of [[-34,-36],[34,-36],[-34,36],[34,36]])sign('UNDERGROUND',x,1.55,z+(z<0?-.2:.2),2.65,.43,z<0?Math.PI:0);
 sign('CRANE / B-24',20,13.83,-18.62,3.1,.42,Math.PI);
 for(const z of [-39,39])for(let x=-40;x<41;x+=4)box('paint',x,.006,z,2,.012,.09);
 for(const [x,z] of [[-34,-36],[34,-36],[-34,36],[34,36]])for(const s of [-1,1])box('crane',x+s*2.1,.7,z,.14,1.4,.14);
 const geo=new T.BoxGeometry(1,1,1);for(const [k,list] of batches){const m=new T.InstancedMesh(geo,material(k),list.length);list.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.castShadow=!['earth','foundation','paint','lamp','ceiling'].includes(k);m.receiveShadow=true;scene.add(m);}
 // Local lighting rather than dozens of realtime shadow-casting lights.
 for(const b of STEEL.buildings){const light=new T.PointLight(0xffedc9,15,12);light.position.set(b.x+2,2.6,b.z);scene.add(light);}
 for(const b of STEEL.buildings){const light=new T.PointLight(0xffeed2,5,8);light.position.set(b.x+2,b.h-.8,b.z);scene.add(light);}
 for(const [x,z] of [[-34,2],[34,2],[6,-10],[6,18],[-14,2],[22,2]]){const light=new T.PointLight(0xb9e8df,9,10);light.position.set(x,-.75,z);scene.add(light);}
 buildIndustrialSky(T,scene);
}
