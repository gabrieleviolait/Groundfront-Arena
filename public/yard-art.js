// Deterministic decorative surface; simulation geometry is unchanged.
const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
export function yardCanvasPoint(x,z,size=2048){return [(x+33)*size/66,(z+33)*size/66];}
export function clearGround(x,z,boxes,pad=.5){return !boxes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+pad&&Math.abs(z-b)<d/2+pad);}
export function makeYardSurface(T,boxes){
 const c=document.createElement('canvas');c.width=c.height=2048;const g=c.getContext('2d'),r=seeded(407),S=c.width/66;
 const pos=(x,z)=>yardCanvasPoint(x,z,c.width);
 const rect=(x,z,w,d,color)=>{const [a,b]=pos(x-w/2,z-d/2);g.fillStyle=color;g.fillRect(a,b,w*S,d*S);};
 const line=(x,z,a,b,w,color,dash=[])=>{const p=pos(x,z),q=pos(a,b);g.strokeStyle=color;g.lineWidth=w*S;g.setLineDash(dash.map(v=>v*S));g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.setLineDash([]);};
 g.fillStyle='#74766e';g.fillRect(0,0,c.width,c.height);
 for(let i=0;i<420;i++){const x=r()*2048,y=r()*2048,rx=22+r()*125;const grad=g.createRadialGradient(x,y,1,x,y,rx);grad.addColorStop(0,i%3===0?'#423e2d38':'#a9a28d34');grad.addColorStop(1,'#77776b00');g.fillStyle=grad;g.fillRect(x-rx,y-rx,rx*2,rx*2);}
 rect(0,0,7,64,'#56595270');rect(0,0,64,5.5,'#575b5460');
 for(let s of [-1,1]){rect(s*27,0,5.4,60,'#a6a18b40');for(let z=-30;z<=30;z+=5)line(s*24.3,z,s*29.7,z,.055,'#3f403c70');line(s*24.3,-30,s*24.3,30,.065,'#34373165');line(s*29.7,-30,s*29.7,30,.065,'#34373165');line(s*3.35,-31,s*3.35,31,.085,'#c7ae70a0');line(-31,s*2.65,31,s*2.65,.085,'#c7ae70a0');}
 line(0,-31,0,31,.10,'#c8c3a9a0',[1.7,2.1]);line(-31,0,31,0,.10,'#c8c3a9a0',[1.7,2.1]);
 for(const [x,z,w,d,h] of boxes){rect(x,z,w+.45,d+.45,'#2b2c2660');if(h>=3.7&&w>3&&d>3){const p=z-d/2-1.6;rect(x,p,w*.72,2.8,'#a39c8060');for(let j=-w*.32;j<w*.32;j+=.55)line(x+j-.22,p-1.1,x+j+.22,p+1.1,.10,'#c9ae65c0');}}
 for(let s of [-1,1]){const [x,y]=pos(s*27,s*15);g.save();g.translate(x,y);g.rotate(s*Math.PI/2);g.font='bold 54px monospace';g.fillStyle='#e3d5a28a';g.textAlign='center';g.fillText(s<0?'A / 01':'B / 02',0,0);g.restore();}
 for(let i=0;i<160;i++){let x=r()*62-31,z=r()*62-31;if(!clearGround(x,z,boxes,.4))continue;let [a,b]=pos(x,z),rx=5+r()*40;g.save();g.translate(a,b);g.rotate(r()*Math.PI);g.scale(1,.35+r()*.6);let grad=g.createRadialGradient(0,0,0,0,0,rx);grad.addColorStop(0,i%2?'#332f2570':'#b0a58b60');grad.addColorStop(1,'#58554a00');g.fillStyle=grad;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();}
 for(let i=0;i<90;i++){let x=r()*62-31,z=r()*62-31;if(!clearGround(x,z,boxes,.2))continue;let [a,b]=pos(x,z);g.beginPath();g.moveTo(a,b);for(let j=0;j<5;j++){a+=(r()-.5)*22;b+=r()*18;g.lineTo(a,b);}g.strokeStyle='#393a3448';g.lineWidth=.8+r()*1.6;g.stroke();}
 for(let i=0;i<2200;i++){const x=r()*2048,y=r()*2048;g.fillStyle=i%2?'#383b3330':'#b0ad9750';g.fillRect(x,y,1+r()*4,1+r()*2);}
 for(let i=0;i<95000;i++){g.fillStyle=i%2?'#14171312':'#e4dfc314';g.fillRect(r()*2048,r()*2048,1+r()*2,1+r()*2);}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
