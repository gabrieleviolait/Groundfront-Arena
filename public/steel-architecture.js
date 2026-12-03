// Original procedural architecture, using the existing instanced material batches.
export function addArchitecturalDetail(T,scene,map,box,sign){
 const beam=(k,a,b,w=.08,d=w)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);if(len<.001)return;
  // Axis-aligned faces: all structural beams are on the XY or YZ plane.
  const rx=Math.abs(dx)<1e-6?Math.atan2(dz,dy):0,rz=Math.abs(dz)<1e-6?-Math.atan2(dx,dy):0;
  box(k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len,d,rx,rz);
 };
 for(const b of map.buildings){
  const {x,z,w,d,h,levels,annex,id}=b;
  for(const s of [-1,1]){
   const end=z+s*(d/2+.154),side=x+s*(w/2+.154);
   // Concrete base, recessed wall panel joints and sheet-metal coping.
   for(const q of [-1,1]){
    box('brick',x+q*(w/2-1.15),.34,end,1.8,.62,.045);
    box('steelLight',x+q*(w/2-.48),h/2,end,.055,h-.24,.035);
   }
   for(let i=0;i<levels;i++){
    const y=i*3.2;
    box('cladding',x,y+3.00,end,w-.22,.16,.055);
    box('cladding',side,y+3.00,z,.055,.16,d-.22);
    for(const q of [-1,1]){
     // Vertical rainwater pipe kept against the wall, away from doorways.
     box('pipe',side,y+1.6,z+q*(d/2-.4),.09,3.08,.09);
     box('steelLight',side,y+.65,z+q*(d/2-.4),.12,.06,.12);
    }
    const door=x+(annex?0:-.9),dw=annex?3.4:3.8;
    for(const q of [-1,1])box('steelDark',door+q*(dw/2+.06),y+1.17,end,.09,2.34,.08);
    box('steelDark',door,y+2.40,end,dw+.20,.10,.08);
    // Industrial warning paint stays on door jambs, not across the opening.
    if(i===0)for(const q of [-1,1])for(let n=0;n<5;n++)box(n%2?'steelDark':'hazard',door+q*(dw/2+.12),.18+n*.17,end+s*.048,.16,.14,.025);
   }
   // A narrow exterior cornice rather than coplanar decorative planes.
   box('steelDark',x,h-.04,end+s*.025,w+.08,.16,.15);
   box('steelDark',side+s*.025,h-.04,z,.15,.16,d-.08);
  }
  // Upper-floor orientation labels and wall-mounted service panels.
  for(let i=0;i<levels;i++){
   const y=i*3.2;
   if(!annex){
    sign('STAIRS / '+String(i+1).padStart(2,'0'),x-4.9,y+2.32,z-7.86,2.1,.30);
    sign(i===levels-1?'ROOF ACCESS ↑':'NEXT LEVEL ↑',x-6.86,y+1.7,z+.5,1.75,.31,Math.PI/2);
    for(const q of [-1,1])box('steelLight',x+6.82,y+2.73,z+q*3.7,.045,.10,6.3);
   }else sign('SERVICE / '+id.split(' / ')[0],x-3.48,1.65,z-3.86,1.85,.30);
  }
 }
 for(const v of map.windows){
  const {x,z,w,y,h,axis}=v;
  // Sills, drainage and extra narrow mullions give window recesses depth.
  if(axis==='z'){box('steelLight',x,y-h/2-.03,z,w+.14,.065,.30);if(w>3.1)for(const s of [-1,1])box('steelDark',x+s*w/3,y,z,.04,h-.10,.108);}
  else{box('steelLight',x,y-h/2-.03,z,.30,.065,w+.14);if(w>3.1)for(const s of [-1,1])box('steelDark',x,y,z+s*w/3,.108,h-.10,.04);}
 }
 for(const {kind,box:b} of map.parts){
  const [x,z,w,d,top,bottom]=b,h=top-bottom,mid=(top+bottom)/2;
  if(kind==='desk'){
   // Model the furniture inside its existing collision envelope.
   box('wood',x,top-.045,z,w,.09,d);
   for(const sx of [-1,1])for(const sz of [-1,1])box('steelDark',x+sx*(w/2-.09),bottom+(h-.09)/2,z+sz*(d/2-.09),.085,h-.09,.085);
   box('steelLight',x+w*.31,bottom+.29,z,.45,.56,d-.12);
   box('steelDark',x-w*.23,top+.025,z-.12,.36,.05,.22);
   box('screen',x-w*.23,top+.23,z-.19,.52,.33,.06);
   box('rubber',x-w*.23,top+.016,z+.12,.42,.032,.15);
  }else if(kind==='cabinet'){
   box('steelDark',x,mid,z,w,h,d);
   for(const s of [-1,1]){box('steelLight',x+s*(w/4),mid,z+d/2+.018,w/2-.045,h-.11,.034);box('trim',x+s*(w/4)-s*.10,mid,z+d/2+.052,.035,.23,.04);}
   box('cladding',x,top-.07,z-d/2-.022,w-.08,.12,.038);
  }else if(kind==='hvac'){
   for(let n=0;n<6;n++)box('steelDark',x, bottom+.17+n*.105,z+d/2+.022,w-.18,.032,.028);
   box('steelDark',x,top+.025,z,w*.73,.045,d*.68);
   for(let j=0;j<7;j++)box('steelLight',x,top+.057,z+(j-3)*d*.085,w*.67,.02,.025);
  }else if(kind==='roofGuard'){
   for(let n=-d/2+.15;n<d/2;n+=.95)box('steelDark',x,mid,z+n,.075,h,.075);
   for(const y of [bottom+.13,top-.04])box('steelLight',x,y,z,.075,.08,d);
  }else if(kind==='craneCabin'){
   box('steelLight',x,bottom+.32,z,w,.64,d);
   box('steelDark',x,top-.10,z,w,.20,d);
   for(const sx of [-1,1])for(const sz of [-1,1])box('steelDark',x+sx*(w/2-.055),mid,z+sz*(d/2-.055),.11,h-.22,.11);
   const wy=bottom+1.31,wh=1.20;
   for(const s of [-1,1]){
    box('glass',x,wy,z+s*(d/2-.04),w-.22,wh,.06);
    box('glass',x+s*(w/2-.04),wy,z,.06,wh,d-.22);
    box('steelDark',x,wy,z+s*(d/2+.006),.045,wh,.04);
   }
  }
 }
 for(const r of map.roofAccess)sign('ROOF / EXIT',r.x,r.y+2.43,r.z-1.2,2.35,.30,Math.PI);
 // Stringers and grated treads: no new objects cross the central walking lane.
 for(const t of map.stairs){
  const {x,z,width,length,low,high,dir}=t,rise=high-low,n=Math.ceil(rise/.20),step=length/n;
  for(const side of [-1,1]){
   const xx=x+side*(width/2-.13);
   beam('steelDark',[xx,low-.18,z-dir*length/2],[xx,high-.18,z+dir*length/2],.16,.19);
  }
  for(let i=0;i<n;i++){
   const y=low+(i+1)*rise/n,zz=z+dir*(i+.5-n/2)*step;
   for(const s of [-1,1])box('steelLight',x+s*(width/2-.22),y+.009,zz,.07,.009,Math.max(.05,step-.07));
   for(let k=1;k<=3;k++)box('steelDark',x,y+.010,zz+(k-2)*step*.21,width-.48,.009,.018);
  }
 }
 // Tower mast: engineered square lattice, node plates and foundation bolts.
 for(let y=.45;y<13.55;y+=1.55){
  const hi=Math.min(13.55,y+1.55);
  for(const s of [-1,1]){
   beam('crane',[18.6,y,-16+s*1.53],[21.4,hi,-16+s*1.53],.10);
   beam('crane',[21.4,y,-16+s*1.53],[18.6,hi,-16+s*1.53],.10);
   beam('crane',[20+s*1.53,y,-17.4],[20+s*1.53,hi,-14.6],.10);
   beam('crane',[20+s*1.53,hi,-17.4],[20+s*1.53,y,-14.6],.10);
   box('crane',20,y,-16+s*1.53,3.06,.105,.105);
   box('crane',20+s*1.53,y,-16,.105,.105,3.06);
   for(const q of [-1,1])box('steelDark',20+s*1.4,y,-16+q*1.4,.30,.13,.30);
  }
 }
 // Closed lower access barrier indicates the mast's solid collision volume.
 for(const s of [-1,1])for(let k=-1.38;k<=1.39;k+=.23){
  box('steelDark',20+k,1.02,-16+s*1.55,.032,1.55,.032);
  box('steelDark',20+s*1.55,1.02,-16+k,.032,1.55,.032);
 }
 for(const s of [-1,1]){
  for(const y of [0.28,1.78]){box('steelDark',20,y,-16+s*1.55,3.1,.08,.08);box('steelDark',20+s*1.55,y,-16,.08,.08,3.1);}
  // Lower truss under the boom; upper rail matches its collision boundary.
  for(const y of [12.93,13.48,14.31])box('crane',27.425,y,-16+s*.81,9.65,.095,.075);
  for(let xx=22.8;xx<31.8;xx+=1.10){
   box('crane',xx,13.97,-16+s*.81,.065,.71,.065);
   beam('crane',[xx,12.93,-16+s*.81],[xx+1.05,13.48,-16+s*.81],.065);
  }
 }
 for(let xx=22.8;xx<32.15;xx+=.48)box('steelDark',xx,13.565,-16,.025,.008,1.44);
 box('steelDark',20,13.62,-14.25,1.25,.12,.40);
 // Machinery and cable equipment are placed below or above the walkable deck.
 box('steelDark',20,12.98,-16,3.25,.56,3.25);
 box('steelLight',20,16.75,-16,.9,.20,.9);
 box('hazard',31.94,14.17,-16,.12,.035,1.40);
 sign('AUTHORIZED / CRANE',20,1.92,-14.4,2.55,.32);
}
