function drawTower(fx,th,t){const fy=238;ctx.fillStyle=th.night?'#7d8aa3':'#c9d2d8';ctx.beginPath();ctx.ellipse(fx,fy-60,30,62,0,0,7);ctx.fill();
  ctx.fillStyle=th.night?'#5c6880':'#a7b3bb';ctx.beginPath();ctx.ellipse(fx+12,fy-60,16,56,0,0,7);ctx.fill();
  ctx.fillStyle='#8b949a';ctx.fillRect(fx-4,fy-128,8,10);
  if(th.night){ctx.fillStyle=Math.sin(t*3+fx)>0?'#ff4b3a':'#7a1d17';ctx.beginPath();ctx.arc(fx,fy-130,4,0,7);ctx.fill()}
  if(th.snow){ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(fx,fy-112,18,8,0,Math.PI,0);ctx.fill()}}
function drawBld(k,x,th){const n=th.night;
  if(k==='haus'){ctx.fillStyle=n?'#3c4b63':'#d9cdb5';ctx.fillRect(x-45,176,90,62);ctx.fillStyle=n?'#2a3549':th.snow?'#f4f7f9':'#a35b3c';ctx.beginPath();ctx.moveTo(x-53,178);ctx.lineTo(x,152);ctx.lineTo(x+53,178);ctx.fill();
    ctx.fillStyle=n?'#ffd76a':'#6f8ea3';for(let i=0;i<3;i++)ctx.fillRect(x-35+i*26,192,16,14)}
  else{ctx.fillStyle=n?'#33405a':'#b9c3c9';ctx.fillRect(x-70,186,140,52);ctx.fillStyle=n?'#26314a':th.snow?'#f4f7f9':'#7d8b95';ctx.fillRect(x-74,180,148,8);
    ctx.fillStyle=n?'#1d2638':'#8f9aa1';ctx.fillRect(x-50,204,40,34);ctx.strokeStyle='#ffffff30';ctx.lineWidth=1;for(let y=208;y<238;y+=5){ctx.beginPath();ctx.moveTo(x-50,y);ctx.lineTo(x-10,y);ctx.stroke()}
    ctx.fillStyle=n?'#ffd76a':'#6f8ea3';ctx.fillRect(x+5,198,24,12);ctx.fillRect(x+36,198,24,12)}}
function drawTree(x,th){ctx.fillStyle='#5a4030';ctx.fillRect(x-3,214,6,24);ctx.fillStyle=th.tree;ctx.beginPath();ctx.arc(x,206,16,0,7);ctx.arc(x-9,214,11,0,7);ctx.arc(x+9,214,11,0,7);ctx.fill();
  if(th.snow){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,198,10,Math.PI,0);ctx.fill()}}
