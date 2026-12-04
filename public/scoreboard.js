// Scoreboard presentation only: current faction comes from the authoritative snapshot.
export function infectedRoster(players=[],selfId){
 const teams=[{id:'human',label:'HUMANS',rows:[]},{id:'zombie',label:'ZOMBIES',rows:[]}];
 for(const p of players){
  const maxHp=p.maxHp||(p.zombie?(p.alpha?350:250):100);
  const hp=Math.max(0,Math.min(maxHp,Math.ceil(p.hp||0)));
  teams[p.zombie?1:0].rows.push({id:p.id,name:p.name,bot:!!p.bot,self:p.id===selfId,alpha:!!p.zombie&&!!p.alpha,hp,maxHp,alive:hp>0,kills:p.kills||0,deaths:p.deaths||0});
 }
 for(const team of teams){
  team.rows.sort((a,b)=>Number(b.alive)-Number(a.alive)||b.kills-a.kills||a.deaths-b.deaths||String(a.id).localeCompare(String(b.id)));
  team.alive=team.rows.filter(r=>r.alive).length;
  team.total=team.rows.length;
 }
 return teams;
}
export function renderInfectedBoard(board,teams,phase){
 const doc=board.ownerDocument;
 const el=(tag,cls,label)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(label!==undefined)node.textContent=label;return node;};
 const title=el('h2','inf-board-title','INFECTED / HUMAN VS ZOMBIE');
 const subtitle=el('p','inf-board-subtitle',phase==='prep'?'PREPARAZIONE · ALPHA NON ANCORA SELEZIONATI':'SQUADRE IN TEMPO REALE');
 const grid=el('section','inf-board-grid');
 for(const team of teams){
  const panel=el('section','inf-team '+team.id);
  panel.append(el('h3','inf-team-title',team.label),el('p','inf-team-count',team.alive+' VIVI / '+team.total+' TOTALI'));
  const headings=el('p','inf-board-columns');for(const label of ['OPERATORE','HP','K','D'])headings.append(el('span','',label));panel.append(headings);
  const list=el('ul','inf-team-list');
  for(const r of team.rows){
   const row=el('li','inf-player'+(r.self?' self':'')+(!r.alive?' eliminated':''));
   const identity=el('span','inf-player-name',r.name+(r.bot?' [AI]':'')+(r.self?' (TU)':''));
   identity.title=identity.textContent;
   if(r.alpha||!r.alive)identity.append(el('small','inf-player-role',[r.alpha?'ALPHA':'',!r.alive?'KO':''].filter(Boolean).join(' · ')));
   const health=el('span','inf-player-health',r.alive?r.hp+'/'+r.maxHp:'0 / KO');
   const track=el('span','inf-health-track'),fill=el('i','');fill.style.width=(100*r.hp/r.maxHp)+'%';track.append(fill);health.append(track);
   row.append(identity,health,el('span','',String(r.kills)),el('span','',String(r.deaths)));list.append(row);
  }
  if(!team.total)list.append(el('li','inf-empty',team.id==='zombie'&&phase==='prep'?'In attesa dell’infezione':'Nessun partecipante'));
  panel.append(list);grid.append(panel);
 }
 board.replaceChildren(title,subtitle,grid,el('p','inf-board-footer','TAB · RILASCIA PER CHIUDERE'));
}

 // Team totals come from the server, not from the current roster (players may disconnect).
export function teamRoster(players=[],selfId,score=[0,0]){
 const teams=[{id:0,label:'BLUE TEAM',score:score[0]??0,rows:[]},{id:1,label:'RED TEAM',score:score[1]??0,rows:[]}];
 for(const p of players){
  if(p.team!==0&&p.team!==1)continue;
  const kills=p.kills||0,deaths=p.deaths||0;
  teams[p.team].rows.push({id:p.id,name:p.name,bot:!!p.bot,self:p.id===selfId,kills,deaths});
 }
 for(const team of teams){
  team.rows.sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths||String(a.id).localeCompare(String(b.id)));
  team.self=team.rows.some(r=>r.self);
 }
 return teams;
}
export function renderTeamBoard(board,teams,limit=50){
 const doc=board.ownerDocument;
 const el=(tag,cls,label)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(label!==undefined)node.textContent=label;return node;};
 const grid=el('section','tdm-grid');
 const maxScore=Math.max(...teams.map(t=>t.score));
 const tied=teams.every(t=>t.score===maxScore);
 for(const team of teams){
  const panel=el('section','tdm-team '+(team.id===0?'blue':'red'));
  const header=el('header','tdm-team-head');
  const identity=el('section','tdm-identity');
  identity.append(el('h3','tdm-team-name',team.label),el('small','tdm-team-meta',team.rows.length+' OPERATORI'+(team.self?' · LA TUA SQUADRA':'')));
  const points=el('section','tdm-points');
  points.append(el('strong','',String(team.score)),el('small','',' / '+limit+' KILL'));
  header.append(identity,points);panel.append(header);
  const progress=el('span','tdm-progress'),fill=el('i','');fill.style.width=(100*Math.max(0,Math.min(1,team.score/Math.max(1,limit))))+'%';progress.append(fill);panel.append(progress);
  const status=el('p','tdm-status',tied?'PARITÀ':team.score===maxScore?'IN VANTAGGIO':'IN SVANTAGGIO');panel.append(status);
  const headings=el('p','tdm-row tdm-headings');for(const label of ['#','OPERATORE','K','D','K/D'])headings.append(el('span','',label));panel.append(headings);
  const list=el('ol','tdm-list');
  team.rows.forEach((r,i)=>{
   const row=el('li','tdm-row'+(r.self?' self':''));
   const name=el('span','tdm-name',r.name+(r.bot?' [AI]':'')+(r.self?' (TU)':''));name.title=name.textContent;
   row.append(el('span','tdm-rank',String(i+1)),name,el('span','',String(r.kills)),el('span','',String(r.deaths)),el('span','',(r.kills/Math.max(1,r.deaths)).toFixed(2)));
   list.append(row);
  });
  if(!team.rows.length)list.append(el('li','tdm-empty','Nessun partecipante'));
  panel.append(list);grid.append(panel);
 }
 board.replaceChildren(el('h2','inf-board-title','TEAM DEATHMATCH'),el('p','inf-board-subtitle','OBIETTIVO / '+limit+' ELIMINAZIONI DI SQUADRA'),grid,el('p','inf-board-footer','TAB · RILASCIA PER CHIUDERE'));
}
