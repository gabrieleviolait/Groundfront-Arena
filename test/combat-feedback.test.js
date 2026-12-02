import test from 'node:test';
import assert from 'node:assert/strict';
import {hasReaperSkull,newStreak,advanceStreak,streakText,corpseProgress,syncCorpse,poseCorpse} from '../public/combat-feedback.js';
test('all requested announcements and no single kill announcement',()=>{
 assert.deepEqual(Array.from({length:9},(_,i)=>streakText(i)),['','','Double kill!','Triple kill!','Quadra kill!','Penta kill!','Death Reapers!','Death Reapers!+','Death Reapers!+']);
});
test('streak advances from authoritative kill counters, not repeated snapshots',()=>{
 let s=newStreak();for(let n=0;n<9;n++){let r=advanceStreak(s,{kills:n,deaths:0,hp:100});s=r.state;assert.equal(s.count,n);assert.equal(r.announce,streakText(n));assert.equal(advanceStreak(s,{kills:n,deaths:0,hp:100}).announce,'');}
 const r=advanceStreak(s,{kills:8,deaths:1,hp:0});assert.equal(r.state.count,0);assert.equal(r.reset,true);
 assert.equal(advanceStreak(r.state,{kills:9,deaths:1,hp:100}).state.count,1);
});
test('joining, waiting and round resets do not announce old kills',()=>{
 const p={kills:7,deaths:0,hp:100};let r=advanceStreak(newStreak(),p);assert.equal(r.state.count,0);assert.equal(r.announce,'');
 assert.equal(advanceStreak({kills:7,deaths:0,count:7},{...p,kills:0}).state.count,0);
 assert.equal(advanceStreak({kills:7,deaths:0,count:7},p,{ended:true}).state.count,0);
});
test('corpse stays visible until respawn and restores upright transform',()=>{
 const vec=()=>({set(...v){this.v=v;}}),a={userData:{weapon:{userData:{flash:{visible:true}}}},position:vec(),rotation:vec(),visible:true};
 const p={hp:0,x:3,y:0,z:5,yaw:1};syncCorpse(a,p,100);assert.ok(a.visible);assert.equal(a.userData.weapon.userData.flash.visible,false);
 assert.equal(poseCorpse(a,500),true);assert.deepEqual(a.position.v,[3,.23,5]);assert.deepEqual(a.rotation.v,[1.48,1,.07,'YXZ']);
 syncCorpse(a,p,600);assert.equal(a.userData.corpse.at,100);
 syncCorpse(a,{...p,hp:100,x:8,z:9},700);assert.equal(poseCorpse(a,700),false);assert.deepEqual(a.rotation.v,[0,1,0,'YXZ']);assert.deepEqual(a.position.v,[8,0,9]);
 assert.equal(corpseProgress(0),0);assert.equal(corpseProgress(180),.5);assert.equal(corpseProgress(900),1);
});

test('stylized skull appears only for Death Reapers and higher streaks',()=>{for(let n=0;n<6;n++)assert.equal(hasReaperSkull(n),false);assert.equal(hasReaperSkull(6),true);assert.equal(hasReaperSkull(7),true);assert.equal(hasReaperSkull(20),true);});

test('corpse settles on actual elevated surface and not inside cargo',()=>{const vec=()=>({set(...v){this.v=v;}});for(const [x,z,y,floor] of [[-8,4,1.3,1.3],[-15,8,3,3],[-15,8,3.8,3],[0,20,.8,0]]){const actor={userData:{},position:vec(),rotation:vec()};syncCorpse(actor,{hp:0,x,z,y,yaw:0},0);poseCorpse(actor,500);assert.ok(Math.abs(actor.position.v[1]-floor-.23)<1e-9);assert.equal(actor.userData.corpse.floor,floor);}});
