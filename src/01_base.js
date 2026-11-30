const W=960,H=540;
const cv=document.getElementById('cv');let ctx=cv.getContext('2d');const stage=document.getElementById('stage'),ov=document.getElementById('ov');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const TH={
  tag:{sky:['#8fd3f4','#e9f7fb'],hill:['#7fb36a','#5f9a52'],ground:'#9cbf74',water:'#7c8f5a',tree:'#4f8a3c'},
  frueh:{sky:['#f6b48f','#fde7cf'],hill:['#86ad6c','#6a9456'],ground:'#a3c27c',water:'#7d8c5a',tree:'#5b8f45'},
  hitze:{sky:['#f7c873','#fdf0cf'],hill:['#b2a75e','#93894a'],ground:'#c2b277',water:'#86804c',tree:'#7d8a3c'},
  herbst:{sky:['#6f7f8c','#b2bcc2'],hill:['#b9793a','#94612f'],ground:'#8f9a5c',water:'#6a6f4a',rain:true,tree:'#d2772a'},
  abend:{sky:['#5a4a8a','#f29e6d'],hill:['#4f6d55','#3f5a46'],ground:'#6f8a5a',water:'#55644a',tree:'#3d5a3a'},
  nacht:{sky:['#0d1b3a','#2c3f6b'],hill:['#243553','#1b2944'],ground:'#2f4a45',water:'#334a3c',night:true,tree:'#1c3030'},
  schnee:{sky:['#aab8c4','#e6edf2'],hill:['#e9eef2','#d3dde4'],ground:'#e4ebef',water:'#6d7f78',snow:true,tree:'#4c6b5c'},
  regen:{sky:['#4b5a66','#8a98a1'],hill:['#4f6a58','#3e5547'],ground:'#5f7a5c',water:'#5b6650',rain:true,tree:'#36513f'},
  sturm:{sky:['#1c2530','#47525c'],hill:['#2f4038','#24332c'],ground:'#3d5241',water:'#3f4a3c',rain:true,night:true,tree:'#22332b'}
};
const R=(x,y,rx,ry)=>({k:'r',x,y,rx,ry}),B=(x,y,rx,ry)=>({k:'b',x,y,rx,ry});
/* ---------- Sound ---------- */
let ac=null;
function beep(f,d,type='square',v=.06,slide=0,delay=0){
  if(muted)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02);
  }catch{}
}
const SFX={
  hit:()=>{beep(520,.07,'square',.05);beep(260,.09,'triangle',.06,0,.03)},
  fix:()=>{beep(660,.08,'square',.05);beep(990,.12,'square',.05,0,.08)},
  miss:()=>beep(140,.12,'sawtooth',.04,-60),
  bad:()=>{beep(200,.15,'square',.05,-80)},
  empty:()=>beep(90,.08,'square',.04),
  reload:()=>{beep(300,.05,'triangle',.06);beep(420,.05,'triangle',.06,0,.18);beep(560,.06,'triangle',.06,0,.36)},
  bonus:()=>{[660,880,1100,1320].forEach((f,i)=>beep(f,.08,'square',.04,0,i*.06))},
  fail:()=>{[400,300,220,150].forEach((f,i)=>beep(f,.18,'sawtooth',.05,0,i*.15))},
  win:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>beep(f,.12,'square',.045,0,i*.1))}
};

function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
function drawTitle(text,y,max,size){ctx.font=`400 ${size}px "Lilita One",sans-serif`;let w=ctx.measureText(text).width;if(w>max){size=Math.floor(size*max/w);ctx.font=`400 ${size}px "Lilita One",sans-serif`}ctx.fillText(text,W/2,y)}
function wrapText(text,x,y,max,lh){const words=text.split(' ');let line='';for(const w of words){const t=line?line+' '+w:w;if(ctx.measureText(t).width>max&&line){ctx.fillText(line,x,y);y+=lh;line=w}else line=t}ctx.fillText(line,x,y);return y}
function pop(x,y,text,col='#fff',size=26){G.pops.push({x,y,text,col,size,life:1})}
function burst(x,y,col,n=14){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(80,260);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:400,life:.7,col,r:rnd(2,4),fade:1.6})}}
