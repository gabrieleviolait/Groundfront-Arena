import {validModeMap} from '../public/infected.js';
import {DurableObject} from 'cloudflare:workers';
import {setInput,LIMIT,TICK,PROTOCOL,isMap} from '../public/sim.js';
import {makeOnlineMatch,joinOnline,leaveOnline,stepOnline,onlineSnapshot} from '../public/population.js';
export const CHANNELS=['public','alpha','bravo','charlie'];
export function rankRooms(rooms){return rooms.filter(r=>r.connected<LIMIT).sort((a,b)=>b.joined-a.joined||b.connected-a.connected||Number(b.room==='public')-Number(a.room==='public'));}
export const roomKey=(mode,room,mapId='industrial-yard')=>'v'+PROTOCOL+':'+mapId+':'+mode+':'+room;
const stubFor=(env,mode,room,mapId)=>env.ARENA_ROOM.get(env.ARENA_ROOM.idFromName(roomKey(mode,room,mapId)));
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname==='/health')return Response.json({ok:true,service:'groundfront-arena',protocol:PROTOCOL,slots:LIMIT,botFill:true},{headers:{'Cache-Control':'no-store'}});
 if(u.pathname!=='/socket')return new Response('Not found',{status:404});
 if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
 const origin=req.headers.get('Origin'),allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
 if(!origin||!allowed.includes(origin))return new Response('Origin forbidden',{status:403});
 const room=u.searchParams.get('room')||'auto',mode=u.searchParams.get('mode')||'tdm',mapId=u.searchParams.get('map')||'industrial-yard';
 if(!isMap(mapId)||!['auto',...CHANNELS].includes(room)||!validModeMap(mode,mapId))return new Response('Invalid room',{status:400});
 u.searchParams.set('mode',mode);u.searchParams.set('map',mapId);
 if(room!=='auto')return stubFor(env,mode,room,mapId).fetch(new Request(u,req));
 u.pathname='/matchmake';return stubFor(env,mode,'matchmaker',mapId).fetch(new Request(u,req));
}};
export class ArenaRoom extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.env=env;this.matchmaking=Promise.resolve();this.clients=new Map();this.timer=null;this.ticks=0;this.world=makeOnlineMatch();}
 drop(id){if(!this.clients.delete(id))return;leaveOnline(this.world,id);if(!this.clients.size){clearInterval(this.timer);this.timer=null;this.ticks=0;}}
 async quickJoin(req,u){
  const mode=u.searchParams.get('mode'),mapId=u.searchParams.get('map')||'industrial-yard';
  const rooms=await Promise.all(CHANNELS.map(async room=>{try{const r=await stubFor(this.env,mode,room,mapId).fetch('https://arena.internal/status');return r.ok?{room,...await r.json()}:null;}catch{return null;}}));
  for(const {room} of rankRooms(rooms.filter(Boolean))){const target=new URL(req.url);target.pathname='/socket';target.searchParams.set('room',room);const r=await stubFor(this.env,mode,room,mapId).fetch(new Request(target,req));if(r.status===101)return r;if(r.status!==503&&r.status!==409)return r;}
  return new Response('No compatible arena available',{status:503});
 }
 async fetch(req){
  const u=new URL(req.url);
  if(u.pathname==='/status')return Response.json({connected:this.clients.size,joined:[...this.clients.values()].filter(c=>c.joined).length});
  if(u.pathname==='/matchmake'){const task=this.matchmaking.then(()=>this.quickJoin(req,u));this.matchmaking=task.then(()=>{},()=>{});return task;}
  const mode=u.searchParams.get('mode')||'tdm',room=u.searchParams.get('room')||'public',mapId=u.searchParams.get('map')||'industrial-yard';
  if(!isMap(mapId)||!validModeMap(mode,mapId))return new Response('Invalid mode/map',{status:400});
  if(!this.clients.size)this.world=makeOnlineMatch(mode,LIMIT,mapId);
  if(this.world.mode!==mode||this.world.mapId!==mapId)return new Response('Arena mismatch',{status:409});
  if(this.clients.size>=LIMIT)return new Response('Room full',{status:503});
  const [client,ws]=Object.values(new WebSocketPair());ws.accept();
  const id=crypto.randomUUID(),e={id,ws,joined:false,last:Date.now(),window:Date.now(),count:0};
  this.clients.set(id,e);ws.addEventListener('close',()=>this.drop(id));ws.addEventListener('error',()=>this.drop(id));
  ws.addEventListener('message',ev=>{
   if(!this.clients.has(id))return;
   try{
    if(typeof ev.data!=='string'||ev.data.length>900){ws.close(1009,'Too large');return;}
    const now=Date.now();if(now-e.window>=1000){e.window=now;e.count=0;}if(++e.count>45){ws.close(1008,'Rate limit');return;}
    e.last=now;const m=JSON.parse(ev.data);
    if(m.type==='join'&&!e.joined){
     if(!joinOnline(this.world,id,m.name)){ws.close(1013,'Room full');return;}
     e.joined=true;ws.send(JSON.stringify({type:'welcome',id,protocol:PROTOCOL,room,mapId,slots:LIMIT}));
    }else if(m.type==='input'&&e.joined){const p=this.world.players.get(id);if(p&&!p.bot)setInput(this.world,p,m.input,m.seq);}
    else if(m.type==='ping')ws.send(JSON.stringify({type:'pong',t:m.t}));
   }catch{ws.close(1007,'Invalid message');}
  });
  if(!this.timer)this.timer=setInterval(()=>this.tick(),TICK*1000);
  return new Response(null,{status:101,webSocket:client});
 }
 tick(){
  const now=Date.now();
  for(const e of this.clients.values())if(now-e.last>(e.joined?30000:10000)){this.drop(e.id);try{e.ws.close(1000,'Idle')}catch{}}
  if(!this.clients.size)return;
  if(![...this.clients.values()].some(e=>e.joined))return;
  stepOnline(this.world);
  if(++this.ticks%2!==0)return;
  const s=JSON.stringify(onlineSnapshot(this.world));for(const e of this.clients.values())if(e.joined)try{e.ws.send(s)}catch{this.drop(e.id);}
 }
}
