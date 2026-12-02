import {WAREHOUSES,warehouseParts} from './arena-layout.js?v=725';
// Interior art consumes exactly the same solid parts as movement geometry.
export function addWarehouses(T,scene,box,sign,m){
 const {wall,steel,trim,paint,yellow,white,glass,crate,roof}=m;
 const floorMat=new T.MeshStandardMaterial({color:0x85877d,roughness:.94});
 const shelf=new T.MeshStandardMaterial({color:0x545e5d,roughness:.77,metalness:.22});
 const cartons=new T.MeshStandardMaterial({color:0x928064,roughness:.98});
 const lamp=new T.MeshStandardMaterial({color:0xe5e9d8,emissive:0xd9e8cc,emissiveIntensity:1.6});
 const stripe=new T.MeshStandardMaterial({color:0xbaa050,roughness:.94});
 for(const wh of WAREHOUSES){
  const {id,x,z,w,d,h,door}=wh;
  for(const {kind,box:b} of warehouseParts(wh)){
   const [a,c,bw,bd,top,bottom]=b,mid=(top+bottom)/2;
   if(kind==='rack'){
    // Filled storage shelves match their collision envelope.
    box(bw,top,bd,shelf,a,mid,c);
    for(const s of [-1,1])for(const q of [-1,1])box(.055,top,.055,steel,a+s*(bw/2-.027),mid,c+q*(bd/2-.027));
    for(let y=.12;y<top;y+=.64){box(bw+.005,.07,bd+.005,steel,a,y,c);for(let n=-.65;n<=.65;n+=.65)box(bw+.007,.45,.56,cartons,a,y+.28,c+n);}
   }else if(kind==='cargo'){
    box(bw,top,bd,crate,a,mid,c);
    for(const s of [-1,1]){box(.018,top,.06,trim,a+s*bw/2,mid,c);box(bw,.065,bd,steel,a,top*.24,c);}
   }else{
    box(bw,top-bottom,bd,kind==='roof'?roof:wall,a,mid,c);
   }
  }
  // Seamless floor inset, lane paint, and wall dado.
  box(w-.40,.008,d-.40,floorMat,x,.004,z);
  for(const s of [-1,1]){
   box(.055,.007,d-1.0,stripe,x+s*1.12,.012,z);
   box(.022,.20,d-.42,trim,x+s*(w/2-.212),.10,z);
   for(let j=-d/2+.7;j<d/2-.5;j+=2.0){
    box(.018,.45,1.18,trim,x+s*(w/2+.004),2.88,z+j);
    box(.022,.36,1.08,glass,x+s*(w/2+.018),2.88,z+j);
   }
  }
  for(let j=-d/2+.8;j<d/2-.5;j+=1.8){
   box(w-.42,.006,.020,trim,x,.012,z+j);
   box(w-.4,.13,.10,steel,x,h-.29,z+j);
  }
  // Fully open loading doors, with roller shutters visibly retracted above the gap.
  for(const s of [-1,1]){
   const end=z+s*d/2;
   for(const a of [-1,1]){
    box(.08,2.85,.075,steel,x+a*(door/2+.04),1.425,end-s*.045);
    for(let k=0;k<5;k++)box(.10,.12,.02,k%2?trim:yellow,x+a*(door/2+.07),.13+k*.12,end+s*.015);
   }
   box(door+.14,.20,.21,steel,x,2.99,end-s*.10);
   for(let j=0;j<4;j++)box(door,.035,.025,trim,x,2.89+j*.055,end+s*.012);
   sign(id+' / OPEN',x,3.38,end+s*.025,s===1?0:Math.PI,2.25,.36);
   // Threshold markings are flat and do not obstruct traversal.
   for(let j=-1.1;j<1.2;j+=.30)box(.17,.006,.33,stripe,x+j,.014,end-s*.25,0,-0);
  }
  for(const dz of [-3.1,0,3.1]){
   box(.34,.10,1.05,steel,x,h-.42,z+dz);
   box(.25,.035,.91,lamp,x,h-.485,z+dz);
  }
  for(const dz of [-2.7,2.7]){const light=new T.PointLight(0xffeed4,8.5,6.0,2);light.position.set(x,h-.63,z+dz);scene.add(light);}
  for(let j=-w/2+.45;j<w/2;j+=.65)box(.05,.035,d,steel,x+j,h+.018,z);
  box(w+.06,.12,d+.06,steel,x,h-.04,z);
  // Thin fascia only: do not cover the roof with a second full solid slab.
  for(const s of [-1,1])box(w+.06,.14,.12,trim,x,h+.065,z+s*(d/2-.06));
 }
}
