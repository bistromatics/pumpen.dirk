/* ---------- Level 9: Quer übers Gelände ---------- */
const XR=i=>500-i*46;
const XLANES=[null,{k:'road',dir:1,sp:110,len:70,gap:280,t:'van'},{k:'road',dir:-1,sp:150,len:130,gap:380,t:'truck'},{k:'road',dir:1,sp:210,len:60,gap:260,t:'car'},null,
  {k:'water',dir:-1,sp:70,len:170,gap:270},{k:'water',dir:1,sp:100,len:130,gap:240},{k:'water',dir:-1,sp:85,len:180,gap:300},null];
MODES.cross={
  lives:true,survive:true,
  init(){const x={round:1,mul:1,objs:[],pumps:[200,480,760].map(px=>({x:px,ok:false}))};G.x=x;
    XLANES.forEach((L,i)=>{if(!L)return;for(let p=-300+Math.random()*L.gap;p<W+300;p+=L.gap+rnd(-30,40))x.objs.push({row:i,x:p,len:L.len,L})});this.reset()},
  reset(){G.x.d={row:0,x:480,hop:0,fx:480,frow:0,face:1}},
  go(dir){const x=G.x,d=x.d;if(d.hop>0)return;const[dx,dy]=DIRS[dir];let nr=d.row-dy,nx=d.x+dx*60;
    if(nr<0||nx<30||nx>930)return;
    if(nr===8){const p=x.pumps.find(p=>!p.ok&&Math.abs(p.x-nx)<50);if(!p){pop(d.x,XR(d.row)-60,'Da ist keine kaputte Pumpe','#ff8a5c',18);return}nx=p.x}
    d.fx=d.x;d.frow=d.row;d.x=nx;d.row=nr;d.hop=.13;if(dx)d.face=dx;beep(420+nr*30,.04,'square',.03)},
  press(id){if(DIRS[id])this.go(id)},
  nextRound(){const x=G.x;x.round++;x.mul=1+(x.round-1)*.22;x.pumps.forEach(p=>p.ok=false);
    for(const o of x.objs)if(o.L.k==='water')o.len=Math.max(70,o.L.len*(1-(x.round-1)*.12));
    if(x.round>=3)XLANES.forEach((L,i)=>{if(L&&L.k==='road'&&x.round===3)x.objs.push({row:i,x:L.dir>0?-L.len-80:W+L.len+80,len:L.len,L})});
    pop(W/2,200,'Runde '+x.round+': alles wieder kaputt, und schneller!','#ffcf1f',32);SFX.reload();
    setTimeout(()=>{if(G&&G.x===x)this.reset()},350);x.d.hop=.4},
  down(p){this.sw=p},
  up(p){if(!this.sw)return;const d=G.x.d,dx=p.x-this.sw.x,dy=p.y-this.sw.y;
    if(Math.hypot(dx,dy)>30)this.go(dirTo(dx,dy));else this.go(dirTo(p.x-d.x,p.y-(XR(d.row)-20)));this.sw=null},
  update(dt){
    const x=G.x,d=x.d;
    for(const o of x.objs){o.x+=o.L.dir*o.L.sp*x.mul*dt;if(o.L.dir>0&&o.x-o.len/2>W+60)o.x-=W+120+o.len+rnd(0,60);if(o.L.dir<0&&o.x+o.len/2<-60)o.x+=W+120+o.len+rnd(0,60)}
    if(d.hop>0){d.hop-=dt;if(d.hop>0)return;
      if(d.row===8){const p=x.pumps.find(p=>Math.abs(p.x-d.x)<5);p.ok=true;addPts(10);pop(p.x,XR(8)-70,'Pumpe repariert! +10','#7dff9b',24);SFX.fix();burst(p.x,XR(8)-30,'#7dff9b',18);
        if(x.pumps.every(p=>p.ok)){this.nextRound();return}setTimeout(()=>{if(G&&G.x===x)this.reset()},350);d.hop=.4;return}}
    const L=XLANES[d.row];
    if(L&&L.k==='road'){for(const o of x.objs)if(o.row===d.row&&Math.abs(o.x-d.x)<o.len/2+12){if(hurt('Überfahren! Erst gucken!')&&G.lives>0)this.reset();return}}
    if(L&&L.k==='water'){const f=x.objs.find(o=>o.row===d.row&&Math.abs(o.x-d.x)<o.len/2-4);
      if(!f){for(let i=0;i<14;i++)G.parts.push({x:d.x+rnd(-15,15),y:XR(d.row),vx:rnd(-60,60),vy:-rnd(80,200),g:500,life:.8,col:'#8fd0ef',r:rnd(2,4)});if(hurt('Platsch! Ins Klärbecken')&&G.lives>0)this.reset();return}
      d.x+=L.dir*L.sp*x.mul*dt;if(d.x<15||d.x>945){if(hurt('Abgetrieben!')&&G.lives>0)this.reset()}}
  },
  draw(){
    const x=G.x,d=x.d,th=G.L.th;
    drawSky(th);
    // Ufer / Wiese / Straße / Becken
    ctx.fillStyle='#3a5a40';ctx.fillRect(0,XR(0)-23,W,60);
    ctx.fillStyle='#3d4247';ctx.fillRect(0,XR(3)-23,W,46*3);ctx.fillStyle='#e8e2c8';for(let r=1;r<3;r++)for(let xx=0;xx<W;xx+=60)ctx.fillRect(xx,XR(r)-24,30,3);
    ctx.fillStyle='#3a5a40';ctx.fillRect(0,XR(4)-23,W,46);ctx.fillStyle='#4a6b4c';for(let xx=10;xx<W;xx+=40){ctx.beginPath();ctx.arc(xx,XR(4),6,0,7);ctx.fill()}
    ctx.fillStyle='#8f989c';ctx.fillRect(0,XR(7)-30,W,46*3+14);ctx.fillStyle=th.water;ctx.fillRect(0,XR(7)-23,W,46*3);
    ctx.fillStyle='#ffffff20';for(let i=0;i<40;i++){ctx.fillRect(((i*89+tclock*30*(i%2?1:-1))%W+W)%W,XR(5+i%3)-10+(i%5)*4,14,2)}
    ctx.fillStyle='#596870';ctx.fillRect(0,XR(8)-30,W,58);ctx.fillStyle='#6d777c';ctx.fillRect(0,XR(8)-30,W,6);
    // Laternen
    for(let lx=120;lx<W;lx+=240){ctx.fillStyle='#2b3840';ctx.fillRect(lx,XR(4)-60,4,40);ctx.fillStyle='#ffe9a0';ctx.beginPath();ctx.arc(lx+2,XR(4)-62,5,0,7);ctx.fill();ctx.fillStyle='#ffe9a018';ctx.beginPath();ctx.arc(lx+2,XR(4)-40,60,0,7);ctx.fill()}
    // Pumpen oben
    for(const p of x.pumps){ctx.save();ctx.translate(p.x,XR(8)+14);ctx.scale(.5,.5);drawPump({x:0,y:0,s:1,broken:p.ok?null:'motor',hp:0,t:0,rot:tclock*5,shake:0,ok:0,dummy:1});ctx.restore()}
    for(const o of x.objs){const y=XR(o.row);
      if(o.L.k==='water'){ctx.fillStyle='#c9b27a';rr(o.x-o.len/2,y-14,o.len,28,10);ctx.fill();ctx.fillStyle='#e0cf9c';ctx.fillRect(o.x-o.len/2+6,y-12,o.len-12,6);ctx.fillStyle='#ffcf1f';for(let k=-1;k<=1;k+=2){ctx.beginPath();ctx.arc(o.x+k*(o.len/2-14),y,6,0,7);ctx.fill()}}
      else{ctx.save();ctx.translate(o.x,y);ctx.scale(o.L.dir,1);const l=o.len;
        ctx.fillStyle=o.L.t==='truck'?'#ff9f1a':o.L.t==='van'?'#f4f6f7':'#2f7fb5';rr(-l/2,-16,l,30,6);ctx.fill();
        if(o.L.t==='truck'){ctx.fillStyle='#c9d2d8';rr(-l/2+4,-14,l-44,24,10);ctx.fill();ctx.save();ctx.scale(o.L.dir,1);ctx.fillStyle='#1b1b10';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('SAUGWAGEN',-20*o.L.dir,2);ctx.restore()}
        ctx.fillStyle='#2b3840';ctx.fillRect(l/2-18,-12,12,22);ctx.fillStyle='#fff6b0';ctx.fillRect(l/2-3,-12,4,6);ctx.fillRect(l/2-3,6,4,6);
        ctx.fillStyle='#fff6b022';ctx.beginPath();ctx.moveTo(l/2,-14);ctx.lineTo(l/2+70,-30);ctx.lineTo(l/2+70,30);ctx.lineTo(l/2,14);ctx.fill();
        ctx.fillStyle='#111';ctx.fillRect(-l/2+8,12,14,6);ctx.fillRect(l/2-24,12,14,6);ctx.restore()}}
    let dy=XR(d.row),dxp=d.x;if(d.hop>0&&d.hop<.13){const k=1-d.hop/.13;dy=XR(d.frow)+(XR(d.row)-XR(d.frow))*k-Math.sin(k*Math.PI)*14;dxp=d.fx+(d.x-d.fx)*k}
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    drawDirkS(dxp,dy+18,.42,{face:d.face});ctx.globalAlpha=1;
    drawParts();
  },
  hud(){const n=G.x.pumps.filter(p=>p.ok).length;return{label:'Runde '+G.x.round+': Pumpen am Ufer',frac:n/3,good:1,text:n+' / 3'}}
};
