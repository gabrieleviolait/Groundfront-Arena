// Knife-specific cosmetic mesh fit, calibrated against the two shipped GLBs.
// In these local coordinates Y runs along the handle and X/Z span its cross-section.
// The original glove and knife geometry remain untouched.
export const GRIP_RADII=Object.freeze([.0193,.0168]);
const ax=1.65*Math.PI/180,az=12.13*Math.PI/180;
const sx=Math.sin(ax),cx=Math.cos(ax),sz=Math.sin(az),cz=Math.cos(az);
export function fitGripVertex(base,closed=[0,0,0],relaxed=[0,0,0]){
 // Lower finger region: blend toward the source closed morph without changing the wrist.
 const t=Math.max(0,Math.min(1,(-base[1]+.005)/.045)),lower=t*t*(3-2*t);
 const weight=.02+.32*lower;
 const p=base.map((v,i)=>(v+weight*closed[i]+(1-weight)*relaxed[i]-[.0131,0,-.01677][i])*1.25);
 const y=p[1]*cx-p[2]*sx,z=p[1]*sx+p[2]*cx;
 let x=p[0]*cz-y*sz, yy=p[0]*sz+y*cz, zz=z;
 const rho=Math.hypot(x/GRIP_RADII[0],zz/GRIP_RADII[1]);
 // Tuck the lower fingertips toward the handle; preserve a conservative clearance.
 const finger=lower*Math.max(0,Math.min(1,(.026-base[2])/.035));
 const target=Math.max(1.10,rho-.35*finger*Math.max(0,rho-1.10));
 if(rho>1e-8){const k=target/rho;x*=k;zz*=k;}
 return [x,yy,zz];
}
export const FITTED_WRIST=Object.freeze(fitGripVertex([.035,0,.074]));
// Cache once per original geometry, not per actor or animation frame.
const geometries=new WeakMap();
export function makeFittedKnifeHand(T,source){
 const original=source.geometry;let fitted=geometries.get(original);
 if(!fitted){
  const pos=original.getAttribute('position'),morph=original.morphAttributes.position;
  if(!pos||morph?.length!==2||!original.morphTargetsRelative)return null;
  fitted=original.clone();
  const values=new Float32Array(pos.count*3),v=a=>[a.x,a.y,a.z],p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i);a.fromBufferAttribute(morph[0],i);b.fromBufferAttribute(morph[1],i);
   values.set(fitGripVertex(v(p),v(a),v(b)),i*3);
  }
  fitted.morphAttributes={};fitted.setAttribute('position',new T.BufferAttribute(values,3));fitted.computeVertexNormals();fitted.computeBoundingBox();fitted.computeBoundingSphere();geometries.set(original,fitted);
 }
 const mesh=new T.Mesh(fitted,source.material);mesh.name='KnifeGripFitted';mesh.userData.sharedAsset=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;return mesh;
}
