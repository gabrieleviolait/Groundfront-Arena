// Groundfront original procedural environment and character artwork.
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;}
function texture(T,kind,seed=12){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=rng(seed);const base={concrete:'#85847a',asphalt:'#686961',metal:'#aaa99b',wood:'#a3987b',camo:'#797a5a'}[kind];x.fillStyle=base;x.fillRect(0,0,512,512);
 if(kind==='camo'){for(let i=0;i<130;i++){x.fillStyle=['#575b43','#94916c','#41483b','#77785c'][i%4];x.beginPath();let a=r()*512,b=r()*512;for(let j=0;j<7;j++){let p=j/7*Math.PI*2,l=12+r()*45;x.lineTo(a+Math.cos(p)*l,b+Math.sin(p)*l);}x.fill();}}
 for(let i=0;i<22000;i++){let g=r()<.5?0:255;x.fillStyle='rgba('+g+','+g+','+g+','+(r()*.14)+')';x.fillRect(r()*512,r()*512,1+r()*3,1+r()*3);}
 if(kind==='metal'){for(let i=0;i<45;i++){x.fillStyle='rgba(55,40,25,.07)';x.fillRect(r()*512,r()*512,2+r()*9,20+r()*140);}for(let i=0;i<512;i+=64){x.fillStyle='#00000015';x.fillRect(i,0,2,512);}}
 if(kind==='wood'){for(let i=0;i<512;i+=64){x.fillStyle='#30271f65';x.fillRect(0,i,512,3);}for(let i=0;i<250;i++){x.fillStyle='#33271a22';x.fillRect(r()*512,r()*512,15+r()*85,1);}}
 if(kind==='concrete'||kind==='asphalt'){for(let i=0;i<35;i++){let a=r()*512,b=r()*512;x.strokeStyle='#393a3528';x.beginPath();x.moveTo(a,b);for(let j=0;j<6;j++){a+=(r()-.5)*35;b+=r()*25;x.lineTo(a,b);}x.stroke();}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
export function decorateArena(T,scene,boxes){
 const r=rng(23),mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.88,...extra});
 const asphalt=texture(T,'asphalt');asphalt.repeat.set(16,16);const concrete=texture(T,'concrete',7),metal=texture(T,'metal',21),wood=texture(T,'wood',32);
 const ground=mat(0xc0c0b9,{map:asphalt,bumpMap:asphalt,bumpScale:.035}),wall=mat(0xb4b0a1,{map:concrete,bumpMap:concrete,bumpScale:.06}),steel=mat(0x424740,{metalness:.32}),trim=mat(0x303631,{metalness:.18}),paint=mat(0xaca17b),yellow=mat(0xc5a34b),white=mat(0xb9b8a6),rubber=mat(0x282b27),glass=mat(0x4e6267,{roughness:.36,metalness:.28}),dark=mat(0x252c2a),crate=mat(0x9d8c68,{map:wood,bumpMap:wood,bumpScale:.035});
 // All static box details are batched by material, not drawn as hundreds of independent meshes.
 const batches=new Map(),tmp=new T.Object3D();
 function box(w,h,d,m,x,y,z,ry=0,rz=0){if(!batches.has(m))batches.set(m,[]);tmp.position.set(x,y,z);tmp.rotation.set(0,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();batches.get(m).push(tmp.matrix.clone());}
 function cylinder(rad,height,m,x,y,z){let a=new T.Mesh(new T.CylinderGeometry(rad,rad,height,12),m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;scene.add(a);return a;}
 function sign(text,x,y,z,ry,w=1.8,h=.55){const c=document.createElement('canvas');c.width=512;c.height=160;const k=c.getContext('2d');k.fillStyle='#282d28';k.fillRect(0,0,512,160);k.strokeStyle='#a5a58b';k.lineWidth=7;k.strokeRect(5,5,502,150);k.fillStyle='#d9d4b8';k.font='bold 72px monospace';k.textAlign='center';k.textBaseline='middle';k.fillText(text,256,80);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);}
 let floor=new T.Mesh(new T.PlaneGeometry(66,66),ground);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const stain=mat(0x454239,{roughness:.98}),dust=mat(0x92816a),rust=mat(0x654333,{roughness:.92}),road=mat(0x77736a),pale=mat(0xaba18a),roof=mat(0x4c514e); const colors=[0x69745a,0x697b7d,0x87644d,0x7d8069],containers=colors.map(color=>mat(color,{map:metal,bumpMap:metal,bumpScale:.025,metalness:.12}));
 for(let i=0;i<boxes.length;i++){let [x,z,w,d,h]=boxes[i];let isBuilding=h>=3.7&&Math.min(w,d)>3,isCrate=h<1.6||w===d;
 let m=isBuilding?wall:isCrate?crate:containers[i%4];box(w,h,d,m,x,h/2,z);box(w+.015,.075,d+.015,steel,x,h-.035,z);
 for(let s of [-1,1]){box(w,.10,.045,trim,x,.12,z+s*d/2);box(.045,.10,d,trim,x+s*w/2,.12,z);for(let u of [-1,1])box(.13,h,.13,steel,x+s*(w/2-.07),h/2,z+u*(d/2-.07));}
 if(isCrate){for(let s of [-1,1]){box(w,.11,.06,steel,x,h*.75,z+s*d/2);box(.06,.11,d,steel,x+s*w/2,h*.75,z);}continue;}
 if(isBuilding){for(let k=-w/2+.5;k<w/2;k+=.85){box(.045,.018,d,roof,x+k,h+.008,z);}for(let n=0;n<6;n++){let px=x+(r()-.5)*(w-.2);box(.10+r()*.24,.22+r()*.7,.012,rust,px,h*.16+r()*h*.60,z+d/2+.021);}for(let j=-d/2+.9;j<d/2-.5;j+=2.2){box(.028,.72,1.2,dark,x+w/2+.014,h*.73,z+j);box(.035,.57,1.04,glass,x+w/2+.024,h*.73,z+j);}box(w+.04,.17,d+.04,steel,x,h-.08,z);box(w*.62,2.2,.03,trim,x,1.1,z-d/2-.015);sign('WAREHOUSE',x,h-.5,z+d/2+.026,0,Math.min(w*.8,3),.55);continue;}
 for(let j=-w/2+.25;j<w/2-.1;j+=.5)for(let s of [-1,1])box(.065,h-.25,.045,steel,x+j,h/2,z+s*d/2);
 for(let j=-d/2+.25;j<d/2-.1;j+=.5)for(let s of [-1,1])box(.045,h-.25,.065,steel,x+s*w/2,h/2,z+j);
 // The door details stay within a few centimetres of the collision hull.
 let endX=w<d;for(let s of [-1,1]){if(endX){box(.06,h*.83,.055,trim,x+w/2+.025,h/2,z+s*d*.24);box(.08,.14,.23,steel,x+w/2+.04,h*.47,z+s*d*.24);}else{box(.055,h*.83,.06,trim,x+s*w*.24,h/2,z+d/2+.025);box(.23,.14,.08,steel,x+s*w*.24,h*.47,z+d/2+.04);}}
 for(let n=0;n<12;n++){let px=x+(r()-.5)*(w-.1),py=.22+r()*(h-.45);box(.04+r()*.12,.12+r()*.48,.012,rust,px,py,z+d/2+.026);} sign('GF-'+String(i+1).padStart(2,'0'),x,h*.72,z+d/2+.035,0,Math.min(w*.64,1.5),.38);
 }
 for(let s of [-1,1]){box(64,4,.4,wall,0,2,s*32);box(.4,4,64,wall,s*32,2,0);box(64,.13,.48,steel,0,4,s*32);box(.48,.13,64,steel,s*32,4,0);for(let n=-30;n<=30;n+=6){box(.24,4.2,.3,steel,n,2.1,s*31.75);box(.3,4.2,.24,steel,s*31.75,2.1,n);}for(let n=-28;n<30;n+=4){box(.12,.008,2,yellow,s*30.4,.01,n);box(2,.008,.12,yellow,n,.01,s*30.4);}for(let n=-28;n<=28;n+=14){cylinder(.075,7,steel,n,3.5,s*33);box(.8,.16,.28,steel,n,6.85,s*32.55);box(.55,.06,.22,white,n,6.77,s*32.55);}}
 // Outside the collision perimeter: distant warehouses, vents, tanks and industrial crane silhouettes.
 for(let s of [-1,1])for(let n=-30;n<=30;n+=14){let h=6+r()*7;box(10,h,8,wall,n,h/2,s*41);box(10.3,.28,8.3,steel,n,h,s*41);for(let j=-3;j<=3;j+=2)box(1.3,1.1,.05,glass,n+j,h*.72,s*36.98);box(1.3,1.2,1.3,steel,n,h+.6,s*41);}
 for(let s of [-1,1]){cylinder(3.2,12,steel,s*42,6,-18);cylinder(3.35,.35,trim,s*42,12,-18);cylinder(.7,21,wall,s*44,10.5,17);box(.7,19,.7,yellow,s*40,9.5,4);box(18,.45,.5,yellow,s*35,19,4);box(.06,8,.06,steel,s*30,15,4);}
 for(let n=-24;n<25;n+=4){box(.10,.008,1.6,white,0,.012,n);box(1.6,.009,.10,white,n,.013,0);}
 // Ground decals are flat and never introduce collision obstacles.
 for(let i=0;i<70;i++){let x=r()*60-30,z=r()*60-30;if(boxes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+1&&Math.abs(z-b)<d/2+1))continue;box(.15+r()*.65,.006,.12+r()*.65,rubber,x,.004,z,r()*Math.PI);}
 // Weathered road patches, drains and perimeter utility lines: flat or outside playable area.
 for(let i=0;i<100;i++){let x=r()*60-30,z=r()*60-30;if(boxes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.5&&Math.abs(z-b)<d/2+.5))continue;box(.2+r()*1.1,.003,.2+r()*.75,i%3===0?dust:stain,x,.003,z,r()*Math.PI);}
 for(let s of [-1,1]){for(let n=-24;n<=24;n+=8){box(.58,.018,.58,steel,s*29,.01,n);for(let j=-2;j<=2;j++)box(.045,.005,.48,dark,s*29+j*.09,.023,n);}for(let n=-26;n<=26;n+=13){box(.12,5,.12,steel,s*34,2.5,n);box(.6,.12,.12,steel,s*34,4.8,n);}box(.045,.045,54,dark,s*34,4.6,0);box(.045,.045,54,dark,s*34,4.95,0);for(let n=-30;n<=30;n+=6){box(.14,.08,4.5,pale,n,.009,s*29.7);}}
 for(let [m,items] of batches){let a=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,items.length);items.forEach((v,i)=>a.setMatrixAt(i,v));a.instanceMatrix.needsUpdate=true;a.castShadow=![rubber,yellow,white,dust,stain,pale].includes(m);a.receiveShadow=true;scene.add(a);}
 // Atmospheric sky dome: no external images.
 const terrain=new T.Mesh(new T.PlaneGeometry(200,200),mat(0x777765));terrain.rotation.x=-Math.PI/2;terrain.position.y=-.055;scene.add(terrain);for(let i=0;i<18;i++){const mountain=new T.Mesh(new T.ConeGeometry(12+r()*18,8+r()*18,5),mat(i%2?0x777b72:0x858980));let a=i/18*Math.PI*2;mountain.position.set(Math.cos(a)*86,-3,Math.sin(a)*86);mountain.rotation.y=r()*Math.PI;scene.add(mountain);} const sky=new T.Mesh(new T.SphereGeometry(115,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x6a8495)},bottom:{value:new T.Color(0xc8c6ae)}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 top;uniform vec3 bottom;void main(){float h=normalize(v).y;float k=smoothstep(-.08,.75,h);gl_FragColor=vec4(mix(bottom,top,k),1.); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }'.replace('; #include',';\n #include')}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
}
function kit(T,g){let mats=new Map();const get=(color,rough=.72,metal=.12)=>{let key=[color,rough,metal].join();if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return mats.get(key);};
 function mesh(geo,m,x,y,z){let a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;g.add(a);return a;}
 return {box:(w,h,d,c,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),get(c),x,y,z),ell:(w,h,d,c,x,y,z)=>{let a=mesh(new T.SphereGeometry(1,12,8),get(c),x,y,z);a.scale.set(w,h,d);return a;},tube:(r1,r2,h,c,x,y,z,rx=0)=>{let a=mesh(new T.CylinderGeometry(r1,r2,h,12),get(c,.48,.42),x,y,z);a.rotation.x=rx;return a;}};
}
export function makeWeapon(T,id){if(id===1)return makeKnife(T);let g=new T.Group(),{box:b,ell:e,tube:c}=kit(T,g),dark=0x292c2b,metal=0x4b504d,poly=0x454c3c,black=0x151918,long=id===0;let length=long?.55:.29;
 b(.125,.14,length,dark,0,0,-length*.5);b(.13,.045,length,metal,0,.085,-length*.5);b(.105,.075,.19,black,0,.08,-.13);b(.10,.18,.12,poly,0,-.12,-.07).rotation.x=.20;
 c(.027,.027,long?.34:.105,metal,0,.025,-length-.08,Math.PI/2);c(.041,.041,.08,black,0,.025,-length-(long?.25:.12),Math.PI/2);
 if(long){b(.13,.125,.23,poly,0,0,.15);b(.14,.16,.045,black,0,0,.28);b(.11,.23,.145,metal,0,-.175,-.25).rotation.x=.14;for(let j=0;j<8;j++){b(.15,.024,.022,black,0,.12,-.18-j*.042);b(.012,.065,.028,black,.068,.015,-.19-j*.04);}c(.047,.047,.12,black,0,.16,-.23,Math.PI/2);c(.035,.035,.01,0x667f75,0,.16,-.295,Math.PI/2);}
 else{b(.125,.065,.29,metal,0,.08,-.14);for(let j=0;j<5;j++)b(.006,.045,.009,black,.064,.08,-.025-j*.017);}
 // Additional receiver, grip, stock and sight details (original fictional models).
 if(long){b(.133,.025,.32,poly,0,-.045,-.31);for(let j=0;j<7;j++){b(.135,.012,.014,black,0,-.061,-.19-j*.04);b(.013,.035,.025,black,-.067,.01,-.19-j*.04);}b(.11,.055,.19,metal,0,.03,.13);b(.035,.05,.08,metal,.078,.035,-.09);b(.11,.025,.15,black,0,-.29,-.225);for(let j=0;j<4;j++)b(.113,.012,.10,black,0,-.12-j*.035,-.245);b(.09,.04,.06,metal,0,.12,-.06);}else{b(.128,.025,.25,dark,0,.035,-.14);b(.10,.033,.1,black,0,-.21,-.055);for(let j=0;j<6;j++)b(.006,.035,.007,black,-.064,.075,-.025-j*.017);}
 b(.055,.055,.04,black,0,.125,-length+.04);b(.012,.014,.017,0x9eae83,0,.16,-length+.04);b(.055,.05,.025,black,0,.13,-.035);b(.08,.03,.13,black,0,-.09,-.18);
 g.userData.weaponParts=g.children.slice();
 // Rounded gloves and sleeves replace the original rectangular hands.
 e(.084,.071,.11,black,.055,-.125,-.04);e(.085,.075,.105,0x41483e,-.045,-.145,-.12);let sleeve=e(.10,.095,.25,poly,.16,-.22,.14);sleeve.rotation.y=.35;sleeve.rotation.x=-.25;
 if(long){e(.085,.065,.13,black,-.055,-.075,-.41);let left=e(.093,.08,.23,poly,-.15,-.17,-.16);left.rotation.y=-.32;left.rotation.x=.22;}
 for(let j=0;j<4;j++){let finger=e(.023,.037,.062,black,.075,-.143+j*.016,-.11);finger.rotation.x=.25;}if(long)for(let j=0;j<4;j++)e(.022,.035,.056,black,-.078,-.069,-.46+j*.025);let flash=new T.Group();for(let i=0;i<3;i++){let a=new T.Mesh(new T.ConeGeometry(.075,.35,5),new T.MeshBasicMaterial({color:i===0?0xfff2c6:0xffad43,transparent:true,opacity:.85}));a.rotation.x=-Math.PI/2;a.rotation.z=i*Math.PI/3;a.position.z=-.12;flash.add(a);}flash.position.set(0,.025,-length-(long?.29:.16));flash.visible=false;g.add(flash);g.userData.flash=flash;return g;
}
export function makeSoldier(T,color){let g=new T.Group(),{box:b,ell:e,tube:c}=kit(T,g),olive=0x696d52,dark=0x343b32,cloth=0x555b49,skin=0xa39373;
 e(.23,.34,.15,olive,0,1.15,0);e(.26,.26,.18,dark,0,1.29,-.018);b(.39,.085,.29,color,0,1.43,-.04);e(.15,.19,.15,skin,0,1.66,0);e(.19,.16,.19,olive,0,1.77,.018);e(.16,.065,.041,0x292f2f,0,1.69,-.137);e(.135,.09,.07,cloth,0,1.59,-.10);b(.30,.29,.15,olive,0,1.26,.19);for(let j=-1;j<=1;j++){b(.108,.17,.085,cloth,j*.126,1.16,-.19);b(.11,.027,.09,dark,j*.126,1.225,-.193);}b(.40,.07,.29,dark,0,.92,0);
 // Helmet rail, chin strap, vest seams, belt pouches, fabric folds and equipment.
 b(.20,.045,.045,dark,0,1.83,-.15);for(let s of [-1,1]){b(.045,.09,.13,dark,s*.174,1.74,.005);e(.047,.075,.055,cloth,s*.15,1.68,.016);b(.024,.12,.03,dark,s*.125,1.59,-.085).rotation.z=s*.22;b(.04,.31,.05,cloth,s*.153,1.30,-.174);b(.10,.13,.11,dark,s*.21,.98,.04);b(.10,.14,.12,cloth,s*.18,1.17,.155);b(.07,.025,.09,0x92917c,s*.19,1.04,-.05);}for(let j=0;j<4;j++)b(.32,.016,.018,cloth,0,1.16+j*.05,-.205);b(.12,.06,.025,0x777d70,0,1.35,-.203);b(.06,.17,.07,dark,.15,1.27,.23);b(.014,.24,.014,dark,.15,1.45,.23).rotation.z=-.1;
 let legs=[];for(let s of [-1,1]){let leg=new T.Group();leg.position.set(s*.115,.85,0);g.add(leg);let l=kit(T,leg);l.ell(.113,.24,.117,olive,0,-.21,0);l.ell(.112,.13,.078,dark,0,-.44,-.07);l.ell(.09,.20,.095,cloth,0,-.59,0);l.ell(.106,.09,.165,dark,0,-.76,-.04);l.box(.17,.035,.25,0x222522,0,-.825,-.045);l.box(.13,.11,.09,cloth,s*.07,-.20,.04);l.box(.13,.035,.10,dark,0,-.43,-.10);for(let j=0;j<3;j++)l.box(.13,.017,.025,dark,0,-.64-j*.032,-.077);legs.push(leg);
 let arm=e(.105,.20,.108,olive,s*.26,1.34,-.065);arm.rotation.x=-.78;e(.083,.11,.16,cloth,s*.23,1.16,-.22);e(.07,.07,.09,dark,s*.19,1.17,-.34);b(.14,.07,.16,color,s*.26,1.43,-.05);}
 b(.095,.12,.49,dark,.15,1.20,-.41);b(.115,.05,.25,0x43483f,.15,1.285,-.39);b(.085,.18,.12,0x3c4139,.15,1.08,-.43).rotation.x=.12;b(.085,.08,.19,cloth,.15,1.19,-.12);b(.075,.035,.08,dark,.15,1.33,-.37);c(.025,.025,.25,0x424944,.15,1.22,-.76,Math.PI/2);g.userData.legs=legs;return g;}

