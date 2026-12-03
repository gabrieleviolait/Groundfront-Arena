import {WALK_BOXES,SOLID_BOXES,RAY_BOXES} from './arena-layout.js?v=725';
const parts=[],buildings=[],ladders=[],bridges=[],stairs=[],tunnels=[];
const add=(kind,x,z,w,d,top,bottom)=>{const box=[x,z,w,d,top,bottom];parts.push({kind,box});return box;};
const slab=(kind,x,z,w,d,y)=>add(kind,x,z,w,d,y,y-.20);
const cells=new Set(),holes=new Set(),key=(x,z)=>x+','+z;
for(const x of [-34,34])for(let z=-34;z<=34;z+=4)cells.add(key(x,z));
for(let x=-34;x<=34;x+=4)for(const z of [-10,2,18])cells.add(key(x,z));
for(const x of [-14,6,22])for(let z=-10;z<=18;z+=4)cells.add(key(x,z));
for(const x of [-34,34])for(const z of [-34,-30,-26,26,30,34])holes.add(key(x,z));
for(let z=-46;z<=46;z+=4){
 let start=-46,kind=null;
 const flush=end=>{if(kind==='earth')add('earth',(start+end)/2,z,end-start+4,4,0,-4);else if(kind==='ceiling')add('ceiling',(start+end)/2,z,end-start+4,4,0,-.32);};
 for(let x=-46;x<=50;x+=4){const k=x>46?'end':holes.has(key(x,z))?'hole':cells.has(key(x,z))?'ceiling':'earth';if(k!==kind){if(kind!==null)flush(x-4);start=x;kind=k;}}
 for(let x=-46;x<=46;x+=4)if(cells.has(key(x,z)))tunnels.push([x,z,4,4]);
}
add('foundation',0,0,96,96,-4,-4.35);
function stair(kind,x,z,width,length,low,high,dir=1){
 const n=Math.ceil((high-low)/.20),d=length/n;
 for(let i=0;i<n;i++){const y=low+(i+1)*(high-low)/n;add(kind,x,z+dir*(i+.5-n/2)*d,width,d+.005,y,y-.18);}
 stairs.push({x,z,width,length,low,high,dir});
}
for(const x of [-34,34]){stair('tunnelStep',x,-30,3.8,12,-4,0,-1);stair('tunnelStep',x,30,3.8,12,-4,0,1);}
function building(id,x,z,levels){
 const w=14,d=16,h=levels*3.2;buildings.push({id,x,z,w,d,h,levels});
 const lane=x-5.0,main=x+1.65;
 for(let level=0;level<levels;level++){
  const y=level*3.2,top=y+3.2;
  for(const s of [-1,1]){
   const end=z+s*8;
   // Ground doors, upper windows/doorways, and solid headers.
   add('wall',x-4.9,end,4.2,.22,top,y);
   add('wall',x+4.0,end,6,.22,top,y);
   add('lintel',x-.9,end,3.8,.22,top,y+2.35);
   const side=x+s*7;
   add('wall',side,z-5,.22,6,top,y);
   add('wall',side,z+5,.22,6,top,y);
   add('lintel',side,z,.22,4,top,y+2.35);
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
  stair('step',lane,z,3.4,11.6,y,top,level%2===0?1:-1);
 }
 for(const s of [-1,1]){add('parapet',x+s*6.9,z,.18,15.8,h+.38,h);add('parapet',x,z+s*7.9,13.8,.18,h+.38,h);}
}
building('A / CONTROL',-16,-16,3);building('B / TOWER',4,-16,4);
building('C / WORKSHOP',-16,14,2);building('D / STORAGE',4,14,2);
function bridge(x1,x2,z,y,width=1.6){slab('wood', (x1+x2)/2,z,Math.abs(x2-x1),width,y);bridges.push({x1,x2,z,y,width});}
bridge(-9,-3,14,6.4);bridge(-9,-3,-16,9.6);bridge(11,17.4,-16,12.8);
// Internal tower crane: open steel framework, walkable machinery deck and boom.
for(const dx of [-1.4,1.4])for(const dz of [-1.4,1.4])add('crane',20+dx,-16+dz,.26,.26,15,0);
slab('craneDeck',20,-16,5.2,5.2,13.55);
slab('craneDeck',27,-16,10.5,1.65,13.55);
add('crane',20,-16,.7,.7,17,13.55);
for(const [x,z,w,d,h] of [[-25,0,3,3,1.25],[25,0,4,3,1.25],[28,6,5,3,2.5],[-5,32,4,3,1.3],[15,32,5,3,2.5],[-24,-30,6,2.5,2.6],[25,-30,6,2.5,2.6],[-25,27,3,3,1.25],[28,25,4,3,1.3]])add('cargo',x,z,w,d,h,0);
// Low ladders: E at the marked face, move onto the roof at the top.
ladders.push({x:25,z:1.75,low:0,high:1.25},{x:28,z:7.75,low:0,high:2.5},{x:-5,z:33.75,low:0,high:1.3},{x:15,z:33.75,low:0,high:2.5});
for(const s of [-1,1]){add('boundary',s*48,0,.3,96,4,-4);add('boundary',0,s*48,96,.3,4,-4);}
const spawns=[[-43,-40],[-43,-24],[-43,-8],[-43,8],[-43,24],[-43,40],[-28,40],[-28,-40]];
export const STEEL={id:'steel-maze',name:'Steel Maze',half:48,parts,boxes:parts.map(p=>p.box),buildings,ladders,bridges,stairs,tunnels,spawns:[spawns,spawns.map(([x,z])=>[-x,-z])]};
export const INDUSTRIAL={id:'industrial-yard',name:'Industrial Yard',half:32,boxes:RAY_BOXES,walk:WALK_BOXES,solid:SOLID_BOXES};
export const MAP_IDS=[INDUSTRIAL.id,STEEL.id];
export function getMap(id){return id===STEEL.id?STEEL:INDUSTRIAL;}
export const isMap=id=>MAP_IDS.includes(id);
