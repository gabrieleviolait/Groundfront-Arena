// Original non-graphic green/black infected avatar and outstretched arms.
export function makeZombieArms(T,{world=false}={}){
 const root=new T.Group(),skin=new T.MeshStandardMaterial({color:0x728a47,roughness:.96}),dark=new T.MeshStandardMaterial({color:0x25372b,roughness:.98}),sleeve=new T.MeshStandardMaterial({color:0x303a2c,roughness:.96});
 const pair=[];
 const mesh=(geo,mat,parent=root)=>{const m=new T.Mesh(geo,mat);parent.add(m);m.castShadow=world;m.receiveShadow=world;if(world)m.userData.allyOutline=true;return m;};
 for(const side of [-1,1]){
  const upper=mesh(new T.CylinderGeometry(.062,.075,1,12),sleeve),lower=mesh(new T.CylinderGeometry(.039,.058,1,12),skin),elbow=mesh(new T.SphereGeometry(.052,12,8),dark);
  const hand=new T.Group();root.add(hand);
  const palm=mesh(new T.SphereGeometry(1,14,10),skin,hand);palm.scale.set(.054,.028,.068);
  for(let i=0;i<4;i++){const finger=mesh(new T.CapsuleGeometry(.010,.060-(i===3?.014:0),3,6),skin,hand);finger.position.set((i-1.5)*.026,.005,-.078);finger.rotation.x=-Math.PI/2+.24;}
  const thumb=mesh(new T.CapsuleGeometry(.013,.035,3,7),dark,hand);thumb.position.set(-side*.054,.008,-.018);thumb.rotation.set(-1.05,0,side*.52);
  pair.push({side,upper,lower,elbow,hand});
 }
 root.userData={pair,world};return root;
}
// Subtle opposing arm swings, amplified during sprint. Idle remains the classic forward pose.
export function zombieArmMotion(phase,side,moving=0,sprint=0){
 const m=Math.max(0,Math.min(1,moving)),r=Math.max(0,Math.min(1,sprint));
 const cycle=phase+(side<0?Math.PI:0),s=Math.sin(cycle),c=Math.cos(cycle);
 return {lift:s*m*(.043+.027*r),reach:c*m*(.037+.035*r),sway:s*m*(.012+.009*r),roll:c*m*(.10+.07*r),pitch:s*m*(.085+.045*r)};
}
export function poseZombieArms(T,root,{phase=0,moving=0,sprint=0,strike=0}={}){
 const world=root.userData.world,segment=(m,a,b)=>{const v=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.scale.set(1,v.length(),1);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());};
 for(const a of root.userData.pair){
  const s=a.side,walk=zombieArmMotion(phase,s,moving,sprint),t=1-Math.max(0,Math.min(1,strike)),wind=t<.22?Math.sin(t/.22*Math.PI/2):0,hit=t<.22?0:t<.48?Math.sin((t-.22)/.26*Math.PI/2):Math.max(0,1-(t-.48)/.52),lunge=hit*.23-wind*.16,blend=1-.70*Math.max(hit,wind),wave=walk.lift*blend,reach=walk.reach*blend,sway=walk.sway*blend;
  const shoulder=world?new T.Vector3(s*.205,.37,0):new T.Vector3(s*.30,-.46,-.10);
  const elbow=world?new T.Vector3(s*.24+sway*.5,.34+wave*.6,-.27-lunge*.3-reach*.45):new T.Vector3(s*.22+sway*.5,-.27+wave*.6,-.43-lunge*.3-reach*.45);
  const hand=world?new T.Vector3(s*(.18-hit*.065+wind*.05)+sway,.36+wave+hit*.06,-.56-lunge-reach):new T.Vector3(s*(.17-hit*.075+wind*.06)+sway,-.16+wave+hit*.07,-.70-lunge-reach);
  segment(a.upper,shoulder,elbow);segment(a.lower,elbow,hand);a.elbow.position.copy(elbow);a.hand.position.copy(hand);a.hand.rotation.set(-.10-hit*.36+wind*.20+walk.pitch*blend,s*(.10+hit*.25),s*.06+walk.roll*blend);
 }
}
export function tintZombie(T,actor){
 const seen=new Set(),green=new T.Color(0x637c3f);actor.traverse(m=>{if(!m.isMesh||!m.material)return;for(const mat of Array.isArray(m.material)?m.material:[m.material])if(mat.color&&!seen.has(mat)){seen.add(mat);const bright=mat.color.r+mat.color.g+mat.color.b;mat.color.multiply(new T.Color(0x9cb574));if(bright>.18)mat.color.lerp(green,.28);mat.roughness=.96;}});
}
