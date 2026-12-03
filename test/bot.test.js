import test from 'node:test';import assert from 'node:assert/strict';import {makeWorld,spawn,step,blocked} from '../public/sim.js';import {visible,route,makeBotState,updateBot} from '../public/bot.js';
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
