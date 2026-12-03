import test from 'node:test';import assert from 'node:assert/strict';import {STEEL,INDUSTRIAL,getMap} from '../public/maps.js';import {steelBlocked,steelSupport,steelMove,steelGrounded} from '../public/steel-physics.js';import {makeWorld,spawn,snapshot,move,cleanInput} from '../public/sim.js';import {makeOnlineMatch,joinOnline,onlineSnapshot} from '../public/population.js';
test('larger map contains real vertical structures and underground routes',()=>{assert.equal(STEEL.half,48);assert.equal(INDUSTRIAL.half,32);assert.equal(STEEL.buildings.length,8);assert.ok(STEEL.buildings.some(b=>b.levels===4));assert.ok(STEEL.bridges.length>=5);assert.ok(STEEL.tunnels.length>60);assert.equal(steelSupport(-34,2,-3),-4);assert.equal(steelBlocked(-34,2,-4),false);assert.equal(steelBlocked(-42,2,-4),true);assert.equal(steelSupport(-34,2,0),0);assert.equal(steelSupport(20,-16,13.55),13.55);});
test('all steel map spawns are free and snapshot map is isolated',()=>{const w=makeOnlineMatch('tdm',16,'steel-maze');joinOnline(w,'a','A');const s=onlineSnapshot(w);assert.equal(s.mapId,'steel-maze');assert.ok(s.players.every(p=>p.mapId==='steel-maze'&&!steelBlocked(p.x,p.z,p.y)));assert.equal(makeWorld().mapId,'industrial-yard');});
test('player can climb a low ladder and dismount onto cargo',()=>{const l=STEEL.ladders[0],p={mapId:'steel-maze',x:l.x,z:l.z,y:0,vy:0};for(let n=0;n<20;n++)move(p,cleanInput({climb:true}),.05);assert.equal(p.y,l.high);for(let n=0;n<5;n++)move(p,cleanInput({z:-1}),.05);assert.equal(p.y,l.high);assert.ok(steelGrounded(p));});
test('underground and roof surfaces do not snap players through ceilings',()=>{let p={mapId:'steel-maze',x:-34,z:2,y:-4,vy:0};for(let n=0;n<30;n++)steelMove(p,0,0,.05,n===0);assert.equal(p.y,-4);assert.ok(steelGrounded(p));let roof={mapId:'steel-maze',x:20,z:-16,y:13.55,vy:0};assert.ok(steelGrounded(roof));});
test('stair entrance connects surface to underground and back',()=>{let p={mapId:'steel-maze',x:-34,z:-36.7,y:0,vy:0};for(let n=0;n<140;n++)steelMove(p,0,.105,.05,false);assert.ok(p.z>-24&&p.y< -3.5,JSON.stringify(p));for(let n=0;n<140;n++)steelMove(p,0,-.105,.05,false);assert.ok(p.z< -36&&Math.abs(p.y)<.05,JSON.stringify(p));});

test('interior staircase reaches every level of the tower',()=>{const b=STEEL.buildings.find(b=>b.levels===4),p={mapId:STEEL.id,x:b.x-5,z:b.z-6.8,y:0,vy:0};function walk(dx,dz,n=130){for(let i=0;i<n;i++)steelMove(p,dx/n,dz/n,.05,false);for(let i=0;i<15;i++)steelMove(p,0,0,.05,false);}for(let level=0;level<b.levels;level++){walk(0,13.6);assert.ok(Math.abs(p.y-(level+1)*3.2)<.23,'level '+level+' '+JSON.stringify(p));if(level<b.levels-1){walk(6.5,0,65);walk(0,-13.6);walk(-6.5,0,65);assert.ok(Math.abs(p.x-(b.x-5))<.15&&Math.abs(p.z-(b.z-6.8))<.15,JSON.stringify(p));}}assert.ok(steelGrounded(p));});
test('a jump from the wooden walkway reaches the crane deck',()=>{const p={mapId:STEEL.id,x:16.5,z:-16,y:12.8,vy:0};assert.ok(steelGrounded(p));for(let i=0;i<9;i++)steelMove(p,.235,0,.05,i===0);for(let i=0;i<25;i++)steelMove(p,0,0,.05,false);assert.ok(p.x>17.4);assert.ok(Math.abs(p.y-13.55)<.00001,JSON.stringify(p));assert.ok(steelGrounded(p));});

test('peripheral annexes, low platforms and connected covers are shared collision geometry',()=>{assert.equal(STEEL.buildings.filter(b=>b.annex).length,4);assert.equal(STEEL.parkour.length,4);for(const route of STEEL.parkour){assert.ok(route.chain[0][4]<1&&route.chain[1][4]-route.chain[0][4]<1.7);for(const [x,z,w,d,top] of route.chain){assert.equal(steelBlocked(x,z,0),true);assert.equal(steelSupport(x,z,top),top);}}for(const b of STEEL.buildings.filter(b=>b.annex)){assert.equal(steelBlocked(b.x,b.z,0),false,b.id);for(const s of [-1,1])assert.equal(steelBlocked(b.x,b.z+s*b.d/2,0),false,b.id);assert.equal(steelSupport(b.x,b.z,b.h),b.h);}});
test('tunnel fixtures never occupy open staircase cells',()=>{for(const [x,z] of STEEL.fixtures)assert.ok(STEEL.parts.some(p=>p.kind==='ceiling'&&Math.abs(x-p.box[0])<p.box[2]/2&&Math.abs(z-p.box[1])<p.box[3]/2));assert.ok(!STEEL.fixtures.some(([x,z])=>Math.abs(x)===34&&Math.abs(z)>=26));});
test('crane mast is solid below deck, deck and boom remain reachable',()=>{assert.ok(steelBlocked(20,-16,0));assert.ok(steelBlocked(20,-16,10));assert.equal(steelBlocked(18.5,-16,13.55),false);assert.equal(steelSupport(27,-16,13.55),13.55);assert.equal(steelSupport(31.3,-16,14.15),14.15);});
test('real glazing blocks crossing without closing entrance openings',()=>{assert.ok(STEEL.windows.length>30);for(const v of STEEL.windows){const bottom=v.y-v.h/2;assert.ok(steelBlocked(v.x,v.z,bottom+.1));}assert.equal(steelBlocked(3.1,-24,0),false);});

