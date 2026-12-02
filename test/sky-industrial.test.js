import test from 'node:test';import assert from 'node:assert/strict';import {SUN_POSITION,SKY_VERTEX,SKY_FRAGMENT} from '../public/sky-industrial.js';
import {readFileSync} from 'node:fs';
test('sky removes camera translation and projects at far depth',()=>{assert.match(SKY_VERTEX,/mat3\(viewMatrix\)/);assert.match(SKY_VERTEX,/gl_Position=p\.xyww/);assert.doesNotMatch(SKY_VERTEX,/modelViewMatrix/);});
test('sun and cloud directions are world-based and match lighting',()=>{assert.ok(SUN_POSITION[1]>0);assert.match(SKY_FRAGMENT,/dot\(d,sunDirection\)/);assert.match(SKY_FRAGMENT,/fbm\(p\)/);const g=readFileSync(new URL('../public/game.js',import.meta.url),'utf8');assert.ok(g.includes('sun.position.set(...SUN_POSITION)'));});
test('old finite sky is no longer constructed',()=>{const v=readFileSync(new URL('../public/visuals.js',import.meta.url),'utf8');assert.doesNotMatch(v,/SphereGeometry\(115/);assert.ok(v.includes('buildIndustrialSky(T,scene)'));});
