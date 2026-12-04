import test from 'node:test';import assert from 'node:assert/strict';import {makeWorld,spawn,step,blocked} from '../public/sim.js';import {visible,canPerceive,route,makeBotState,updateBot} from '../public/bot.js';
test('bot cannot see through solid cover',()=>{assert.equal(visible({x:0,z:-10},{x:0,z:0}),false);assert.equal(visible({x:0,z:20},{x:0,z:15}),true);});
test('route navigates around obstacles',()=>{let p=route({x:0,z:-10},{x:0,z:0});assert.ok(p.length>0);assert.ok(p.every(q=>!blocked(q.x,q.z)));});
test('bot participates in local simulation and moves',()=>{let w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');step(w);let start=[b.x,b.z],s=makeBotState();for(let i=0;i<200;i++){updateBot(w,b,a,s,.05,()=>.9);step(w);}assert.ok(Math.hypot(b.x-start[0],b.z-start[1])>1);assert.equal(w.players.size,2);});
test('bot does not fire through cover',()=>{let w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');Object.assign(a,{x:0,z:0,shield:0});Object.assign(b,{x:0,z:-10,yaw:Math.PI});updateBot(w,b,a,makeBotState(),.05,()=>.9);assert.equal(b.input.fire,false);});

test('practice bot moves slower and never sprints',()=>{let w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');Object.assign(a,{x:0,z:15});Object.assign(b,{x:0,z:29,yaw:0});updateBot(w,b,a,makeBotState(),.05,()=>.9);assert.equal(b.input.sprint,false);assert.ok(Math.hypot(b.input.x,b.input.z)<1);assert.ok(b.input.z<0);});
test('practice bot waits before firing and pauses after three shots',()=>{let w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');Object.assign(a,{x:0,z:15,shield:0});Object.assign(b,{x:0,z:20,yaw:0,cool:0,reload:0});let s=makeBotState();w.time=10;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,false);w.time=10.6;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,false);for(let t of [10.9,11.4,11.9]){w.time=t;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,true);}w.time=12.4;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,false);w.time=13.0;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,true);});

test('hidden targets cannot steer a bot, even when their position changes',()=>{
 const w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(b,{x:0,z:-10,yaw:Math.PI});
 const left={...a,x:0,z:0,y:0},right={...a,x:0,z:-17,y:0};
 const s1=makeBotState(),s2=makeBotState();
 const copy={...b,input:{...b.input}};
 updateBot(w,b,left,s1,.05,()=>.6);
 updateBot(w,copy,right,s2,.05,()=>.6);
 assert.deepEqual(b.input,copy.input);assert.deepEqual(s1.path,s2.path);
 assert.equal(b.input.fire,false);
});

test('steel navigation distinguishes the tunnel from the surface and rejects vertical shortcuts',()=>{
 const a={mapId:'steel-maze',x:-34,z:2,y:-4},b={mapId:'steel-maze',x:-34,z:2,y:0};
 const path=route(a,b);
 assert.ok(path.length>1);
 assert.ok(path.some(p=>p.y>-4&&p.y<0));
 assert.ok(path.some(p=>Math.abs(p.z)>=24));
});

test('bot remembers a seen target without tracking its later hidden coordinates',()=>{
 const w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(a,{x:0,z:15,y:0});Object.assign(b,{x:0,z:20,y:0,yaw:0});
 const s=makeBotState();w.time=1;updateBot(w,b,a,s,.05,()=>.6);
 assert.equal(s.memory.kind,'visual');assert.equal(s.memory.z,15);
 Object.assign(a,{x:0,z:29});w.time=2;updateBot(w,b,a,s,.05,()=>.6);
 assert.equal(s.memory.z,15);assert.equal(b.input.fire,false);
});
test('a nearby enemy shot creates a temporary approximate clue even outside the view',()=>{
 const w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(a,{x:0,z:25,y:0});Object.assign(b,{x:0,z:20,y:0,yaw:0});
 const s=makeBotState();w.time=10;w.noises.push({id:a.id,team:a.team,x:a.x,y:a.y,z:a.z,mapId:w.mapId,time:10});
 updateBot(w,b,a,s,.05,()=>.6);
 assert.equal(s.memory.kind,'sound');assert.notEqual(s.memory.z,a.z);assert.equal(b.input.fire,false);
 w.time=24;updateBot(w,b,a,s,.05,()=>.6);assert.equal(s.memory,null);
});
test('human bot can engage a visibly elevated opponent instead of only seeking its floor',()=>{
 const w=makeWorld('ffa','steel-maze'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(a,{x:-43,z:-40,y:5,shield:0});Object.assign(b,{x:-43,z:-32,y:0,yaw:0,cool:0,reload:0});
 const s=makeBotState();w.time=10;updateBot(w,b,a,s,.05,()=>.5);w.time=11;updateBot(w,b,a,s,.05,()=>.5);
 assert.equal(b.input.fire,true);assert.ok(b.input.pitch>.2);
});
test('annex roof routes use an explicit ladder climb',()=>{
 const a={mapId:'steel-maze',x:-39,z:-9,y:0},b={mapId:'steel-maze',x:-39,z:-11,y:3.25};
 const p=route(a,b);assert.ok(p.some(q=>q.action==='climb'));
});

test('elevated annex route includes a physically simulated drop to ground',()=>{
 const a={mapId:'steel-maze',x:-36,z:-14,y:3.25},b={mapId:'steel-maze',x:-36,z:-6,y:0};
 const path=route(a,b);assert.ok(path.some(p=>p.action==='drop'));
 assert.equal(path.at(-1).y,0);
});

test('crane navigation has actual jumps and reaches the center of the boom',()=>{
 const a={mapId:'steel-maze',x:16.5,z:-16,y:12.8},b={mapId:'steel-maze',x:26,z:-16,y:13.55};
 const path=route(a,b);assert.ok(path.some(p=>p.action==='jump'),JSON.stringify(path));assert.equal(path.at(-1).x,26);assert.equal(path.at(-1).y,13.55);
});
test('ground to crane route includes tower ascent and bridge jump',()=>{
 const a={mapId:'steel-maze',x:-1,z:-22.8,y:0},b={mapId:'steel-maze',x:26,z:-16,y:13.55};
 const path=route(a,b);assert.ok(path.some(p=>p.y>=3.2&&p.y<12.8));assert.ok(path.some(p=>p.action==='jump'));assert.equal(path.at(-1).y,13.55);
});

test('soldiers see farther and have wider peripheral awareness without seeing through cover',()=>{
 const w=makeWorld('ffa','steel-maze'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(b,{x:-44,z:33,y:0,yaw:0});
 Object.assign(a,{x:-44,z:-33,y:0});
 assert.equal(canPerceive(b,a),true);assert.equal(canPerceive({...b,zombie:true},a),false);
 Object.assign(b,{x:-44,z:-20,y:0,yaw:Math.PI/2});Object.assign(a,{x:-44,z:-30,y:0});
 assert.equal(canPerceive(b,a),true);assert.equal(canPerceive({...b,zombie:true},a),false);
 Object.assign(b,{x:0,z:-10,y:0,mapId:'industrial-yard',yaw:Math.PI});Object.assign(a,{x:0,z:0,y:0,mapId:'industrial-yard'});
 assert.equal(canPerceive(b,a),false);
});
test('full match soldier engages distant visible targets and retains reaction through brief obstruction',()=>{
 const w=makeWorld('ffa','steel-maze');w.brains=new Map();
 const a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(a,{x:-44,z:-20,y:0,shield:0});
 Object.assign(b,{x:-44,z:15,y:0,yaw:0,cool:0,reload:0});
 const s=makeBotState();w.time=10;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,false);
 w.time=10.4;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,true);assert.equal(b.input.aim,true);
 w.time=10.5;updateBot(w,b,{hp:0},s,.05,()=>.5);assert.equal(b.input.fire,false);
 w.time=10.8;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,true);
});
test('soldier turns toward a heard gunshot outside its field of view, without blind fire',()=>{
 const w=makeWorld('ffa'),a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(a,{x:0,z:25,y:0});Object.assign(b,{x:0,z:20,y:0,yaw:0});
 const s=makeBotState();w.time=10;w.noises.push({id:a.id,team:a.team,x:a.x,y:a.y,z:a.z,mapId:w.mapId,time:10});
 updateBot(w,b,a,s,.05,()=>.6);
 assert.ok(Math.abs(b.input.yaw)>=.39);assert.equal(b.input.fire,false);
});

test('soldier searches last seen location and reloads without tracking a hidden enemy',()=>{
 const w=makeWorld('ffa');w.brains=new Map();const a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(b,{x:0,z:20,y:0,yaw:0});Object.assign(a,{x:0,z:18,y:0,shield:0});
 const s=makeBotState();w.time=10;updateBot(w,b,a,s,.05,()=>.5);
 b.ammo[0]=7;w.time=10.1;Object.assign(a,{z:29});updateBot(w,b,a,s,.05,()=>.5);
 assert.equal(s.memory.z,18);assert.ok(s.scanUntil>w.time);assert.equal(b.input.reload,true);assert.equal(b.input.fire,false);
 w.time=12;updateBot(w,b,{hp:0},s,.05,()=>.5);assert.equal(s.memory,null);
});
test('full match soldier reacts slightly sooner but does not fire immediately',()=>{
 const w=makeWorld('ffa');w.brains=new Map();const a=spawn(w,'a','A'),b=spawn(w,'b','BOT');
 Object.assign(a,{x:0,z:15,y:0,shield:0});Object.assign(b,{x:0,z:20,y:0,yaw:0,cool:0,reload:0});
 const s=makeBotState();w.time=10;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,false);
 w.time=10.25;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,false);
 w.time=10.35;updateBot(w,b,a,s,.05,()=>.5);assert.equal(b.input.fire,true);
});
