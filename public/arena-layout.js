// Shared fictional arena layout. [x,z,width,depth,top,bottom?].
export const SOLID_BOXES=[[-15,-8,8,2,3],[-15,8,8,2,3],[15,-8,8,2,3],[15,8,8,2,3],[-23,0,3,13,4],[23,0,3,13,4],[0,-5,4,4,2.4],[0,9,7,3,2.4],[-8,4,2,2,1.3],[8,-4,2,2,1.3],[-23,-23,6,6,2.5],[23,23,6,6,2.5],[-5,24,7,2,2.5],[5,-24,7,2,2.5]];
export const WAREHOUSES=[{id:'WH-01',x:-9,z:-19,w:5,d:11,h:3.8,door:2.8},{id:'WH-02',x:9,z:19,w:5,d:11,h:3.8,door:2.8}];
export function warehouseParts({x,z,w,d,h,door}){
 const t=.20,roof=.18,opening=2.85,wallHeight=h-roof,parts=[];
 const add=(kind,x,z,w,d,top,bottom=0)=>parts.push({kind,box:[x,z,w,d,top,bottom]});
 for(const s of [-1,1]){
  add('wall',x+s*(w-t)/2,z,t,d,wallHeight);
  const end=z+s*(d-t)/2,wing=(w-door)/2;
  for(const a of [-1,1])add('jamb',x+a*(door/2+wing/2),end,wing,t,wallHeight);
  add('lintel',x,end,door,t,wallHeight,opening);
  // Side storage stays outside the central walking aisle.
  add('rack',x+s*1.65,z+s*1.9,.70,2.0,2.12);
  add('cargo',x+s*1.65,z-s*1.75,.76,1.10,1.20);
 }
 add('roof',x,z,w,d,h,wallHeight);
 return parts;
}
export const WAREHOUSE_PARTS=WAREHOUSES.flatMap(warehouseParts);
export const WALK_BOXES=[...SOLID_BOXES,...WAREHOUSE_PARTS.filter(p=>p.box[5]===0).map(p=>p.box)];
export const RAY_BOXES=[...SOLID_BOXES,...WAREHOUSE_PARTS.map(p=>p.box)];
