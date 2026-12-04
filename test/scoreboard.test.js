import test from 'node:test';import assert from 'node:assert/strict';import {infectedRoster,renderInfectedBoard,teamRoster,renderTeamBoard} from '../public/scoreboard.js';
test('preparation lists every participant as human and retains an empty zombie team',()=>{const p=[{id:'a',hp:100},{id:'b',hp:100,bot:true}];const [h,z]=infectedRoster(p,'a');assert.equal(h.alive,2);assert.equal(z.total,0);assert.ok(h.rows[0].self);assert.equal(h.rows[1].bot,true);});
test('conversion transfers a participant exactly once; health and KO remain role-aware',()=>{const players=[{id:'a',hp:100},{id:'b',hp:350,zombie:true,alpha:true},{id:'c',hp:0,zombie:true,maxHp:250,kills:5},{id:'d',hp:100}];let [h,z]=infectedRoster(players,'d');assert.equal(h.total,2);assert.equal(z.total,2);assert.equal(z.alive,1);assert.equal(z.rows[0].maxHp,350);assert.ok(z.rows[0].alpha);assert.equal(z.rows[1].alive,false);Object.assign(players[3],{zombie:true,hp:245.1,maxHp:250});[h,z]=infectedRoster(players,'d');assert.equal(h.total,1);assert.equal(z.total,3);assert.equal(z.alive,2);const row=z.rows.find(r=>r.self);assert.equal(row.hp,246);assert.equal(row.maxHp,250);assert.equal(new Set([...h.rows,...z.rows].map(r=>r.id)).size,4);});
test('render produces two faction sections and safe literal names',()=>{const doc={createElement(tag){return {tag,children:[],style:{},textContent:'',append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}}}};const board=doc.createElement('div');board.ownerDocument=doc;renderInfectedBoard(board,infectedRoster([{id:'a',name:'<b>test</b>',hp:100},{id:'b',name:'Z',hp:0,zombie:true,alpha:true}],'a'),'active');assert.equal(board.children[2].children.length,2);const human=board.children[2].children[0].children[3].children[0];assert.equal(human.children[0].textContent,'<b>test</b> (TU)');const zombie=board.children[2].children[1].children[3].children[0];assert.equal(zombie.children[0].children[0].textContent,'ALPHA · KO');assert.equal(zombie.children[1].children[0].children[0].style.width,'0%');});

test('TDM ranks each team independently and preserves authoritative scores after departures',()=>{
 const players=[{id:'a',team:0,name:'A',kills:4,deaths:1},{id:'b',team:1,name:'B',kills:9,deaths:2},{id:'c',team:0,name:'C',kills:4,deaths:0,bot:true},{id:'d',team:1,name:'D',kills:1,deaths:3}];
 const [blue,red]=teamRoster(players,'a',[21,30]);
 assert.deepEqual(blue.rows.map(r=>r.id),['c','a']);assert.deepEqual(red.rows.map(r=>r.id),['b','d']);
 assert.equal(blue.score,21);assert.equal(red.score,30);assert.equal(blue.self,true);assert.equal(red.self,false);
 assert.equal(teamRoster(players.slice(0,1),'a',[21,30])[1].score,30);
});
test('TDM scoreboard renders two teams, safe names and team kill progress',()=>{
 const doc={createElement(tag){return {tag,children:[],style:{},textContent:'',append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}}}};
 const board=doc.createElement('div');board.ownerDocument=doc;
 renderTeamBoard(board,teamRoster([{id:'a',name:'<b>A</b>',team:0,kills:4,deaths:2},{id:'b',name:'B',team:1,bot:true}],'a',[25,10]),50);
 const [blue,red]=board.children[2].children;assert.equal(blue.children[1].children[0].style.width,'50%');assert.equal(red.children[1].children[0].style.width,'20%');
 assert.equal(blue.children[4].children[0].children[1].textContent,'<b>A</b> (TU)');
 assert.equal(blue.children[4].children[0].children[4].textContent,'2.00');
});
