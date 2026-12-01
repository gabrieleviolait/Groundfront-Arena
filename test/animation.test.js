import test from 'node:test';import assert from 'node:assert/strict';import {reloadCurve} from '../public/fp-arms.js';
test('reload starts and ends at the original grip and magazine',()=>{for(const t of [0,1])assert.deepEqual(reloadCurve(t),{hand:0,mag:0,tilt:0});});
test('reload reaches magazine before extraction and returns after insertion',()=>{assert.equal(reloadCurve(.24).hand,1);assert.equal(reloadCurve(.24).mag,0);assert.equal(reloadCurve(.5).mag,1);assert.equal(reloadCurve(.8).mag,0);assert.ok(reloadCurve(.9).hand<1);});
test('reload pose values are bounded for all valid progress',()=>{for(let i=-1;i<=101;i++)for(const value of Object.values(reloadCurve(i/100)))assert.ok(value>=0&&value<=1);});
