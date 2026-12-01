import test from 'node:test';import assert from 'node:assert/strict';import {makeWorld,spawn,step,fire,setInput,cleanInput,blocked,move,snapshot,LIMIT} from '../public/sim.js';
function pair(mode='tdm'){let w=makeWorld(mode),a=spawn(w,'a','A'),b=spawn(w,'b','B');step(w);w.time=10;Object.assign(a,{x:0,z:20,yaw:0,pitch:0,shield:0});Object.assign(b,{x:0,z:15,shield:0});return {w,a,b};}
test('no bots and waiting with one player',()=>{let w=makeWorld();let p=spawn(w,'a','A');step(w);assert.equal(w.players.size,1);assert.equal(snapshot(w).waiting,true);assert.ok(p.hp);});
test('balanced teams and room limit',()=>{let w=makeWorld();for(let i=0;i<LIMIT;i++)spawn(w,''+i,'P');assert.equal(spawn(w,'extra','P'),null);assert.equal([...w.players.values()].filter(p=>p.team===0).length,8);});
test('input validation and monotonic sequence',()=>{let {w,a}=pair();assert.equal(cleanInput({x:99,pitch:Infinity,fire:'yes'}).x,1);assert.equal(cleanInput({fire:'yes'}).fire,false);assert.equal(setInput(w,a,{x:1},2),true);assert.equal(setInput(w,a,{x:-1},1),false);});
test('server hit, ammo, cooldown and score',()=>{let {w,a,b}=pair();for(let i=0;i<4;i++){a.cool=0;fire(w,a);}assert.equal(b.hp,0);assert.equal(a.kills,1);assert.equal(w.score[0],1);assert.equal(a.ammo[0],26);fire(w,a);assert.equal(a.ammo[0],26);});
test('wall blocks shot',()=>{let {w,a,b}=pair();a.z=14;b.z=5;fire(w,a);assert.equal(b.hp,100);});
test('friendly fire disabled in TDM, enabled FFA',()=>{for(let mode of ['tdm','ffa']){let {w,a,b}=pair(mode);b.team=a.team;fire(w,a);assert.equal(b.hp,mode==='tdm'?100:75);}});
test('spawn shield',()=>{let {w,a,b}=pair();b.shield=w.time+2;fire(w,a);assert.equal(b.hp,100);});
test('world boundary and obstacle collisions',()=>{let p={x:31.6,z:0};move(p,cleanInput({x:1}),.05);assert.equal(p.x,31.6);assert.equal(blocked(0,-5),true);});
test('respawn after elimination',()=>{let {w,a,b}=pair();for(let i=0;i<4;i++){a.cool=0;fire(w,a);}w.time=b.dead;step(w);assert.equal(b.hp,100);assert.ok(b.shield>w.time);});
test('round timer ends and resets',()=>{let {w}=pair();w.time=w.round+481;step(w);assert.ok(w.ended);w.time=w.ended;step(w);assert.equal(w.ended,0);assert.equal(w.round,0);});
