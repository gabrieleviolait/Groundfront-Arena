import test from 'node:test';import assert from 'node:assert/strict';import {knifeKeyframe,knifeProgress,KNIFE_ANIMATION_MS} from '../public/knife-pose.js';
test('knife returns to upright ready pose',()=>{assert.deepEqual(knifeKeyframe(0),knifeKeyframe(1));assert.ok(knifeKeyframe(0).pitch>1.3);});
test('knife animation sweeps diagonally from left high to right low',()=>{const a=knifeKeyframe(.23),b=knifeKeyframe(.60);assert.ok(a.x<0&&b.x>0&&a.y>0&&b.y<0);for(let i=24;i<=60;i++){let p=knifeKeyframe(i/100),q=knifeKeyframe((i-1)/100);assert.ok(p.x>=q.x&&p.y<=q.y);}});
test('knife timeline stays within its visual duration',()=>{assert.equal(knifeProgress(KNIFE_ANIMATION_MS),0);assert.equal(knifeProgress(KNIFE_ANIMATION_MS/2),.5);assert.equal(knifeProgress(-1),0);});

test('ready knife has a slight natural tilt, without changing attack poses',()=>{const k=knifeKeyframe(0);assert.ok(k.pitch>1.3&&k.pitch<Math.PI/2);assert.ok(k.roll<-.1&&k.roll>-.3);assert.equal(knifeKeyframe(.23).pitch,1.08);assert.equal(knifeKeyframe(.60).roll,-.70);assert.equal(KNIFE_ANIMATION_MS,420);});
