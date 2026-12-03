import {WALK_BOXES,SOLID_BOXES,RAY_BOXES} from './arena-layout.js?v=725';
const parts=[],buildings=[],ladders=[],bridges=[],stairs=[],tunnels=[],fixtures=[],windows=[],parkour=[],roofAccess=[];
const add=(kind,x,z,w,d,top,bottom)=>{const box=[x,z,w,d,top,bottom];parts.push({kind,box});return box;};
const slab=(kind,x,z,w,d,y)=>add(kind,x,z,w,d,y,y-.20);
// Solid, continuous roof coping shared by visuals and collision.
function cornice(x,z,w,d,h){
 for(const s of [-1,1]){
  add('cornice',x,z+s*(d/2+.34),w+1.44,.76,h,h-.16);
  add('cornice',x+s*(w/2+.34),z,.76,d+.12,h,h-.16);
 }
}
const cells=new Set(),holes=new Set(),key=(x,z)=>x+','+z;
for(const x of [-34,34])for(let z=-34;z<=34;z+=4)cells.add(key(x,z));
for(let x=-34;x<=34;x+=4)for(const z of [-10,2,18])cells.add(key(x,z));
for(const x of [-14,6,22])for(let z=-10;z<=18;z+=4)cells.add(key(x,z));
for(const x of [-34,34])for(const z of [-34,-30,-26,26,30,34])holes.add(key(x,z));
for(let z=-46;z<=46;z+=4){
 let start=-46,kind=null;
 const flush=end=>{if(kind==='earth')add('earth',(start+end)/2,z,end-start+4,4,0,-4);else if(kind==='ceiling')add('ceiling',(start+end)/2,z,end-start+4,4,0,-.32);};
 for(let x=-46;x<=50;x+=4){const k=x>46?'end':holes.has(key(x,z))?'hole':cells.has(key(x,z))?'ceiling':'earth';if(k!==kind){if(kind!==null)flush(x-4);start=x;kind=k;}}
 for(let x=-46;x<=46;x+=4)if(cells.has(key(x,z))){tunnels.push([x,z,4,4]);if(!holes.has(key(x,z)))fixtures.push([x,z]);}
}
add('foundation',0,0,96,96,-4,-4.35);
function stair(kind,x,z,width,length,low,high,dir=1){
 const n=Math.ceil((high-low)/.20),d=length/n;
 for(let i=0;i<n;i++){const y=low+(i+1)*(high-low)/n;add(kind,x,z+dir*(i+.5-n/2)*d,width,d,y,y-.18);}
 stairs.push({x,z,width,length,low,high,dir});
 for(let i=0;i<n;i++){const y=low+(i+1)*(high-low)/n;add('stairGuard',x-width/2+.065,z+dir*(i+.5-n/2)*d,.075,d,y+.91,y);}
}
for(const x of [-34,34]){stair('tunnelStep',x,-30,3.8,12,-4,0,-1);stair('tunnelStep',x,30,3.8,12,-4,0,1);}
// Real recessed windows: wall sections surround the pane rather than hiding a painted window.
function facadeWindow(x,z,w,bottom,top){
 const sill=bottom+.92,head=bottom+2.12,pane=w-.76;
 add('wall',x,z,w,.22,sill,bottom);add('wall',x,z,w,.22,top,head);
 for(const side of [-1,1])add('wall',x+side*(w+pane)/4,z,(w-pane)/2,.22,head,sill);
 add('glass',x,z,pane,.075,head,sill);windows.push({x,z,w:pane,y:(sill+head)/2,h:head-sill,axis:'z'});
}
function building(id,x,z,levels){
 const w=14,d=16,h=levels*3.2;buildings.push({id,x,z,w,d,h,levels});cornice(x,z,w,d,h);
 const lane=x-5.0,main=x+1.65;
 for(let level=0;level<levels;level++){
  const y=level*3.2,top=y+3.2;
  for(const s of [-1,1]){
   const end=z+s*8;
   // Ground doors, upper windows/doorways, and solid headers.
   facadeWindow(x-4.9,end,4.2,y,top);
   facadeWindow(x+4.0,end,6,y,top);
   add('lintel',x-.9,end,3.8,.22,top,y+2.35);
   const side=x+s*7;
   add('wall',side,z-5,.22,6,top,y);
   add('wall',side,z+5,.22,6,top,y);
   add('lintel',side,z,.22,4,top,y+2.35);
   // Preserve the ground access and the control-to-tower bridge door.
   if(level>0&&!(id.startsWith('B /')&&s===-1&&level===3)){
    add('wall',side,z,.22,4,y+.85,y);
    add('glass',side,z,.075,4,y+2.35,y+.85);
    windows.push({x:side,z,w:4,y:y+1.6,h:1.5,axis:'x'});
   }
  }
  // Rooms separated by partitions with a walk-through central opening.
  for(const offset of [-3.1,3.1]){
   add('partition',x-.9,z+offset,1.8,.16,top-.2,y);
   add('partition',x+5.25,z+offset,3.5,.16,top-.2,y);
   add('lintel',x+2.1,z+offset,4.2,.16,top-.2,y+2.25);
  }
  add('cabinet',x+5.6,z-5.7,1.1,2.1,y+1.25,y);
  add('desk',x+3.7,z+5.5,2.3,.9,y+.85,y);
  // Stair shaft open throughout; at each end a landing joins the room floor.
  slab('floor',main,z,10.7,15.8,top);
  for(const s of [-1,1])slab('landing',lane,z+s*6.9,3.9,2.2,top);
  stair('step',lane,z,3.4,11.6,y,top,1);
 }
 // Roof landing has a weather shelter open toward the staircase and main roof.
 const access={x:lane,z:z+6.75,y:h};roofAccess.push(access);
 add('roofWall',lane-1.67,z+6.7,.16,2.4,h+2.65,h);
 add('roofWall',lane,z+7.75,3.4,.16,h+2.65,h);
 slab('roofCap',lane,z+6.65,3.55,2.65,h+2.85);
 // Protect the open stair shaft while leaving both landings clear.
 add('roofGuard',x-3.48,z,.075,9.3,h+.98,h);
 // Leave a proper opening at each actual roof-level wooden bridge.
 for(const s of [-1,1]){
  const exit=(s===1&&(id.startsWith('A /')||id.startsWith('B /')||id.startsWith('C /')))||(s===-1&&id.startsWith('D /'));
  if(exit){for(const k of [-1,1])add('parapet',x+s*6.9,z+k*4.5,.18,6.8,h+.38,h);}
  else add('parapet',x+s*6.9,z,.18,15.8,h+.38,h);
  add('parapet',x,z+s*7.9,13.8,.18,h+.38,h);
 }
 // Rooftop ventilation units occupy a corner outside the traversal lane.
 add('hvac',x+4.9,z-5.8,1.35,1.45,h+.85,h);

}
building('A / CONTROL',-16,-16,3);building('B / TOWER',4,-16,4);
building('C / WORKSHOP',-16,14,2);building('D / STORAGE',4,14,2);
function bridge(x1,x2,z,y,width=1.6){if(x1>x2)[x1,x2]=[x2,x1];slab('wood', (x1+x2)/2,z,Math.abs(x2-x1),width,y);bridges.push({x1,x2,z,y,width});}
bridge(-9,-3,14,6.4);bridge(-9,-3,-16,9.6);bridge(11,17.4,-16,12.8);
// Internal tower crane: open steel framework, walkable machinery deck and boom.
// Closed mast collision envelope, matching the fenced lattice; the deck is still walkable.
add('craneCore',20,-16,3.06,3.06,13.55,0);
for(const dx of [-1.4,1.4])for(const dz of [-1.4,1.4])add('crane',20+dx,-16+dz,.26,.26,15,0);
slab('craneDeck',20,-16,5.2,5.2,13.55);
slab('craneDeck',27.425,-16,9.65,1.65,13.55);
add('crane',20,-16,.7,.7,17,13.55);
for(const s of [-1,1])add('craneRail',27.425,-16+s*.81,9.65,.065,14.35,13.55);
slab('craneDeck',31.3,-16,1.7,1.62,14.15);
slab('craneDeck',29.95,-16,1.0,1.45,13.83);
// Cabin is on the outside of the deck, not across the bridge or boom approach.
add('craneCabin',20,-18.0,1.65,1.04,15.78,13.55);
add('craneBase',20,-16,3.42,3.42,.34,0);
for(const [x,z,w,d,h] of [[-25,0,3,3,1.25],[25,0,4,3,1.25],[28,6,5,3,2.5],[-5,32,4,3,1.3],[15,32,5,3,2.5],[-24,-30,6,2.5,2.6],[25,-30,6,2.5,2.6],[-25,27,3,3,1.25],[28,25,4,3,1.3]])add('cargo',x,z,w,d,h,0);
// Low ladders: E at the marked face, move onto the roof at the top.
ladders.push({x:25,z:1.75,low:0,high:1.25},{x:28,z:7.75,low:0,high:2.5},{x:-5,z:33.75,low:0,high:1.3},{x:15,z:33.75,low:0,high:2.5});
// Four peripheral service buildings, separate from the central tower stair geometry.
function annex(id,x,z){
 const w=10,d=8,h=3.25;buildings.push({id,x,z,w,d,h,levels:1,annex:true});cornice(x,z,w,d,h);
 for(const s of [-1,1]){
  const end=z+s*d/2;
  for(const a of [-1,1])facadeWindow(x+a*3.35,end,3.3,0,h);
  add('lintel',x,end,3.4,.22,h,2.4);
  const side=x+s*w/2;add('wall',side,z-2.85,.22,2.3,h,0);add('wall',side,z+2.85,.22,2.3,h,0);
  add('wall',side,z,.22,3.4,.85,0);add('wall',side,z,.22,3.4,h,2.3);
  add('glass',side,z,.075,3.4,2.3,.85);windows.push({x:side,z,w:3.4,y:1.575,h:1.45,axis:'x'});
 }
 slab('floor',x,z,w,d,h);
 // Service ladder at the rear wall, offset from the doorway and parkour chains.
 ladders.push({x:x-3,z:z+d/2+.54,low:0,high:h,roof:true,exitZ:z+d/2-.24});
 add('cabinet',x-3.5,z-2.3,1.2,1.8,1.2,0);
 add('desk',x+3.3,z+2.4,1.9,1.0,.85,0);
}
annex('E / SERVICE',-36,-14);annex('F / DEPOT',36,12);annex('G / MAINTENANCE',-12,38);annex('H / LOGISTICS',12,-38);
function cargo(x,z,w,d,h){return add('cargo',x,z,w,d,h,0);}
function approach(id,points){
 const chain=points.map(([x,z,w,d,h])=>cargo(x,z,w,d,h));parkour.push({id,chain});
}
approach('E',[[-25.8,-14,2.4,2.6,.75],[-28.8,-14,2.6,2.6,1.95]]);
approach('F',[[25.8,12,2.4,2.6,.75],[28.8,12,2.6,2.6,1.95]]);
approach('G',[[-15,28.5,2.6,2.4,.75],[-15,31.5,2.6,2.6,1.95]]);
approach('H',[[15,-28.5,2.6,2.4,.75],[15,-31.5,2.6,2.6,1.95]]);
for(const c of [[-38,3,3.6,3.2,1.1],[-38,10,3.6,3.2,1.1],[-38,21,3.2,3.6,1.25],[38,-22,3.5,3.5,1.2],[38,-9,3.8,3,2.4],[39,23,3.4,3.4,1.3],[-6,-38,4,3,1.15],[-17,-34,3,3.4,1.1],[22,38,5,3,2.45],[6,39,4,3,1.2],[-29,-21,3,2.7,.85],[29,-11,3.4,2.7,1.15],[-27,17,2.4,2.4,.65],[21,20,3.4,2.8,1.1]])cargo(...c);
function plankZ(x,z1,z2,y,w=1.35){slab('wood',x,(z1+z2)/2,w,Math.abs(z2-z1),y);}
plankZ(-38,4.6,8.4,1.1);
for(const [x,z] of [[-26,-8],[27,18],[0,30],[17,-27],[-37,-2],[36,-3]])add('wood',x,z,2.5,.85,.07,0);
bridge(-30.1,-31,-14,1.95,1.35);bridge(30.1,31,12,1.95,1.35);
plankZ(-15,32.8,34,1.95);plankZ(15,-34,-32.8,1.95);
for(const s of [-1,1]){add('boundary',s*48,0,.3,96,4,-4);add('boundary',0,s*48,96,.3,4,-4);}
const spawns=[[-43,-40],[-43,-24],[-43,-8],[-43,8],[-43,24],[-43,40],[-28,40],[-28,-40]];
export const STEEL={id:'steel-maze',name:'Steel Maze',half:48,parts,boxes:parts.map(p=>p.box),buildings,ladders,bridges,stairs,tunnels,fixtures,windows,parkour,roofAccess,spawns:[spawns,spawns.map(([x,z])=>[-x,-z])]};
export const INDUSTRIAL={id:'industrial-yard',name:'Industrial Yard',half:32,boxes:RAY_BOXES,walk:WALK_BOXES,solid:SOLID_BOXES};
export const MAP_IDS=[INDUSTRIAL.id,STEEL.id];
export function getMap(id){return id===STEEL.id?STEEL:INDUSTRIAL;}
export const isMap=id=>MAP_IDS.includes(id);
