import test from 'node:test';import assert from 'node:assert/strict';import {BOXES} from '../public/sim.js';import {yardCanvasPoint,clearGround} from '../public/yard-art.js';
test('painted yard maps the 66m visual plane consistently',()=>{assert.deepEqual(yardCanvasPoint(-33,-33),[0,0]);assert.deepEqual(yardCanvasPoint(0,0),[1024,1024]);assert.deepEqual(yardCanvasPoint(33,33),[2048,2048]);});
test('painted details avoid the existing collision boxes',()=>{for(const [x,z] of BOXES)assert.equal(clearGround(x,z,BOXES),false);assert.equal(clearGround(0,0,BOXES),true);});
