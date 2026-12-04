import test from 'node:test';import assert from 'node:assert/strict';
import {makeWorld,spawn,step,fire,snapshot,move,cleanInput,setInput} from '../public/sim.js';
import {makeOnlineMatch,joinOnline,leaveOnline,stepOnline,onlineSnapshot} from '../public/population.js';
import {validModeMap,turnZombie,infectedCounts,zombieSpeed,zombieImpact,tickZombie,REGEN_RATE} from '../public/infected.js';
function setup(){const w=makeWorld('infected','steel-maze');for(let i=0;i<5;i++)spawn(w,'p'+i,'P'+i,{slot:i});step(w);return w;}
function active(){const w=setup();step(w,20,()=>0);return w;}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
test('Infected is exclusive to map two, preparation lasts 20 seconds, exactly two initial random distinct zombies',()=>{assert.equal(validModeMap('infected','industrial-yard'),false);assert.throws(()=>makeWorld('infected','industrial-yard'));const w=setup();assert.equal(snapshot(w).infected.prepRemaining,20);assert.equal(snapshot(w).remaining,150);step(w,19.95);assert.equal(snapshot(w).infected.phase,'prep');assert.equal(infectedCounts(w).zombies,0);step(w,.05,()=>.999);const s=snapshot(w);assert.equal(s.infected.phase,'active');close(s.remaining,150);assert.equal(s.infected.survivors,3);assert.equal(s.infected.zombies,2);assert.deepEqual(s.players.filter(p=>p.zombie).map(p=>p.id),['p3','p4']);assert.ok(s.players.filter(p=>p.zombie).every(p=>p.alpha&&p.hp===400&&p.maxHp===400));assert.ok(s.players.filter(p=>!p.zombie).every(p=>p.hp===100));});
test('preparation has no combat; instant infection extends the remaining time even at the last second',()=>{const w=setup(),a=w.players.get('p0'),b=w.players.get('p2');Object.assign(a,{x:-44,z:-38,y:0,yaw:0,pitch:0});Object.assign(b,{x:-44,z:-39.2,y:0});fire(w,a);assert.equal(b.hp,100);step(w,20,()=>0);w.time=w.infected.deadline-1;a.cool=0;const pos=[b.x,b.y,b.z];fire(w,a);assert.equal(b.zombie,true);assert.equal(b.alpha,false);assert.equal(b.hp,250);assert.equal(b.maxHp,250);assert.deepEqual([b.x,b.y,b.z],pos);close(snapshot(w).remaining,16);assert.equal(w.infected.conversions,1);assert.equal(a.kills,1);assert.equal(b.deaths,1);assert.equal(w.feed[0].infection,true);a.cool=0;fire(w,a);assert.equal(w.infected.conversions,1);});
test('zombie speed is 150% of base and forced melee ignores forged weapon, crouch and ADS inputs',()=>{const w=active(),a=w.players.get('p0');w.time+=1;Object.assign(a,{x:-44,z:-38,y:0,vy:0,slow:1});close(zombieSpeed(a),4.7*1.5);setInput(w,a,{x:1,gun:0,aim:true,crouch:true,sprint:true},1);step(w,.05);assert.equal(a.gun,1);assert.equal(a.crouch,false);assert.equal(a.aim,false);close(a.x,-44+7.2*1.5*.05);assert.equal(snapshot(w).players.find(p=>p.id===a.id).sprinting,true);setInput(w,a,{x:1,gun:1},2);step(w,.05);close(a.x,-44+(7.2+4.7)*1.5*.05);assert.equal(a.sprinting,false);});
test('damage delays regeneration and slow recovers; cumulative fictional impact produces push',()=>{const p={zombie:true,hp:180,maxHp:250,slow:1,slowUntil:0,stillSince:0};tickZombie(p,4.99,.05,false);assert.equal(p.hp,180);tickZombie(p,5.05,.05,false);close(p.hp,180+REGEN_RATE*.05);const old=p.hp;tickZombie(p,6,.05,true);tickZombie(p,10.99,.05,false);close(p.hp,old);zombieImpact(p,11,25,[1,0,0]);assert.ok(p.slow<1);zombieImpact(p,11.1,50,[1,0,0]);assert.ok(p.pushX>0);tickZombie(p,11.2,.05,false);close(p.hp,old);tickZombie(p,16.2,10,false);assert.equal(p.hp,250);assert.equal(p.slow,1);p.hp=0;tickZombie(p,30,10,false);assert.equal(p.hp,0);});
test('survival, complete infection and elimination of all zombies each produce a frozen result',()=>{for(const scenario of ['survived','all-infected','zombies-eliminated']){const w=active();if(scenario==='survived')w.time=w.infected.deadline;else if(scenario==='all-infected'){for(const p of w.players.values())if(!p.zombie)turnZombie(w,p);}else for(const p of w.players.values())if(p.zombie)p.hp=0;step(w,.05);let s=snapshot(w);assert.equal(s.result.reason,scenario);assert.equal(s.result.winnerTeam,scenario==='all-infected'?1:0);assert.equal(s.ended,true);const remain=s.remaining;step(w,4);assert.equal(snapshot(w).remaining,remain);step(w,4);s=snapshot(w);assert.equal(s.ended,false);assert.equal(s.infected.phase,'prep');assert.ok(s.players.every(p=>!p.zombie&&p.hp===100&&p.maxHp===100));}});
test('dead zombie never respawns while another is alive; bots inherit role and elimination on substitution',()=>{const w=makeOnlineMatch('infected',6,'steel-maze');joinOnline(w,'a','A');stepOnline(w);stepOnline(w,20,()=>0);const a=w.players.get('a');assert.ok(a.alpha);a.hp=0;stepOnline(w,.05);for(let n=0;n<80;n++)step(w,.05);assert.equal(a.hp,0);assert.ok(!w.ended);joinOnline(w,'b','B');assert.ok(w.players.get('b').zombie);leaveOnline(w,'a');const replacement=[...w.players.values()].find(p=>p.slot===0);assert.ok(replacement.bot&&replacement.zombie&&replacement.hp===0);assert.equal(onlineSnapshot(w).players.length,6);});
test('a human shot damages zombie HP and applies impact without converting the attacker',()=>{const w=active(),a=w.players.get('p2'),b=w.players.get('p0');w.time+=1;Object.assign(a,{x:-44,z:-38,y:0,yaw:0,pitch:0,gun:0,cool:0,reload:0,aim:true,crouch:false});Object.assign(b,{x:-44,z:-41,y:0,hp:400});fire(w,a,()=>0);assert.equal(b.hp,300);assert.ok(b.slow<1);assert.ok(b.pushZ<0);assert.equal(a.zombie,false);});

