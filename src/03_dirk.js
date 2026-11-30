/* ---------- Dirk im Blaumann ---------- */
const BLAU='#2c5fae',BLAU2='#1f4785',SKIN='#f1c27d',HAIR='#7a5f45',BEARD='#6b4a30';
// x,y = Fußpunkt; sc = Skalierung; o = {face,swing,run,puff,climb,tool}
function drawDirkS(x,y,sc=1,o={}){
  const face=o.face||1,run=o.run||0,lg=Math.sin(run)*7,arm=Math.sin(run)*.6;
  ctx.save();ctx.translate(x,y);ctx.scale(sc*face,sc);
  ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(0,0,22,4,0,0,7);ctx.fill();
  if(o.puff){
    // aufgepustet: rund wie ein Ballon
    const r=34+Math.sin(tclock*8)*1.5;
    ctx.fillStyle='#cfd6da';ctx.beginPath();ctx.arc(0,-46,r,0,7);ctx.fill();
    ctx.fillStyle=BLAU;ctx.beginPath();ctx.arc(0,-46,r,.25,Math.PI-.25);ctx.fill();ctx.fillRect(-14,-62,28,30);
    ctx.fillStyle=BLAU2;ctx.fillRect(-14,-66,5,22);ctx.fillRect(9,-66,5,22);
    ctx.fillStyle='#1b1b1b';rr(-18,-14,12,8,3);ctx.fill();rr(6,-14,12,8,3);ctx.fill();
    ctx.fillStyle=SKIN;ctx.beginPath();ctx.arc(0,-84,15,0,7);ctx.fill();
    ctx.fillStyle=BEARD;ctx.beginPath();ctx.arc(0,-82,15,.2,Math.PI-.2);ctx.fill();
    ctx.fillStyle='#e98a7a';ctx.beginPath();ctx.arc(9,-80,5,0,7);ctx.fill();
    ctx.fillStyle=HAIR;ctx.beginPath();ctx.arc(0,-88,15,Math.PI*1.05,Math.PI*1.95);ctx.fill();
    ctx.fillStyle='#111';ctx.beginPath();ctx.arc(6,-88,2,0,7);ctx.fill();
    ctx.restore();return;
  }
  const cl=o.climb?Math.sin(tclock*12)*5:0;
  // Beine (Blaumann-Hose) + Schuhe
  ctx.fillStyle=BLAU;ctx.fillRect(-11+lg*.6,-40+cl,10,34);ctx.fillRect(1-lg*.6,-40-cl,10,34);
  ctx.fillStyle='#1b1b1b';rr(-13+lg*.6,-8+cl,14,8,3);ctx.fill();rr(0-lg*.6,-8-cl,15,8,3);ctx.fill();
  // Hemd
  ctx.fillStyle='#cfd6da';rr(-15,-80,30,42,6);ctx.fill();
  // Latz + Hose oben
  ctx.fillStyle=BLAU;ctx.fillRect(-13,-66,26,28);ctx.fillRect(-15,-46,30,8);
  ctx.fillStyle=BLAU2;ctx.fillRect(-12,-80,5,16);ctx.fillRect(7,-80,5,16);
  ctx.fillStyle='#d9dee1';ctx.beginPath();ctx.arc(-9.5,-65,2,0,7);ctx.arc(9.5,-65,2,0,7);ctx.fill();
  ctx.fillStyle=BLAU2;ctx.fillRect(-6,-62,12,9);
  ctx.fillStyle='#e8e2c8';ctx.fillRect(-4,-61,3,7);
  // hinterer Arm
  ctx.save();ctx.translate(-14,-76);ctx.rotate(o.climb?-2.6+Math.sin(tclock*12)*.4:arm*.8+.15);
  ctx.fillStyle='#b9c2c7';ctx.fillRect(-3.5,0,7,22);ctx.fillStyle=SKIN;ctx.beginPath();ctx.arc(0,25,4.5,0,7);ctx.fill();ctx.restore();
  // Kopf: keine Mütze, Haare, Bart
  ctx.fillStyle=SKIN;ctx.beginPath();ctx.arc(0,-92,13,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(-12,-91,3.5,0,7);ctx.fill();
  ctx.fillStyle=BEARD;ctx.beginPath();ctx.arc(0,-90,13,.15,Math.PI-.15);ctx.fill();ctx.fillStyle=SKIN;ctx.fillRect(2,-92,8,4);
  ctx.fillStyle=BEARD;ctx.fillRect(3,-89,8,2.5);
  ctx.fillStyle=HAIR;ctx.beginPath();ctx.arc(0,-95,13.5,Math.PI*1.02,Math.PI*1.98);ctx.fill();ctx.fillRect(-13.5,-97,6,9);
  ctx.fillStyle='#8e7558';ctx.fillRect(-6,-108,10,3);
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(6,-95,1.8,0,7);ctx.fill();
  ctx.strokeStyle='#5a4030';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(3,-99);ctx.lineTo(9,-100);ctx.stroke();
  // vorderer Arm mit Werkzeug
  ctx.save();ctx.translate(13,-76);ctx.rotate(o.climb?-2.6-Math.sin(tclock*12)*.4:-.4-(o.swing||0)*1.6-arm*.8+Math.sin(tclock*3)*.04);
  ctx.fillStyle='#b9c2c7';ctx.fillRect(-3.5,0,7,22);ctx.fillStyle=SKIN;ctx.beginPath();ctx.arc(0,25,5,0,7);ctx.fill();
  if(o.tool!=='none'&&!o.climb){
    if(o.tool==='spritze'){ctx.fillStyle='#ffcf1f';ctx.fillRect(-3,22,6,10);ctx.fillStyle='#596870';ctx.fillRect(-2,30,4,24)}
    else{ctx.fillStyle='#c8322b';ctx.fillRect(-2,22,5,16);ctx.fillStyle='#9aa4aa';ctx.fillRect(-2,38,5,12);ctx.beginPath();ctx.arc(0,50,7,0,7);ctx.fill();ctx.fillStyle='#2b3840';ctx.fillRect(-2,50,4,8)}
  }
  ctx.restore();ctx.restore();
}
// Hintergrund für Mini-Spiele: Himmel + Hügel (mit Parallax-Versatz)
function drawSky(th,off=0){
  const t=tclock;let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,th.sky[0]);g.addColorStop(.6,th.sky[1]);g.addColorStop(1,th.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(th.night){ctx.fillStyle='#fff';for(let i=0;i<70;i++){const x=(i*157-off*.05)%W,y=(i*83)%260;ctx.globalAlpha=.3+.4*Math.sin(t*2+i);ctx.fillRect((x+W)%W,y,2,2)}ctx.globalAlpha=1}
  else if(!th.rain&&!th.snow){ctx.fillStyle='#ffffffaa';for(const c of[[300,60],[620,90],[830,50],[100,120]]){const x=((c[0]-off*.1+t*8)%(W+200)+W+200)%(W+200)-100;ctx.beginPath();ctx.ellipse(x,c[1],50,14,0,0,7);ctx.ellipse(x+30,c[1]-8,30,12,0,0,7);ctx.fill()}}
}
function drawHills(th,off,base,amp){
  for(let k=0;k<2;k++){const o=off*(.2+k*.2);ctx.fillStyle=th.hill[k];ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=16)ctx.lineTo(x,base+k*30-Math.sin((x+o)/(150-k*40)+k)*amp-Math.sin((x+o)/53)*6);ctx.lineTo(W,H);ctx.fill()}
}
function drawWeather(th){
  if(th.rain){ctx.strokeStyle='#d6e4ee88';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<90;i++){const x=(i*97+tclock*260)%(W+100)-50,y=(i*61+tclock*620)%H;ctx.moveTo(x,y);ctx.lineTo(x-6,y+16)}ctx.stroke()}
  if(th.snow){ctx.fillStyle='#ffffffcc';for(let i=0;i<70;i++){const x=(i*113+Math.sin(tclock+i)*20+tclock*15)%W,y=(i*71+tclock*60)%H;ctx.beginPath();ctx.arc(x,y,1.5+i%3,0,7);ctx.fill()}}
}
function drawSeal(x,y,r=8){ctx.strokeStyle='#ffcf1f';ctx.lineWidth=r*.55;ctx.beginPath();ctx.arc(x,y+Math.sin(tclock*4+x)*2,r,0,7);ctx.stroke();ctx.strokeStyle='#fff6';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x-2,y-2+Math.sin(tclock*4+x)*2,r*.6,3.6,4.8);ctx.stroke()}
function drawBlob(x,y,r,col='#6b5a2e'){const w=Math.sin(tclock*6+x)*2;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,r+w,r-w,0,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-r*.35,y-r*.2,r*.28,0,7);ctx.arc(x+r*.35,y-r*.2,r*.28,0,7);ctx.fill();
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(x-r*.3,y-r*.15,r*.13,0,7);ctx.arc(x+r*.4,y-r*.15,r*.13,0,7);ctx.fill();
  ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y+r*.35,r*.3,3.5,6);ctx.stroke()}
