import test from 'node:test';import assert from 'node:assert/strict';import {sightDepth,sightDirection} from '../public/view-pose.js';
test('ADS keeps minimum eye distance and stock clearance',()=>{assert.equal(sightDepth(-.1,.1),.44);assert.ok(Math.abs(sightDepth(-.3,.2)-.66)<1e-10);});
test('sight direction is normalized and points from rear to front',()=>{const v=sightDirection({x:1,y:2,z:3},{x:1,y:2,z:1});assert.deepEqual(v,[0,0,-1]);const w=sightDirection({x:0,y:0,z:0},{x:1,y:1,z:-2});assert.ok(Math.abs(Math.hypot(...w)-1)<1e-10);assert.ok(w[2]<0);});
test('degenerate sights use the forward axis',()=>{assert.deepEqual(sightDirection({x:0,y:0,z:0},{x:0,y:0,z:0}),[0,0,-1]);});
