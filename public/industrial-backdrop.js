// Original decorative skyline. All structures remain outside the playable boundary.
export function addIndustrialBackdrop(T,scene){
 const root=new T.Group();root.name='IndustrialBackdrop';scene.add(root);
 const mats={yellow:new T.MeshStandardMaterial({color:0xbba052,roughness:.8,metalness:.18}),steel:new T.MeshStandardMaterial({color:0x5b625e,roughness:.82,metalness:.24}),dark:new T.MeshStandardMaterial({color:0x343b38,roughness:.9}),concrete:new T.MeshStandardMaterial({color:0x939287,roughness:.97}),tank:new T.MeshStandardMaterial({color:0x8c9390,roughness:.74,metalness:.2}),rust:new T.MeshStandardMaterial({color:0x8d6450,roughness:.94}),white:new T.MeshStandardMaterial({color:0xc2c3b4,roughness:.9})};
 const batches=new Map(),tmp=new T.Object3D(),up=new T.Vector3(0,1,0);
 const geo={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,24),sphere:new T.SphereGeometry(1,24,12)};
 function record(kind,m){const key=kind+':'+m;if(!batches.has(key))batches.set(key,{kind,m,matrices:[]});tmp.updateMatrix();batches.get(key).matrices.push(tmp.matrix.clone());}
 function solid(kind,m,x,y,z,w,h,d){tmp.position.set(x,y,z);tmp.quaternion.identity();tmp.scale.set(w,h,d);record(kind,m);}
 const box=(m,x,y,z,w,h,d)=>solid('box',m,x,y,z,w,h,d);
 const cyl=(m,x,y,z,r,h)=>solid('cyl',m,x,y,z,r,h,r);
 function beam(m,a,b,w=.10,d=w){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);tmp.position.copy(p).lerp(q,.5);tmp.quaternion.setFromUnitVectors(up,v.clone().normalize());tmp.scale.set(w,v.length(),d);record('box',m);}
 function pipe(m,a,b,r=.15){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);tmp.position.copy(p).lerp(q,.5);tmp.quaternion.setFromUnitVectors(up,v.clone().normalize());tmp.scale.set(r,v.length(),r);record('cyl',m);}
 // Two lattice tower cranes: feet, bracing, rotating deck, jib, counter-jib and trolley.
 for(const side of [-1,1]){
  const X=side*43,Z=side*8,H=18.5;
  const P=(x,y,z)=>[X+side*x,y,Z+z];
  box('concrete',X,.5,Z,3.8,1,3.8);
  for(const a of [-1,1])for(const b of [-1,1])beam('yellow',P(a*.65,1,b*.65),P(a*.65,H,b*.65),.15);
  for(let y=1;y<H-.2;y+=1.75){const yy=Math.min(y+1.75,H);for(const s of [-1,1]){
   beam('yellow',P(-.65,y,s*.65),P(.65,yy,s*.65),.085);
   beam('yellow',P(s*.65,y,-.65),P(s*.65,yy,.65),.085);
   beam('steel',P(-.65,y,s*.65),P(.65,y,s*.65),.09);
   beam('steel',P(s*.65,y,-.65),P(s*.65,y,.65),.09);
  }}
  cyl('steel',X,H+.13,Z,.86,.27);box('dark',X,H+.40,Z,2.3,.28,1.75);
  box('white',X+side*.65,H+1.05,Z+.70,.95,1.2,1.1);box('dark',X+side*.65,H+1.16,Z+.12,.78,.62,.045);
  const low=H+.65,high=H+1.65;
  // Jib remains entirely outside the arena: extends outwards.
  for(const z of [-.42,.42]){beam('yellow',P(-4,low,z),P(16,low,z),.13);beam('yellow',P(-4,high,z),P(16,high,z),.115);
   for(let x=-4;x<16;x+=2){beam('yellow',P(x,low,z),P(x+2,high,z),.075);beam('steel',P(x,low,z),P(x,high,z),.075);}
  }
  for(let x=-4;x<=16;x+=2){beam('yellow',P(x,low,-.42),P(x,low,.42),.095);beam('yellow',P(x,high,-.42),P(x,high,.42),.095);}
  beam('yellow',P(0,high,0),P(0,H+4.5,0),.15);
  beam('dark',P(0,H+4.5,0),P(15,high,0),.045);beam('dark',P(0,H+4.5,0),P(-4,high,0),.045);
  for(let x=-3.7;x<-1.2;x+=.55)box('concrete',X+side*x,low+.50,Z,.48,.9,1.0);
  box('steel',X+side*7.5,low-.18,Z,.75,.32,.95);
  for(const z of [-.1,.1])beam('dark',P(7.5,low-.32,z),P(7.5,10.4,z),.025);
  box('yellow',X+side*7.5,10.25,Z,.45,.32,.42);beam('steel',P(7.5,10.1,0),P(7.5,9.78,0),.09);beam('steel',P(7.5,9.78,0),P(7.75,9.78,0),.09);
 }
 // Storage vessels, domed tops, ring seams, access ladders and pipe gantries.
 for(const side of [-1,1]){
  for(let i=0;i<2;i++){const x=side*(43+i*7),z=-21+i*9,r=2.8-i*.45,h=10+i*2.2;
   cyl('concrete',x,.25,z,r+.35,.5);cyl('tank',x,h/2+.5,z,r,h);
   solid('sphere','tank',x,h+.5,z,r,.75,r);
   for(let y=1.1;y<h;y+=1.8)cyl('steel',x,y,z,r+.04,.07);
   cyl('dark',x,h+.5,z,r+.12,.12);cyl('steel',x,h+1.2,z,.30,.8);
   for(const a of [-.28,.28])beam('steel',[x+a,.6,z+r+.15],[x+a,h+.8,z+r+.15],.065);
   for(let y=.8;y<h+.6;y+=.38)beam('steel',[x-.28,y,z+r+.15],[x+.28,y,z+r+.15],.05);
   const points=Array.from({length:25},(_,j)=>[x+Math.cos(j*Math.PI/12)*(r+.07),h+1.2,z+Math.sin(j*Math.PI/12)*(r+.07)]);
   for(let j=0;j<24;j++){beam('steel',points[j],points[j+1],.055);if(j%3===0)beam('steel',[points[j][0],h+.49,points[j][2]],points[j],.055);}
  }
  const x=side*38.8;
  for(let z=-26;z<28;z+=7){box('concrete',x,.25,z,1.1,.5,1.1);box('steel',x,2.8,z,.24,5.1,.24);box('steel',x,5.1,z,1.8,.22,.35);}
  for(const dx of [-.48,.48]){pipe('rust',[x+dx,5.4,-28],[x+dx,5.4,29],.24);for(let z=-26;z<28;z+=3)cyl('steel',x+dx,5.4,z,.27,.12);}
  for(let i=0;i<2;i++){const xx=side*(48+i*4),zz=19+i*6,h=20-i*4;
   cyl('concrete',xx,h/2,zz,.68,h);for(let y of [h*.65,h*.82,h-.25])cyl('rust',xx,y,zz,.72,.68);cyl('dark',xx,h,zz,.78,.25);
  }
  // Rooftop ventilation, ducts and distant utility structures.
  for(let i=0;i<4;i++){const xx=-24+i*15,zz=side*46;box('steel',xx,2.3,zz,5,4.6,4);box('dark',xx,4.7,zz,5.2,.22,4.2);for(let j=0;j<3;j++)box('steel',xx-1.6+j*1.6,5.3,zz,1.0,1.0,1.2);}
 }
 for(const {kind,m,matrices} of batches.values()){const mesh=new T.InstancedMesh(geo[kind],mats[m],matrices.length);matrices.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=false;root.add(mesh);}
 return root;
}
