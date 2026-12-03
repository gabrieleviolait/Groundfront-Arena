import test from 'node:test';import assert from 'node:assert/strict';
import {makeWorld,spawn,step,reset} from '../public/sim.js';
import {infectedSpawnPools,safeInfectedSpawn,chooseInfectedSpawn} from '../public/infected-spawns.js';
import {isGrounded} from '../public/platforms.js';
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;
test('all four infected spawn zones have supported standing positions',()=>{
 for(const [zone,pool] of Object.entries(infectedSpawnPools)){
  assert.ok(pool.length>=8,zone+' '+pool.length);
  assert.ok(pool.every(safeInfectedSpawn),zone);
 }
 assert.ok(infectedSpawnPools.tunnel.every(p=>p.y===-4));
 assert.ok(infectedSpawnPools.roof.every(p=>p.y>=6.4));
});
test('full rounds distribute humans and bots randomly across four distinct zones',()=>{
 const w=makeWorld('infected','steel-maze');for(let i=0;i<16;i++)spawn(w,'p'+i,'P'+i,{slot:i,bot:i!==0});
 step(w,.05,rng(17));
 const players=[...w.players.values()],first=players.map(p=>[p.x,p.y,p.z]);
 for(const zone of Object.keys(infectedSpawnPools))assert.equal(players.filter(p=>p.spawnZone===zone).length,4,zone);
 assert.ok(players.every(p=>safeInfectedSpawn(p)&&isGrounded(p)));
 for(const p of players)for(const q of players)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z,(p.y-q.y)*1.6)>=2);
 w.ended=w.time+.05;step(w,.05,rng(19));
 assert.notDeepEqual(players.map(p=>[p.x,p.y,p.z]),first);
 assert.ok(players.every(p=>p.hp===100&&!p.zombie&&isGrounded(p)));
});
test('randomized starts leave standard steel modes on the original ground level',()=>{
 for(const mode of ['tdm','ffa']){
  const w=makeWorld(mode,'steel-maze'),p=spawn(w,'p','P');reset(w,p,rng(4));assert.equal(p.y,0);
 }
});