test('parkour route reaches a peripheral roof using the higher platform',()=>{const p={mapId:STEEL.id,x:-28.8,z:-14,y:1.95,vy:0};assert.ok(steelGrounded(p));for(let i=0;i<15;i++)steelMove(p,-.235,0,.05,i===0);for(let i=0;i<30;i++)steelMove(p,0,0,.05,false);assert.ok(p.x<-31,JSON.stringify(p));assert.ok(Math.abs(p.y-3.25)<.001,JSON.stringify(p));assert.ok(steelGrounded(p));});
test('stair guardrails have collision while the central flight stays accessible',()=>{const t=STEEL.stairs.find(t=>t.low===0&&t.high===3.2);assert.ok(STEEL.parts.some(p=>p.kind==='stairGuard'&&Math.abs(p.box[0]-(t.x-t.width/2+.065))<1e-8));assert.equal(steelBlocked(t.x,t.z-t.length/2+.10,.2),false);});

test('all four peripheral parkour chains lead from the low platform to the roof',()=>{for(const r of STEEL.parkour){const [lo,hi]=r.chain,dx=Math.sign(hi[0]-lo[0])*.235,dz=Math.sign(hi[1]-lo[1])*.235,p={mapId:STEEL.id,x:lo[0],z:lo[1],y:lo[4],vy:0};for(const top of [hi[4],3.25]){for(let i=0;i<15;i++)steelMove(p,dx,dz,.05,i===0);for(let i=0;i<30;i++)steelMove(p,0,0,.05,false);assert.ok(Math.abs(p.y-top)<.001,r.id+' '+JSON.stringify(p));assert.ok(steelGrounded(p));}}});

test('roof access shelters have clear exit and protected stair openings',()=>{assert.equal(STEEL.roofAccess.length,4);for(const r of STEEL.roofAccess){assert.equal(steelBlocked(r.x,r.z,r.y),false);assert.equal(steelSupport(r.x,r.z,r.y),r.y);assert.ok(STEEL.parts.some(p=>p.kind==='roofCap'&&p.box[0]===r.x&&p.box[4]>r.y+2.5));assert.equal(steelBlocked(r.x,r.z,r.y+1.1),true);}assert.equal(steelBlocked(10.9,-16,12.8),false);});
test('crane cabin and intermediate tip step leave boom passage open',()=>{assert.ok(steelBlocked(20,-18,13.55));assert.equal(steelBlocked(19,-16,13.55),false);assert.equal(steelSupport(29.95,-16,13.83),13.83);assert.equal(steelSupport(31.3,-16,14.15),14.15);});

test('each peripheral service ladder reaches its roof without crossing a doorway',()=>{const ls=STEEL.ladders.filter(l=>l.roof);assert.equal(ls.length,4);for(const l of ls){const p={mapId:STEEL.id,x:l.x,z:l.z,y:0,vy:0};assert.ok(!steelBlocked(p.x,p.z,p.y),JSON.stringify(l));for(let n=0;n<26;n++)move(p,cleanInput({climb:true}),.05);assert.equal(p.y,l.high,JSON.stringify(p));for(let n=0;n<6;n++)move(p,cleanInput({z:-1}),.05);assert.ok(steelGrounded(p),JSON.stringify(p));assert.equal(p.y,l.high);}});

test('all buildings have continuous physical roof cornices',()=>{
 for(const b of STEEL.buildings){
  const lips=STEEL.parts.filter(p=>p.kind==='cornice'&&Math.abs(p.box[4]-b.h)<1e-8&&Math.abs(p.box[0]-b.x)<=b.w/2+.35&&Math.abs(p.box[1]-b.z)<=b.d/2+.35);
  assert.equal(lips.length,4,b.id);
  for(const {box:p} of lips)assert.equal(steelSupport(p[0],p[1],b.h),b.h);
 }
});
test('player can run and jump along a cornice and falls after leaving its support',()=>{
 const b=STEEL.buildings.find(b=>b.annex),p={mapId:STEEL.id,x:b.x-2,z:b.z-b.d/2-.5,y:b.h,vy:0};
 assert.ok(steelGrounded(p));for(let i=0;i<10;i++)move(p,cleanInput({x:1,sprint:true}),.05);
 assert.ok(p.x>b.x+1);assert.equal(p.y,b.h);assert.ok(steelGrounded(p));
 for(let i=0;i<10;i++)steelMove(p,-.15,0,.05,i===0);
 for(let i=0;i<30;i++)steelMove(p,0,0,.05,false);
 assert.equal(p.y,b.h);assert.ok(steelGrounded(p));
 for(let i=0;i<18;i++)steelMove(p,0,-.12,.05,false);
 for(let i=0;i<30;i++)steelMove(p,0,0,.05,false);
 assert.ok(p.y<b.h-.5,JSON.stringify(p));
});