test('preparation bots roam independently without firing or changing roles',()=>{const w=makeOnlineMatch('infected',16,'steel-maze');joinOnline(w,'a','A');stepOnline(w);const start=new Map([...w.players.values()].map(p=>[p.id,[p.x,p.z]]));let seed=17;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;for(let n=0;n<160;n++)stepOnline(w,.05,rand);assert.equal(w.infected.phase,'prep');assert.equal(w.shots.length,0);assert.ok([...w.players.values()].filter(p=>p.bot&&Math.hypot(p.x-start.get(p.id)[0],p.z-start.get(p.id)[1])>1).length>=10);});
test('zombie melee infects a nearby off-center human even with a friendly zombie in the way',()=>{const w=active(),a=w.players.get('p0'),friend=w.players.get('p1'),human=w.players.get('p2');w.time+=1;Object.assign(a,{x:-44,z:-38,y:0,yaw:0,pitch:0,cool:0});Object.assign(friend,{x:-44,z:-38.4,y:0});Object.assign(human,{x:-43.45,z:-39.25,y:0});fire(w,a);assert.equal(human.zombie,true);assert.equal(human.hp,250);assert.equal(w.shots.at(-1).hit,true);});
test('empty swing still broadcasts animation; targets behind or outside reach stay human',()=>{const w=active(),a=w.players.get('p0'),b=w.players.get('p2');w.time+=1;Object.assign(a,{x:-44,z:-38,y:0,yaw:0,pitch:0,cool:0});Object.assign(b,{x:-44,z:-36.9,y:0});fire(w,a);assert.equal(b.zombie,false);assert.equal(w.shots.at(-1).zombie,true);assert.equal(w.shots.at(-1).hit,false);});
test('living infected players separate while dead bodies do not block the round',()=>{const w=active(),a=w.players.get('p0'),b=w.players.get('p1'),c=w.players.get('p2');w.time+=1;Object.assign(a,{x:-44,z:-38,y:0,vy:0});Object.assign(b,{x:-44,z:-38,y:0,vy:0});step(w);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.71);a.hp=0;b.hp=0;step(w);assert.equal(snapshot(w).result.reason,'zombies-eliminated');assert.equal(snapshot(w).infected.zombies,0);});

