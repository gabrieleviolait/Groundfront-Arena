// Infinite, world-oriented sky. No finite dome clipping, camera sprites or lens flares.
export const SUN_POSITION=Object.freeze([-46,38,-34]);
export const SKY_VERTEX=`
varying vec3 vDirection;
void main(){
 vDirection=position;
 // Discard view translation. Keep world rotation, projection and aspect.
 vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);
 gl_Position=p.xyww;
}`;
export const SKY_FRAGMENT=`
varying vec3 vDirection;
uniform vec3 sunDirection;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.62,1.18,-1.18,1.62)*p+13.7;a*=.5;}return s;}
void main(){
 vec3 d=normalize(vDirection);
 float h=max(d.y,0.);
 vec3 horizon=vec3(.69,.73,.75),zenith=vec3(.16,.35,.59);
 vec3 col=mix(horizon,zenith,pow(h,.55));
 float sd=clamp(dot(d,sunDirection),0.,1.);
 col+=vec3(.30,.20,.09)*pow(sd,9.);
 col+=vec3(.43,.29,.12)*pow(sd,100.);
 // Sun disk and soft atmospheric aureole, not a screen-facing object.
 col=mix(col,vec3(3.2,2.7,1.85),smoothstep(.99989,.99995,sd));
 // Horizontal cloud layer sampled by world direction, with fading horizon.
 vec2 p=d.xz/max(.13,d.y+.13)*2.4+vec2(6.7,1.2);
 float base=fbm(p),detail=fbm(p*2.7+7.);
 float cloud=smoothstep(.43,.68,base+.10*detail);
 float fade=smoothstep(.025,.20,d.y);
 float shade=smoothstep(.34,.72,fbm(p+sunDirection.xz*.19));
 vec3 cloudColor=mix(vec3(.48,.54,.60),vec3(.96,.95,.90),shade);
 cloudColor+=vec3(.16,.10,.045)*pow(sd,12.);
 col=mix(col,cloudColor,cloud*fade*.87);
 col=mix(vec3(.62,.64,.59),col,smoothstep(-.12,.025,d.y));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function buildIndustrialSky(T,scene){
 const sky=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({
  uniforms:{sunDirection:{value:new T.Vector3(...SUN_POSITION).normalize()}},
  vertexShader:SKY_VERTEX,fragmentShader:SKY_FRAGMENT,
  side:T.BackSide,depthTest:true,depthWrite:false,depthFunc:T.LessEqualDepth,fog:false
 }));
 sky.name='InfiniteIndustrialSky';sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);return sky;
}
