// Shared music and effects mixer for the lobby and match.
export const DEFAULT_MUSIC=.30,DEFAULT_EFFECTS=.85;
export function volumeValue(value,fallback){
 if(value===null||value===undefined||value==='')return fallback;
 const number=Number(value);return Number.isFinite(number)?Math.max(0,Math.min(1,number)):fallback;
}
const buses=new WeakMap();
let effectsVolume=DEFAULT_EFFECTS;
export function effectOutput(ctx){
 let bus=buses.get(ctx);
 if(!bus){bus=ctx.createGain();bus.gain.value=effectsVolume;bus.connect(ctx.destination);buses.set(ctx,bus);}
 return bus;
}
export function setEffectsVolume(value,ctx){
 effectsVolume=volumeValue(value,DEFAULT_EFFECTS);
 if(ctx){const bus=effectOutput(ctx);bus.gain.setTargetAtTime(effectsVolume,ctx.currentTime,.015);}
 return effectsVolume;
}
export function initArenaAudio(doc=document){
 const music=new Audio(new URL('./assets/audio/kulakovka-military-278462.mp3',import.meta.url));
 music.loop=true;music.preload='auto';
 const read=(key,fallback)=>{try{return volumeValue(localStorage.getItem('groundfront.audio.'+key),fallback);}catch{return fallback;}};
 const save=(key,value)=>{try{localStorage.setItem('groundfront.audio.'+key,String(value));}catch{}};
 const values={music:read('music',DEFAULT_MUSIC),effects:read('effects',DEFAULT_EFFECTS)};
 let muted=read('muted',0)===1;
 music.volume=values.music;music.muted=muted;setEffectsVolume(muted?0:values.effects);
 let context=null,starting=false;
 function syncMute(){for(const btn of doc.querySelectorAll('[data-audio-toggle]')){btn.setAttribute('aria-pressed',String(muted));btn.setAttribute('aria-label',muted?'Attiva audio':'Disattiva audio');btn.title=muted?'Attiva audio':'Disattiva audio';btn.querySelector('span').textContent=muted?'AUDIO OFF':'AUDIO ON';}}
 function toggleMute(){muted=!muted;save('muted',muted?1:0);music.muted=muted;setEffectsVolume(muted?0:values.effects,context);if(muted)music.pause();else unlock();syncMute();}
 for(const btn of doc.querySelectorAll('[data-audio-toggle]'))btn.addEventListener('click',toggleMute);
 syncMute();
 function unlock(){
  if(muted||!music.paused||starting)return;
  starting=true;
  music.play().catch(()=>{}).finally(()=>{starting=false;});
 }
 function sync(key){
  for(const slider of doc.querySelectorAll('[data-audio-channel="'+key+'"]')){
   const percent=Math.round(values[key]*100);
   slider.value=String(percent);
   const output=slider.closest('label')?.querySelector('output');if(output)output.textContent=percent+'%';
  }
 }
 for(const key of ['music','effects']){
  sync(key);
  for(const slider of doc.querySelectorAll('[data-audio-channel="'+key+'"]')){
   slider.addEventListener('input',()=>{
    values[key]=volumeValue(Number(slider.value)/100,values[key]);save(key,values[key]);
    if(key==='music'){music.volume=values.music;unlock();}
    else setEffectsVolume(muted?0:values.effects,context);
    sync(key);
   });
  }
 }
 doc.addEventListener('pointerdown',e=>{if(!e.target?.closest?.('[data-audio-toggle]'))unlock();},{passive:true});
 doc.addEventListener('keydown',unlock);
 return {unlock,attachEffects(ctx){context=ctx;setEffectsVolume(muted?0:values.effects,ctx);}};
}