export function knifeGeometry(T){
 const shape=new T.Shape();shape.moveTo(-.035,0);shape.lineTo(-.039,.14);shape.quadraticCurveTo(-.03,.22,0,.29);shape.lineTo(.027,.19);shape.lineTo(.035,0);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,steps:1});geo.rotateX(-Math.PI/2);return geo;
}
export function makeKnife(T){const g=new T.Group(),{box:b,ell:e,tube:c}=kit(T,g);
 let blade=new T.Mesh(knifeGeometry(T),new T.MeshStandardMaterial({color:0x9ca5a5,metalness:.65,roughness:.36}));blade.position.set(0,.015,-.09);g.add(blade);
 b(.095,.035,.038,0x30342f,0,.015,-.085);b(.057,.048,.155,0x262b26,0,.015,-.005);
 for(let j=0;j<6;j++)b(.061,.052,.009,0x40473c,0,.015,-.062+j*.021);
 b(.06,.05,.025,0x565e57,0,.015,.082);g.userData.weaponParts=g.children.slice();
 e(.075,.067,.095,0x292d28,.035,-.028,.01);let sleeve=e(.095,.08,.23,0x555b45,.13,-.11,.16);sleeve.rotation.y=.35;sleeve.rotation.x=-.25;
 for(let j=0;j<4;j++)e(.023,.037,.04,0x30362e,-.026,-.012,-.04+j*.025);
 const flash=new T.Group();flash.visible=false;g.add(flash);g.userData.flash=flash;return g;
}
