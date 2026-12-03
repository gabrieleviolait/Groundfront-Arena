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
 music.volume=values.music;setEffectsVolume(values.effects);
 let context=null,starting=false;
 function unlock(){
  if(!music.paused||starting)return;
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
    else setEffectsVolume(values.effects,context);
    sync(key);
   });
  }
 }
 doc.addEventListener('pointerdown',unlock,{passive:true});
 doc.addEventListener('keydown',unlock);
 return {unlock,attachEffects(ctx){context=ctx;setEffectsVolume(values.effects,ctx);}};
}