function drawScene(L){
  const th=L.th,sc=L.sc,t=tclock,eve=th===TH.abend;
  let g=ctx.createLinearGradient(0,0,0,250);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(th.night&&!th.rain){ctx.fillStyle='#fff';for(let i=0;i<60;i++){const x=(i*157)%W,y=(i*83)%180;ctx.globalAlpha=.4+.4*Math.sin(t*2+i);ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;ctx.fillStyle='#f4f1d0';ctx.beginPath();ctx.arc(300,80,26,0,7);ctx.fill();ctx.fillStyle=th.sky[0];ctx.beginPath();ctx.arc(312,72,24,0,7);ctx.fill()}
  else if(!th.rain&&!th.snow){ctx.fillStyle=eve?'#ffb36b':'#fff6c2';ctx.beginPath();ctx.arc(eve?700:400,eve?185:120,eve?40:30,0,7);ctx.fill();ctx.fillStyle='#ffffffaa';for(const c of[[300,60],[620,90],[830,50]]){const x=(c[0]+t*8)%(W+200)-100;ctx.beginPath();ctx.ellipse(x,c[1],50,14,0,0,7);ctx.ellipse(x+30,c[1]-8,30,12,0,0,7);ctx.fill()}}
  else{ctx.fillStyle=th.snow?'#cfd8df':'#5d6a73';for(let i=0;i<5;i++){const x=(i*230+t*20)%(W+300)-150;ctx.beginPath();ctx.ellipse(x,50+i%2*30,120,28,0,0,7);ctx.fill()}}
  const amp=sc.hill[0],fr=sc.hill[1];
  for(let k=0;k<2;k++){ctx.fillStyle=th.hill[k];ctx.beginPath();ctx.moveTo(0,250);for(let x=0;x<=W;x+=20)ctx.lineTo(x,200+k*22-Math.sin(x/(140-k*30)*fr+k+fr)*amp-Math.sin(x/53)*6);ctx.lineTo(W,250);ctx.fill()}
  (sc.towers||[]).forEach(x=>drawTower(x,th,t));
  (sc.bld||[]).forEach(b=>drawBld(b[0],b[1],th));
  (sc.trees||[]).forEach(x=>drawTree(x,th));
  ctx.fillStyle=th.ground;ctx.fillRect(0,238,W,220);
  if(sc.river){ctx.fillStyle=th.night?'#2b4766':th.snow?'#7c9fb3':'#5f9ec2';ctx.fillRect(0,239,W,10);ctx.strokeStyle='#ffffff55';ctx.lineWidth=1.5;ctx.beginPath();for(let x=(t*30)%40-40;x<W;x+=40){ctx.moveTo(x,244);ctx.lineTo(x+14,244)}ctx.stroke()}
  for(const b of sc.basins){
    if(b.k==='r'){
      ctx.fillStyle='#8f989c';ctx.beginPath();ctx.ellipse(b.x,b.y+5,b.rx+10,b.ry+8,0,0,7);ctx.fill();
      ctx.fillStyle=th.snow?'#f2f5f7':'#b6bec1';ctx.beginPath();ctx.ellipse(b.x,b.y,b.rx+8,b.ry+6,0,0,7);ctx.fill();
      ctx.fillStyle=th.water;ctx.beginPath();ctx.ellipse(b.x,b.y,b.rx,b.ry,0,0,7);ctx.fill();
      ctx.strokeStyle='#ffffff30';ctx.lineWidth=1.5;for(let k=1;k<4;k++){ctx.beginPath();ctx.ellipse(b.x,b.y,b.rx*k/4,b.ry*k/4,0,0,7);ctx.stroke()}
      const a=t*.35+b.x;ctx.strokeStyle='#e8ecee';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+Math.cos(a)*b.rx,b.y+Math.sin(a)*b.ry);ctx.stroke();
      ctx.fillStyle='#6d777c';ctx.beginPath();ctx.arc(b.x,b.y,6,0,7);ctx.fill();
    }else{
      ctx.fillStyle='#8f989c';ctx.fillRect(b.x-b.rx-8,b.y-b.ry-4,2*b.rx+16,2*b.ry+14);
      ctx.fillStyle=th.snow?'#f2f5f7':'#b6bec1';ctx.fillRect(b.x-b.rx-8,b.y-b.ry-6,2*b.rx+16,2*b.ry+10);
      ctx.fillStyle=th.water;ctx.fillRect(b.x-b.rx,b.y-b.ry,2*b.rx,2*b.ry);
      ctx.fillStyle='#b6bec1';ctx.fillRect(b.x-3,b.y-b.ry,6,2*b.ry);
      ctx.fillStyle='#ffffff70';for(let i=0;i<26;i++){const bx=b.x-b.rx+((i*37)%(2*b.rx)),by=b.y+b.ry-((t*20+i*13)%(2*b.ry));ctx.beginPath();ctx.arc(bx,by,1.5+i%2,0,7);ctx.fill()}
    }
  }
  ctx.fillStyle=th.snow?'#eef2f4':'#a3abae';ctx.fillRect(0,312,W,14);ctx.fillStyle='#7f888c';ctx.fillRect(0,326,W,5);
  ctx.fillStyle='#5d6a72';ctx.fillRect(0,388,W,18);ctx.fillStyle='#8796a0';ctx.fillRect(0,390,W,5);
  for(let x=40;x<W;x+=120){ctx.fillStyle='#4a555c';ctx.fillRect(x,384,12,26)}
}
function drawCrack(c){ctx.strokeStyle='#1d2328';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(c.x-14,390);ctx.lineTo(c.x-4,398);ctx.lineTo(c.x-9,402);ctx.lineTo(c.x+6,406);ctx.stroke();
  const by=360+Math.sin(tclock*6)*3;ctx.fillStyle='#ffb02e';rr(c.x-34,by-12,68,22,8);ctx.fill();ctx.fillStyle='#1b1b10';ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Rohrbruch',c.x,by-1);
  for(let i=0;i<2;i++){ctx.fillStyle=i<c.hp?'#ff3b30':'#ffffff66';ctx.beginPath();ctx.arc(c.x+(i-.5)*14,by+16,5,0,7);ctx.fill()}}
function drawCatwalk(){
  ctx.fillStyle='#2b3840';ctx.fillRect(0,456,W,H-456);
  ctx.strokeStyle='#3d4d57';ctx.lineWidth=2;for(let x=0;x<W;x+=16){ctx.beginPath();ctx.moveTo(x,462);ctx.lineTo(x-20,H);ctx.stroke()}
  ctx.fillStyle='#ffcf1f';ctx.fillRect(0,456,W,6);ctx.fillStyle='#1b1b10';for(let x=0;x<W;x+=28){ctx.beginPath();ctx.moveTo(x,456);ctx.lineTo(x+12,456);ctx.lineTo(x+6,462);ctx.lineTo(x-6,462);ctx.fill()}
}
function drawDuck(dk){ctx.save();ctx.translate(dk.x,dk.y);ctx.scale(dk.vx>0?1:-1,1);const bob=Math.sin(tclock*5)*1.5;
  ctx.fillStyle='#ffd400';ctx.beginPath();ctx.ellipse(0,bob,15,9,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(9,-9+bob,7,0,7);ctx.fill();
  ctx.fillStyle='#ff8c00';ctx.beginPath();ctx.moveTo(15,-9+bob);ctx.lineTo(22,-7+bob);ctx.lineTo(15,-5+bob);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(11,-11+bob,1.6,0,7);ctx.fill();ctx.restore()}
function drawRat(r){ctx.save();ctx.translate(r.x,r.y);ctx.scale(r.vx>0?1:-1,1);const st=Math.sin(tclock*30)*3;
  ctx.strokeStyle='#c99';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,0);ctx.quadraticCurveTo(-30,-8,-38,2);ctx.stroke();
  ctx.fillStyle='#7d7f84';ctx.beginPath();ctx.ellipse(0,-2,17,9,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(16,-3,9,6,.2,0,7);ctx.fill();
  ctx.fillStyle='#c99';ctx.beginPath();ctx.arc(11,-10,4,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(19,-5,1.5,0,7);ctx.fill();
  ctx.strokeStyle='#555';ctx.beginPath();ctx.moveTo(-8,5);ctx.lineTo(-8+st,10);ctx.moveTo(8,5);ctx.lineTo(8-st,10);ctx.stroke();ctx.restore()}
