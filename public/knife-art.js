// Original stylized game art, independent of collision and attack timing.
export const KNIFE_VISUAL=Object.freeze({blade:.255,handle:.135,guardZ:-.080,gripZ:0});
export function knifeGeometry(T){
 const s=new T.Shape();
 s.moveTo(-.027,0);s.lineTo(-.027,.158);s.quadraticCurveTo(-.026,.218,.001,KNIFE_VISUAL.blade);
 s.quadraticCurveTo(.019,.226,.025,.173);s.quadraticCurveTo(.031,.085,.027,0);s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:true,bevelThickness:.0015,bevelSize:.002,bevelSegments:2,steps:1,curveSegments:12});
 geo.translate(0,0,-.0015);geo.rotateX(-Math.PI/2);return geo;
}
function oval(T,profile,material,parent,sx=1,sy=.83){
 const geo=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),24);
 geo.rotateX(Math.PI/2);const mesh=new T.Mesh(geo,material);mesh.scale.set(sx,sy,1);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function makeKnifeArt(T){
 const root=new T.Group();
 const steel=new T.MeshStandardMaterial({color:0xb8c3c4,metalness:.48,roughness:.36});
 const edge=new T.MeshStandardMaterial({color:0xe0e4df,metalness:.48,roughness:.28});
 const dark=new T.MeshStandardMaterial({color:0x303832,metalness:.12,roughness:.86});
 const grip=new T.MeshStandardMaterial({color:0x343b34,metalness:0,roughness:.96});
 const inset=new T.MeshStandardMaterial({color:0x555d51,metalness:.06,roughness:.91});
 const blade=new T.Mesh(knifeGeometry(T),[steel,edge]);blade.position.set(0,.012,KNIFE_VISUAL.guardZ-.004);blade.castShadow=true;blade.receiveShadow=true;root.add(blade);
 // A rounded grip silhouette and restrained raised accents, rather than stacked cuboids.
 const profile=[[0,-.073],[.017,-.073],[.021,-.064],[.022,-.047],[.020,-.030],[.019,-.012],[.020,.012],[.022,.035],[.023,.053],[.019,.064],[0,.066]];
 const handle=oval(T,profile,grip,root,1,.91);handle.position.y=.012;
 for(let j=0;j<7;j++){const z=-.047+j*.014;const ring=oval(T,[[.019,z-.002],[.021,z],[.019,z+.002]],inset,root,1,.90);ring.position.y=.012;}
 const guard=oval(T,[[0,-.090],[.030,-.090],[.033,-.086],[.033,-.079],[.027,-.075],[0,-.075]],dark,root,1.22,.65);guard.position.y=.012;
 const cap=oval(T,[[0,.054],[.020,.054],[.022,.059],[.020,.070],[.013,.074],[0,.074]],dark,root,1,.92);cap.position.y=.012;
 // Small recessed visual fasteners on the handle sides.
 for(const side of [-1,1])for(const z of [-.045,.043]){const m=new T.Mesh(new T.SphereGeometry(.0034,10,6),dark);m.scale.set(.45,1,1);m.position.set(side*.020,.012,z);root.add(m);}
 root.userData.weaponParts=root.children.slice();
 root.userData.grips={right:new T.Vector3(.012,-.014,KNIFE_VISUAL.gripZ),left:new T.Vector3(-.20,-.12,.08),mag:new T.Vector3()};
 const flash=new T.Group();flash.visible=false;root.add(flash);root.userData.flash=flash;
 return root;
}
