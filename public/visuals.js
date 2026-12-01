// Original procedural assets: no copied game models or textures.
export function decorateArena(T,scene,boxes){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;let ctx=canvas.getContext('2d');let seed=23;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 ctx.fillStyle='#77796e';ctx.fillRect(0,0,256,256);for(let j=0;j<8000;j++){let v=rand()*65|0;ctx.fillStyle='rgba('+v+','+v+','+v+',.09)';ctx.fillRect(rand()*256,rand()*256,1+rand()*5,1+rand()*3);}
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(16,16);tex.anisotropy=4;
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.85,...extra});const concrete=mat(0xc0c0b4,{map:tex}),steel=mat(0x434a42,{metalness:.25}),trim=mat(0x303731),sand=mat(0x746a51),stripe=mat(0xc2a45a);
 const box=(w,h,d,m,x,y,z)=>{let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;};
 box(66,.25,66,concrete,0,-.125,0);
 const colors=[0x636e53,0x646e6a,0x775c44,0x706b55];let index=0;
 for(let [x,z,w,d,h] of boxes){let m=mat(colors[index++%colors.length]);box(w,h,d,m,x,h/2,z);box(w+.02,.08,d+.02,trim,x,h,z);if(h>=2.4){let narrow=d<w;let length=narrow?w:d;let count=Math.floor(length/.55);for(let j=0;j<count;j++){let pos=-length/2+(j+.5)*length/count;if(narrow){for(let s of [-1,1])box(.055,h-.22,.055,steel,x+pos,h/2,z+s*d/2);}else{for(let s of [-1,1])box(.055,h-.22,.055,steel,x+s*w/2,h/2,z+pos);}}for(let s of [-1,1]){box(w,.09,.04,trim,x,.16,z+s*d/2);box(.04,.09,d,trim,x+s*w/2,.16,z);} }else{box(w+.03,.13,d+.03,sand,x,h-.1,z);box(w+.03,.09,d+.03,trim,x,.15,z);}}
 for(let s of [-1,1]){box(64,4,.4,concrete,0,2,s*32);box(.4,4,64,concrete,s*32,2,0);box(64,.13,.48,steel,0,4,s*32);box(.48,.13,64,steel,s*32,4,0);for(let n=-30;n<=30;n+=6){box(.22,4.2,.25,steel,n,2.1,s*31.7);box(.25,4.2,.22,steel,s*31.7,2.1,n);}for(let n=-28;n<30;n+=4){box(.12,.008,2,stripe,s*30.4,.01,n);box(2,.008,.12,stripe,n,.01,s*30.4);}}
 // Decorative silhouettes beyond the playable perimeter; no collision change.
 for(let s of [-1,1])for(let n=-30;n<=30;n+=14){let h=5+rand()*8;box(9,h,7,mat(0x676d65),n,h/2,s*40);box(9.4,.25,7.4,steel,n,h,s*40);}
}
function parts(T,g){const palette=new Map();return (w,h,d,color,x,y,z)=>{let m=palette.get(color);if(!m){m=new T.MeshStandardMaterial({color,roughness:.78,metalness:.12});palette.set(color,m);}let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};}
export function makeWeapon(T,id){let g=new T.Group(),b=parts(T,g),dark=0x252b28,metal=0x424945,olive=0x5c6549;let long=id===0;let length=long?.57:.28;
 b(.14,.15,length,dark,0,0,-length/2);b(.15,.06,length*.8,metal,0,.09,-length*.5);b(.12,.05,.22,metal,0,.13,-.13);b(.08,.08,long?.34:.12,dark,0,.02,-length-.08);b(.1,.2,.13,dark,0,-.14,-.12).rotation.x=.18;
 if(long){b(.15,.14,.27,olive,0,0,.13);b(.12,.25,.16,metal,0,-.17,-.28).rotation.x=.17;for(let j=0;j<6;j++)b(.16,.035,.025,dark,0,.11,-.22-j*.045);}
 else b(.12,.06,.26,metal,0,.09,-.13);
 b(.065,.065,.045,dark,0,.15,-length+.04);b(.034,.024,.035,0x94a27a,0,.19,-length+.04);b(.14,.12,.19,0x40473c,.09,-.16,-.04);b(.19,.17,.4,olive,.18,-.21,.17).rotation.z=-.22;if(long)b(.18,.15,.4,olive,-.13,-.17,-.21).rotation.z=.28;
 let flash=new T.Mesh(new T.SphereGeometry(.09,7,5),new T.MeshBasicMaterial({color:0xffdf82,transparent:true,opacity:.85}));flash.scale.set(1,1,2.8);flash.position.set(0,.02,-length-(long?.27:.14));flash.visible=false;g.add(flash);g.userData.flash=flash;return g;
}
export function makeSoldier(T,color){let g=new T.Group(),b=parts(T,g),olive=0x60654c,dark=0x343b32,skin=0xa39373; b(.47,.65,.29,olive,0,1.19,0);b(.52,.46,.34,dark,0,1.28,-.015);b(.4,.13,.32,color,0,1.43,-.035);b(.38,.34,.34,skin,0,1.71,0);b(.43,.17,.42,olive,0,1.87,.015);b(.39,.09,.045,dark,0,1.72,-.18);b(.33,.31,.16,olive,0,1.28,.21);for(let j=-1;j<=1;j++)b(.12,.19,.09,olive,j*.14,1.17,-.21);let legs=[];for(let s of [-1,1]){let leg=new T.Group();leg.position.set(s*.14,.83,0);g.add(leg);let l=parts(T,leg);l(.23,.48,.23,olive,0,-.23,0);l(.22,.15,.25,dark,0,-.42,-.01);l(.2,.3,.22,olive,0,-.61,0);l(.23,.14,.32,dark,0,-.76,-.04);legs.push(leg);let arm=b(.17,.43,.19,olive,s*.32,1.34,-.11);arm.rotation.x=-.8;b(.14,.15,.27,dark,s*.29,1.17,-.3);b(.16,.1,.2,color,s*.34,1.46,-.08);}b(.13,.14,.62,dark,.24,1.24,-.43);b(.055,.055,.25,0x444b42,.24,1.26,-.81);g.userData.legs=legs;return g;}