test('sprint uses 150 percent of human sprint speed, retains hit slow and stops on release',()=>{const p={mapId:'steel-maze',zombie:true,x:-44,z:-38,y:0,vy:0,slow:1};close(zombieSpeed(p),7.05);close(zombieSpeed(p,true),10.8);p.slow=.5;close(zombieSpeed(p,true),5.4);move(p,cleanInput({x:1,sprint:true,fire:true}),.05);close(p.x,-44+.27);assert.equal(p.sprinting,true);move(p,cleanInput({}),.05);assert.equal(p.sprinting,false);});

test('all infected zombie types take full firearm body and head damage',()=>{
 const w=active(),a=w.players.get('p2'),b=w.players.get('p0');
 for(const p of w.players.values())if(p!==a&&p!==b)Object.assign(p,{x:43,z:40,y:0});
 w.time+=1;Object.assign(a,{x:-44,z:-38,y:0,yaw:0,gun:0,cool:0,reload:0,aim:true,crouch:false,bloom:0});Object.assign(b,{x:-44,z:-41,y:0,hp:400,shield:0});
 a.pitch=-.2;fire(w,a,()=>0);assert.equal(b.hp,375);assert.equal(w.shots.at(-1).damage,25);
 a.pitch=0;a.cool=0;a.bloom=0;b.alpha=false;b.hp=250;b.maxHp=250;fire(w,a,()=>0);assert.equal(b.hp,150);assert.equal(w.shots.at(-1).damage,100);
});

test('zombie cone tolerates an off-center torso beyond ordinary knife reach',()=>{
 const w=active(),a=w.players.get('p0'),b=w.players.get('p2');w.time+=1;
 for(const p of w.players.values())if(p!==a&&p!==b)Object.assign(p,{x:43,z:40,y:0});
 Object.assign(a,{x:-44,z:-38,y:0,yaw:0,pitch:.7,cool:0});Object.assign(b,{x:-42.85,z:-39.85,y:0});
 fire(w,a);assert.equal(b.zombie,true);assert.equal(w.shots.at(-1).hit,true);
});
test('zombie cone never reaches a human behind a wall or out of range',()=>{
 const w=active(),a=w.players.get('p0'),b=w.players.get('p2');w.time+=1;
 for(const p of w.players.values())if(p!==a&&p!==b)Object.assign(p,{x:43,z:40,y:0});
 Object.assign(a,{x:-44,z:-38,y:0,yaw:0,pitch:0,cool:0});Object.assign(b,{x:-44,z:-41,y:0});
 fire(w,a);assert.equal(b.zombie,false);
 Object.assign(a,{x:-41.8,z:-14,y:0,yaw:-Math.PI/2,cool:0});Object.assign(b,{x:-39.8,z:-14,y:0});
 fire(w,a);assert.equal(b.zombie,false);
});

test('narrow zombie cone rejects lateral opponents that the old wide cone accepted',()=>{
 const w=active(),a=w.players.get('p0'),b=w.players.get('p2');w.time+=1;
 for(const p of w.players.values())if(p!==a&&p!==b)Object.assign(p,{x:43,z:40,y:0});
 Object.assign(a,{x:-44,z:-38,y:0,yaw:0,pitch:0,cool:0});
 // 50 degrees off-axis, within reach, but outside the new cone including body tolerance.
 Object.assign(b,{x:-44+2*Math.sin(50*Math.PI/180),z:-38-2*Math.cos(50*Math.PI/180),y:0});
 fire(w,a);assert.equal(b.zombie,false);assert.equal(w.shots.at(-1).hit,false);
 // A 30 degree off-axis target remains valid.
 a.cool=0;Object.assign(b,{x:-43,z:-38-Math.sqrt(3),y:0});
 fire(w,a);assert.equal(b.zombie,true);assert.equal(w.shots.at(-1).hit,true);
});
