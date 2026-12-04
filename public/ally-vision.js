import {RAY_BOXES,rayBox} from './sim.js?v=752';
import {getMap} from './maps.js?v=747';
import {CROUCH_DROP} from './stance.js?v=747';
// Client-only team identification. FFA, self and opponents never get a marker.
export function isAlly(mode,self,other){return !!((mode==='tdm'||mode==='infected')&&self&&other&&self.id!==other.id&&(self.team===0||self.team===1)&&self.team===other.team);}
export function healthFraction(hp,max=100){return Math.max(0,Math.min(1,Number.isFinite(hp)&&max>0?hp/max:0));}
export function occludedAt(origin,target,boxes=RAY_BOXES){
 const delta=target.map((v,i)=>v-origin[i]),d=Math.hypot(...delta);
 if(d<.15)return false;
 const dir=delta.map(v=>v/d);
 return boxes.some(([x,z,w,l,h,bottom=0])=>rayBox(origin,dir,[x-w/2,bottom,z-l/2],[x+w/2,h,z+l/2])<d-.12);
}
export function allyOccluded(origin,x,y,z,boxes=RAY_BOXES,drop=0){
 return [1.62-drop,1.10-drop,.50*(1-drop/1.83)].some(h=>occludedAt(origin,[x,y+h,z],boxes));
}
const vertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const fragment=`uniform sampler2D mask;uniform vec2 pixel;varying vec2 vUv;
void main(){
 float center=texture2D(mask,vUv).r,lo=center,hi=center;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  float s=texture2D(mask,vUv+vec2(float(i),float(j))*pixel).r;lo=min(lo,s);hi=max(hi,s);
 }
 float edge=clamp(hi-lo,0.,1.);
 float alpha=max(center*.17,edge*.94);
 gl_FragColor=vec4(mix(vec3(.12,.77,.30),vec3(.42,1.,.51),edge),alpha);
}`;
// Only selected major anatomical meshes are drawn into a half-resolution mask.
// Geometry is borrowed from the actor: no weapon/flash, no duplicate disposal.
export class AllyVision{
 constructor(T,overlay){
  this.T=T;this.overlay=overlay;this.entries=new Map();this.maskScene=new T.Scene();this.maskScene.background=new T.Color(0);
  this.maskMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,side:T.DoubleSide});
  this.target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,stencilBuffer:false});
  this.composite=new T.Scene();this.quadCamera=new T.Camera();
  this.quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{mask:{value:this.target.texture},pixel:{value:new T.Vector2(1,1)}},vertexShader:vertex,fragmentShader:fragment,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
  this.quad.frustumCulled=false;this.composite.add(this.quad);
  this.screen=new T.Vector3();this.anchor=new T.Vector3();this.size=new T.Vector2();
 }
 make(id,actor){
  const root=new this.T.Group(),pairs=[];root.visible=false;
  actor.traverse(src=>{if(!src.isMesh||!src.userData.allyOutline)return;const mesh=new this.T.Mesh(src.geometry,this.maskMat);mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;root.add(mesh);pairs.push([src,mesh]);});
  this.maskScene.add(root);
  const tag=document.createElement('div');tag.className='ally-tag';tag.hidden=true;
  const name=document.createElement('span');name.className='ally-name';
  const hp=document.createElement('span');hp.className='ally-hp-value';
  const bar=document.createElement('div');bar.className='ally-hp';const fill=document.createElement('i');bar.append(fill);tag.append(name,hp,bar);this.overlay.append(tag);
  const entry={actor,root,pairs,tag,name,hp,fill};this.entries.set(id,entry);return entry;
 }
 remove(id){const e=this.entries.get(id);if(!e)return;e.root.removeFromParent();e.tag.remove();this.entries.delete(id);}
 clear(){for(const id of this.entries.keys())this.remove(id);}
 sync(renderer,camera,snap,self,actors,width,height){
  if(!snap||!self||!['tdm','infected'].includes(snap.mode)){this.clear();return;}
  camera.updateMatrixWorld(true);
  const origin=camera.position.toArray(),valid=new Set();let hasMask=false;
  for(const p of snap.players){
   if(!isAlly(snap.mode,self,p))continue;
   const actor=actors.get(p.id);if(!actor)continue;valid.add(p.id);
   let e=this.entries.get(p.id);if(e&&e.actor!==actor){this.remove(p.id);e=null;}e=e||this.make(p.id,actor);
   const alive=p.hp>0,drop=CROUCH_DROP*(actor.userData.crouchBlend??Number(!!p.crouch)),hidden=alive&&allyOccluded(origin,actor.position.x,actor.position.y,actor.position.z,getMap(snap.mapId).boxes,drop);
   this.anchor.set(actor.position.x,actor.position.y+(alive?1.99-drop:.42),actor.position.z);
   this.screen.copy(this.anchor).project(camera);
   const onScreen=this.screen.z>=-1&&this.screen.z<=1&&Math.abs(this.screen.x)<=1.05&&Math.abs(this.screen.y)<=1.05;
   e.tag.hidden=!onScreen;e.root.visible=hidden&&onScreen;
   if(onScreen){
    const x=(this.screen.x*.5+.5)*width,y=(.5-this.screen.y*.5)*height;
    e.tag.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-100%)';
    e.tag.classList.toggle('occluded',hidden);e.tag.classList.toggle('down',!alive);
    const label=p.name+(p.bot?' [AI]':'');if(e.name.textContent!==label)e.name.textContent=label;
    const value=alive?Math.ceil(p.hp)+' HP':'0 HP / KO';if(e.hp.textContent!==value)e.hp.textContent=value;
    e.fill.style.width=(healthFraction(p.hp,p.maxHp||100)*100)+'%';
   }
   if(e.root.visible){
    actor.updateMatrixWorld(true);
    for(const [src,mesh] of e.pairs){
     let visible=src.visible;for(let parent=src.parent;visible&&parent&&parent!==actor;parent=parent.parent)visible=parent.visible;
     mesh.visible=visible;mesh.matrix.copy(src.matrixWorld);mesh.matrixWorldNeedsUpdate=true;
    }
    hasMask=true;
   }
  }
  for(const id of this.entries.keys())if(!valid.has(id))this.remove(id);
  if(!hasMask)return;
  // Preserve the main framebuffer and its depth; render only the ally mask offscreen.
  renderer.getDrawingBufferSize(this.size);const w=Math.max(1,Math.ceil(this.size.x/2)),h=Math.max(1,Math.ceil(this.size.y/2));
  if(this.target.width!==w||this.target.height!==h){this.target.setSize(w,h);this.quad.material.uniforms.pixel.value.set(1/w,1/h);}
  const old=renderer.getRenderTarget(),auto=renderer.autoClear;
  try{
   renderer.setRenderTarget(this.target);renderer.autoClear=true;renderer.render(this.maskScene,camera);
   renderer.setRenderTarget(old);renderer.autoClear=false;renderer.render(this.composite,this.quadCamera);
  }finally{renderer.setRenderTarget(old);renderer.autoClear=auto;}
 }
}
